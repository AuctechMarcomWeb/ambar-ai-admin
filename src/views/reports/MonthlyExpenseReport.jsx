// Director – Monthly Expense Report: each day of the month with one column per
// expense type (Diesel, Toll, ...) and totals. API: GET /reports/expenses/monthly
import React, { useCallback, useEffect, useState } from "react";
import { Card, Table, DatePicker, Switch, Alert, Space } from "antd";
import dayjs from "dayjs";
import { handleExport } from "../../Utils/exportUtils";
import { fetchReport, apiError, rupee, ReportHeader, SummaryCards, ReportFilterBar } from "./reportUtils";

const MonthlyExpenseReport = () => {
  const [month, setMonth] = useState(dayjs());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [onlyFilled, setOnlyFilled] = useState(false);
  const [filters, setFilters] = useState({});
  const filterKey = JSON.stringify(filters);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const b = await fetchReport("expenses/monthly", { month: month.format("YYYY-MM"), ...JSON.parse(filterKey) });
      setData(b.data);
      setError("");
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [month, filterKey]);

  useEffect(() => { load(); }, [load]);

  const types = data?.types || [];
  const totals = data?.totals || {};
  const rows = (data?.rows || []).filter((r) => !onlyFilled || r.total > 0);

  const exportExcel = () =>
    handleExport(
      "excel",
      [
        ...(data?.rows || []).map((r) => ({
          Date: dayjs(r.date).format("DD MMM YYYY"),
          ...Object.fromEntries(types.map((t) => [t, r.amounts[t] || 0])),
          "Onward Trip": r.onwardAmount || 0,
          "Return Trip": r.returnAmount || 0,
          Total: r.total,
        })),
        {
          Date: "TOTAL",
          ...Object.fromEntries(types.map((t) => [t, totals.byType?.[t] || 0])),
          "Onward Trip": totals.onwardAmount || 0,
          "Return Trip": totals.returnAmount || 0,
          Total: totals.grandTotal || 0,
        },
      ],
      `Monthly_Expense_${month.format("YYYY_MM")}`,
    );

  const money = (v) => (v ? rupee(v) : <span className="text-gray-300">–</span>);
  const columns = [
    { title: "Date", dataIndex: "date", fixed: "left", width: 110, render: (d) => dayjs(d).format("DD MMM, ddd") },
    ...types.map((t) => ({
      title: t,
      key: t,
      align: "right",
      width: 130,
      render: (_, r) => money(r.amounts[t]),
    })),
    // Same money split by trip leg: before unloading vs on the way back
    { title: "Onward Trip", dataIndex: "onwardAmount", align: "right", width: 130, render: money },
    {
      title: "Return Trip",
      dataIndex: "returnAmount",
      align: "right",
      width: 130,
      render: (v) => (v ? <span style={{ color: "#b45309", fontWeight: 600 }}>{rupee(v)}</span> : money(v)),
    },
    { title: "Total", dataIndex: "total", fixed: "right", align: "right", width: 130, render: (v) => <b>{money(v)}</b> },
  ];

  const topTypes = [...types].sort((a, b) => (totals.byType?.[b] || 0) - (totals.byType?.[a] || 0)).slice(0, 3);

  return (
    <Card>
      <ReportHeader
        title="Monthly Expense Report"
        subtitle="Day-wise expenses by type"
        onRefresh={load}
        onExport={exportExcel}
        extra={
          <Space>
            <span className="text-xs text-gray-500">Only days with expenses</span>
            <Switch size="small" checked={onlyFilled} onChange={setOnlyFilled} />
            <DatePicker
              picker="month"
              value={month}
              allowClear={false}
              onChange={(v) => v && setMonth(v)}
              disabledDate={(d) => d && d.isAfter(dayjs().endOf("month"))}
              format="MMMM YYYY"
            />
          </Space>
        }
      />
      <ReportFilterBar show={["company", "driver", "vehicle", "type"]} value={filters} onChange={setFilters} />
      {error ? <Alert type="error" message={error} className="mb-3" showIcon /> : null}
      <SummaryCards
        items={[
          { title: "Month Total", value: rupee(totals.grandTotal), color: "#6d28d9" },
          { title: "Onward Trip", value: rupee(totals.onwardAmount) },
          { title: `Return Trip (${totals.returnCount ?? 0})`, value: rupee(totals.returnAmount), color: "#b45309" },
          ...topTypes.map((t) => ({ title: t, value: rupee(totals.byType?.[t]) })),
        ]}
      />
      <Table
        rowKey="date"
        size="small"
        bordered
        loading={loading}
        columns={columns}
        dataSource={rows}
        pagination={false}
        scroll={{ x: 500 + types.length * 130, y: 560 }}
        summary={() => (
          <Table.Summary fixed>
            <Table.Summary.Row>
              <Table.Summary.Cell index={0}><b>Total</b></Table.Summary.Cell>
              {types.map((t, i) => (
                <Table.Summary.Cell key={t} index={i + 1} align="right">
                  <b>{rupee(totals.byType?.[t])}</b>
                </Table.Summary.Cell>
              ))}
              <Table.Summary.Cell index={types.length + 1} align="right">
                <b>{rupee(totals.onwardAmount)}</b>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={types.length + 2} align="right">
                <b style={{ color: "#b45309" }}>{rupee(totals.returnAmount)}</b>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={types.length + 3} align="right">
                <b>{rupee(totals.grandTotal)}</b>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />
    </Card>
  );
};

export default MonthlyExpenseReport;
