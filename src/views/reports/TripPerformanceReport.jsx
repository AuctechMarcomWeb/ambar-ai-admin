// Director – Trip Performance Report: on-time %, stage averages, driver-wise
// performance and every trip's stage times. API: GET /reports/trip-performance
import React, { useCallback, useEffect, useState } from "react";
import { Card, Table, Tag, Tabs, Alert, Progress } from "antd";
import { handleExport } from "../../Utils/exportUtils";
import {
  fetchReport, apiError, fmtMins, fmtDate,
  thisMonth, rangeToParams, ReportHeader, SummaryCards, ReportFilterBar,
} from "./reportUtils";

const pctColor = (p) => (p == null ? "#9ca3af" : p >= 90 ? "#16a34a" : p >= 70 ? "#d97706" : "#dc2626");

const TripPerformanceReport = () => {
  const [range, setRange] = useState(thisMonth());
  const [page, setPage] = useState({ current: 1, pageSize: 50 });
  const [body, setBody] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setBody(await fetchReport("trip-performance", { ...rangeToParams(range), ...filters, page: page.current, limit: page.pageSize }));
      setError("");
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [range, page, filters]);

  useEffect(() => { load(); }, [load]);

  const sm = body?.summary || {};
  const stageDefs = sm.stages || [];

  const exportExcel = async () => {
    setExporting(true);
    try {
      const all = await fetchReport("trip-performance", { ...rangeToParams(range), ...filters, isPagination: "false" });
      handleExport(
        "excel",
        (all.data || []).map((t) => ({
          Date: fmtDate(t.date),
          Trip: t.tripNumber,
          Vehicle: t.vehicleNo,
          Driver: t.driverName,
          Customer: t.customerName,
          ...Object.fromEntries(t.stages.map((s) => [s.label, s.minutes == null ? "" : fmtMins(s.minutes)])),
          "Planned Road": fmtMins(t.plannedMins),
          "Actual Road": t.actualMins == null ? "" : fmtMins(t.actualMins),
          "Total Trip": fmtMins(t.totalMins),
          Result: t.onTime ? "On time" : "Late",
        })),
        "Trip_Performance_Report",
      );
    } catch (e) {
      setError(apiError(e));
    } finally {
      setExporting(false);
    }
  };

  const stageColumns = [
    { title: "Stage", dataIndex: "label", width: 140, render: (v, r) => <><b>{v}</b><div className="text-xs text-gray-500">{r.owner}</div></> },
    { title: "Limit", dataIndex: "limit", width: 90, render: fmtMins },
    { title: "Trips", dataIndex: "count", width: 80 },
    { title: "Average", dataIndex: "avgMinutes", width: 100, render: (m, r) => <b style={{ color: m > r.limit ? "#dc2626" : undefined }}>{fmtMins(m)}</b> },
    { title: "Max", dataIndex: "maxMinutes", width: 90, render: fmtMins },
    { title: "Late", dataIndex: "late", width: 80 },
    {
      title: "On Time",
      dataIndex: "onTimePct",
      render: (p) => (p == null ? "-" : <Progress percent={p} size="small" strokeColor={pctColor(p)} style={{ maxWidth: 220 }} />),
    },
  ];

  const driverColumns = [
    { title: "Driver", dataIndex: "driverName", width: 180 },
    { title: "Trips", dataIndex: "trips", width: 80 },
    { title: "On Time", dataIndex: "onTimeTrips", width: 90 },
    {
      title: "On Time %",
      dataIndex: "onTimePct",
      width: 240,
      render: (p) => <Progress percent={p} size="small" strokeColor={pctColor(p)} />,
    },
    { title: "Avg Road Time", dataIndex: "avgTravelMins", width: 120, render: fmtMins },
    { title: "Avg Delay (late trips)", dataIndex: "avgDelayMins", render: (m) => <span style={{ color: m ? "#dc2626" : undefined }}>{fmtMins(m)}</span> },
  ];

  const tripColumns = [
    { title: "Date", dataIndex: "date", width: 110, fixed: "left", render: fmtDate },
    { title: "Trip", dataIndex: "tripNumber", width: 100, fixed: "left" },
    { title: "Vehicle", dataIndex: "vehicleNo", width: 120 },
    { title: "Driver", dataIndex: "driverName", width: 140 },
    ...stageDefs.map((s, i) => ({
      title: s.label,
      key: s.key,
      width: 100,
      render: (_, r) => {
        const st = r.stages[i];
        return st?.minutes == null ? "-" : <span style={{ color: st.late ? "#dc2626" : undefined, fontWeight: st.late ? 700 : 400 }}>{fmtMins(st.minutes)}</span>;
      },
    })),
    { title: "Road (plan / actual)", key: "road", width: 150, render: (_, r) => <span style={{ color: r.travelDelayMins ? "#dc2626" : undefined }}>{fmtMins(r.plannedMins)} / {r.actualMins == null ? "-" : fmtMins(r.actualMins)}</span> },
    { title: "Total", dataIndex: "totalMins", width: 90, render: fmtMins },
    { title: "Result", dataIndex: "onTime", width: 90, fixed: "right", render: (v) => <Tag color={v ? "green" : "red"}>{v ? "On time" : "Late"}</Tag> },
  ];

  return (
    <Card>
      <ReportHeader
        title="Trip Performance Report"
        subtitle="Stage times, on-time % and driver performance"
        range={range}
        onRange={(v) => { setRange(v); setPage((p) => ({ ...p, current: 1 })); }}
        onRefresh={load}
        onExport={exportExcel}
        exporting={exporting}
      />
      <ReportFilterBar
        show={["driver", "vehicle"]}
        value={filters}
        onChange={(v) => { setFilters(v); setPage((p) => ({ ...p, current: 1 })); }}
      />
      {error ? <Alert type="error" message={error} className="mb-3" showIcon /> : null}
      <SummaryCards
        items={[
          { title: "Trips", value: sm.totalTrips ?? 0 },
          { title: "On Time", value: `${sm.onTimePct ?? 0}%`, color: pctColor(sm.onTimePct) },
          { title: "Avg Time in Factory", value: fmtMins(sm.avgFactoryMins) },
          { title: "Avg Road (plan / actual)", value: `${fmtMins(sm.avgPlannedMins)} / ${fmtMins(sm.avgTravelMins)}` },
        ]}
      />
      <Tabs
        items={[
          {
            key: "stages",
            label: "Stages",
            children: <Table rowKey="key" size="middle" loading={loading} columns={stageColumns} dataSource={stageDefs} pagination={false} />,
          },
          {
            key: "drivers",
            label: `Drivers (${(body?.drivers || []).length})`,
            children: <Table rowKey="driverId" size="middle" loading={loading} columns={driverColumns} dataSource={body?.drivers || []} pagination={{ pageSize: 25 }} />,
          },
          {
            key: "trips",
            label: "Trips",
            children: (
              <Table
                rowKey="tripId"
                size="middle"
                loading={loading}
                columns={tripColumns}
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
            ),
          },
        ]}
      />
    </Card>
  );
};

export default TripPerformanceReport;
