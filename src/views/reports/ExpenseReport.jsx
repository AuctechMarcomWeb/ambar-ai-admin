// Director – Expense Report: every driver expense with trip distance, planned
// and actual travel time. API: GET /reports/expenses
import React, { useCallback, useEffect, useState } from "react";
import { Card, Table, Tag, Alert } from "antd";
import { handleExport } from "../../Utils/exportUtils";
import {
  fetchReport, apiError, rupee, fmtMins, fmtKm, fmtDate,
  thisMonth, rangeToParams, ReportHeader, SummaryCards, ReportFilterBar,
} from "./reportUtils";

// Trip return status shown next to each expense
const returnLabel = (rt) =>
  !rt
    ? null
    : rt.state === "RETURNING"
      ? { text: rt.startedReturn ? "Returning" : "Return not started", color: "gold" }
      : { text: "Returned", color: "green" };

const ExpenseReport = () => {
  const [range, setRange] = useState(thisMonth());
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState({ current: 1, pageSize: 50 });
  const [body, setBody] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const params = { ...rangeToParams(range), ...filters };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const b = await fetchReport("expenses", { ...params, page: page.current, limit: page.pageSize });
      setBody(b);
      setError("");
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params), page.current, page.pageSize]);

  useEffect(() => { load(); }, [load]);


  const exportExcel = async () => {
    setExporting(true);
    try {
      const all = await fetchReport("expenses", { ...params, isPagination: "false" });
      handleExport(
        "excel",
        (all.data || []).map((e) => ({
          Date: fmtDate(e.date),
          Driver: e.driverName,
          Vehicle: e.vehicleNo,
          Trip: e.tripNumber,
          Customer: e.customerName,
          "Expense Type": e.expenseType,
          Description: e.description,
          Amount: e.amount,
          Distance: fmtKm(e.distance),
          "Planned Time": fmtMins(e.plannedMins),
          "Actual Time": e.actualMins == null ? "Not reached" : fmtMins(e.actualMins),
          "Trip Leg": e.leg === "RETURN" ? "Return trip" : "Onward trip",
          "Return Status": returnLabel(e.return)?.text || "",
          "Expected Return": e.return?.plannedMins == null ? "" : fmtMins(e.return.plannedMins),
          "Return Time": e.return?.totalMins == null ? "" : fmtMins(e.return.totalMins),
          "Return Delay": e.return?.delayMins ? fmtMins(e.return.delayMins) : "",
        })),
        "Expense_Report",
      );
    } catch (e) {
      setError(apiError(e));
    } finally {
      setExporting(false);
    }
  };

  const sm = body?.summary || {};
  const columns = [
    { title: "Date", dataIndex: "date", width: 110, render: fmtDate },
    { title: "Driver", dataIndex: "driverName", width: 150 },
    { title: "Vehicle", dataIndex: "vehicleNo", width: 130 },
    { title: "Trip", dataIndex: "tripNumber", width: 100 },
    { title: "Expense Type", dataIndex: "expenseType", width: 140, render: (t) => <Tag color="purple">{t}</Tag> },
    { title: "Amount", dataIndex: "amount", width: 110, align: "right", render: rupee },
    { title: "Distance", dataIndex: "distance", width: 100, render: fmtKm },
    { title: "Planned Time", dataIndex: "plannedMins", width: 110, render: fmtMins },
    {
      title: "Actual Time",
      dataIndex: "actualMins",
      width: 120,
      render: (m, r) =>
        m == null ? (
          <span className="text-gray-400">Not reached</span>
        ) : (
          <span style={{ color: r.plannedMins != null && m > r.plannedMins ? "#dc2626" : undefined, fontWeight: 600 }}>
            {fmtMins(m)}
          </span>
        ),
    },
    {
      title: "Trip Leg",
      dataIndex: "leg",
      width: 120,
      render: (leg) =>
        leg === "RETURN" ? <Tag color="gold">Return trip</Tag> : <Tag color="blue">Onward trip</Tag>,
    },
    {
      title: "Return",
      key: "return",
      width: 170,
      render: (_, r) => {
        const lb = returnLabel(r.return);
        if (!lb) return "-";
        return (
          <span>
            <Tag color={lb.color}>{lb.text}</Tag>
            <span style={{ color: r.return.delayMins ? "#dc2626" : undefined, fontWeight: 600 }}>
              {fmtMins(r.return.totalMins)}
              {r.return.delayMins ? ` (+${fmtMins(r.return.delayMins)})` : ""}
            </span>
          </span>
        );
      },
    },
    { title: "Customer", dataIndex: "customerName", width: 160 },
    { title: "Description", dataIndex: "description", ellipsis: true },
  ];

  return (
    <Card>
      <ReportHeader
        title="Expense Report"
        subtitle="Driver expenses with trip distance and time"
        range={range}
        onRange={(v) => { setRange(v); setPage((p) => ({ ...p, current: 1 })); }}
        onRefresh={load}
        onExport={exportExcel}
        exporting={exporting}
      />
      <ReportFilterBar
        show={["driver", "vehicle", "type"]}
        value={filters}
        onChange={(v) => { setFilters(v); setPage((p) => ({ ...p, current: 1 })); }}
      />
      {error ? <Alert type="error" message={error} className="mb-3" showIcon /> : null}
      <SummaryCards
        items={[
          { title: "Total Amount", value: rupee(sm.totalAmount), color: "#6d28d9" },
          { title: "Entries", value: sm.count ?? 0 },
          { title: "Onward Trip", value: rupee(sm.onwardAmount) },
          { title: `Return Trip (${sm.returnCount ?? 0})`, value: rupee(sm.returnAmount), color: "#b45309" },
          ...(sm.byType || []).slice(0, 2).map((t) => ({ title: t.expenseType, value: rupee(t.amount) })),
        ]}
      />
      <Table
        rowKey="id"
        size="middle"
        loading={loading}
        columns={columns}
        dataSource={body?.data || []}
        scroll={{ x: 1700 }}
        pagination={{
          current: page.current,
          pageSize: page.pageSize,
          total: body?.pagination?.totalRecords || 0,
          showSizeChanger: true,
          pageSizeOptions: [25, 50, 100, 200],
          onChange: (current, pageSize) => setPage({ current, pageSize }),
        }}
      />
    </Card>
  );
};

export default ExpenseReport;
