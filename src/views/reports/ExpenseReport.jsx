// Director – Expense Report: every driver expense with trip distance, planned
// and actual travel time. API: GET /reports/expenses
import React, { useCallback, useEffect, useState } from "react";
import { Card, Table, Tag, Select, Alert } from "antd";
import { handleExport } from "../../Utils/exportUtils";
import {
  fetchReport, apiError, rupee, fmtMins, fmtKm, fmtDate,
  thisMonth, rangeToParams, ReportHeader, SummaryCards,
} from "./reportUtils";

const ExpenseReport = () => {
  const [range, setRange] = useState(thisMonth());
  const [type, setType] = useState(null);
  const [page, setPage] = useState({ current: 1, pageSize: 50 });
  const [body, setBody] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [types, setTypes] = useState([]);

  const params = { ...rangeToParams(range), ...(type ? { categoryId: type } : {}) };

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

  // Expense types for the filter
  useEffect(() => {
    import("../../Helpers").then(({ getRequest }) =>
      getRequest("expense-categories?isPagination=false&status=ACTIVE&sortBy=categoryName&sortOrder=asc")
        .then((r) => setTypes(r?.data?.data || []))
        .catch(() => {}),
    );
  }, []);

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
        extra={
          <Select
            allowClear
            placeholder="All expense types"
            style={{ width: 190 }}
            value={type}
            onChange={(v) => { setType(v || null); setPage((p) => ({ ...p, current: 1 })); }}
            options={types.map((t) => ({ value: t.id, label: t.categoryName }))}
          />
        }
      />
      {error ? <Alert type="error" message={error} className="mb-3" showIcon /> : null}
      <SummaryCards
        items={[
          { title: "Total Amount", value: rupee(sm.totalAmount), color: "#6d28d9" },
          { title: "Entries", value: sm.count ?? 0 },
          ...(sm.byType || []).slice(0, 2).map((t) => ({ title: t.expenseType, value: rupee(t.amount) })),
        ]}
      />
      <Table
        rowKey="id"
        size="middle"
        loading={loading}
        columns={columns}
        dataSource={body?.data || []}
        scroll={{ x: 1400 }}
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
