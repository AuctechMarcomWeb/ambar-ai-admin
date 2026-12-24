// Director – Delay Trip Report: trips that broke a stage SLA, reached the
// customer later than the planned travel time, or have a delay reason.
// API: GET /reports/delayed-trips
import React, { useCallback, useEffect, useState } from "react";
import { Card, Table, Tag, Alert, Space } from "antd";
import { handleExport } from "../../Utils/exportUtils";
import {
  fetchReport, apiError, fmtMins, fmtKm, fmtDate,
  thisMonth, rangeToParams, ReportHeader, SummaryCards, ReportFilterBar,
} from "./reportUtils";

const DelayedTripsReport = () => {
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
      setBody(await fetchReport("delayed-trips", { ...rangeToParams(range), ...filters, page: page.current, limit: page.pageSize }));
      setError("");
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
  }, [range, page, filters]);

  useEffect(() => { load(); }, [load]);

  const exportExcel = async () => {
    setExporting(true);
    try {
      const all = await fetchReport("delayed-trips", { ...rangeToParams(range), ...filters, isPagination: "false" });
      handleExport(
        "excel",
        (all.data || []).map((t) => ({
          Date: fmtDate(t.date),
          Trip: t.tripNumber,
          Vehicle: t.vehicleNo,
          Driver: t.driverName,
          Customer: t.customerName,
          Distance: fmtKm(t.distance),
          "Planned Travel": fmtMins(t.plannedMins),
          "Actual Travel": t.actualMins == null ? "Not reached" : fmtMins(t.actualMins),
          "Road Delay": t.travelDelayMins ? fmtMins(t.travelDelayMins) : "",
          "Late Stages": t.stages.filter((s) => s.late).map((s) => `${s.label} +${fmtMins(s.lateBy)}`).join(", "),
          "Time in Factory": fmtMins(t.factoryMins),
          "Delay Reason": t.delayReason || "",
        })),
        "Delay_Trip_Report",
      );
    } catch (e) {
      setError(apiError(e));
    } finally {
      setExporting(false);
    }
  };

  const sm = body?.summary || {};
  const worst = Object.entries(sm.lateByStage || {}).sort((a, b) => b[1] - a[1])[0];

  const columns = [
    { title: "Date", dataIndex: "date", width: 110, render: fmtDate },
    { title: "Trip", dataIndex: "tripNumber", width: 100 },
    { title: "Vehicle", dataIndex: "vehicleNo", width: 130 },
    { title: "Driver", dataIndex: "driverName", width: 140 },
    { title: "Customer", dataIndex: "customerName", width: 150 },
    { title: "Distance", dataIndex: "distance", width: 90, render: fmtKm },
    { title: "Planned", dataIndex: "plannedMins", width: 90, render: fmtMins },
    {
      title: "Actual",
      dataIndex: "actualMins",
      width: 100,
      render: (m, r) =>
        m == null ? <span className="text-gray-400">Not reached</span> : (
          <span style={{ color: r.travelDelayMins ? "#dc2626" : undefined, fontWeight: 600 }}>{fmtMins(m)}</span>
        ),
    },
    {
      title: "Delays",
      key: "delays",
      width: 260,
      render: (_, r) => (
        <Space size={[4, 4]} wrap>
          {r.travelDelayMins ? <Tag color="red">Road +{fmtMins(r.travelDelayMins)}</Tag> : null}
          {r.stages.filter((s) => s.late).map((s) => (
            <Tag key={s.key} color="orange">{s.label} +{fmtMins(s.lateBy)}</Tag>
          ))}
        </Space>
      ),
    },
    { title: "In Factory", dataIndex: "factoryMins", width: 100, render: fmtMins },
    { title: "Delay Reason", dataIndex: "delayReason", ellipsis: true, render: (v) => v || "-" },
  ];

  return (
    <Card>
      <ReportHeader
        title="Delay Trip Report"
        subtitle={worst && worst[1] ? `Most late stage: ${worst[0]} (${worst[1]} trips)` : "Trips late at a stage or on the road"}
        range={range}
        onRange={(v) => { setRange(v); setPage((p) => ({ ...p, current: 1 })); }}
        onRefresh={load}
        onExport={exportExcel}
        exporting={exporting}
      />
      <ReportFilterBar
        show={["driver"]}
        value={filters}
        onChange={(v) => { setFilters(v); setPage((p) => ({ ...p, current: 1 })); }}
      />
      {error ? <Alert type="error" message={error} className="mb-3" showIcon /> : null}
      <SummaryCards
        items={[
          { title: "Delayed Trips", value: `${sm.delayedTrips ?? 0} / ${sm.totalTrips ?? 0}`, color: "#dc2626" },
          { title: "Delayed %", value: `${sm.delayedPct ?? 0}%` },
          { title: "Late on Road", value: sm.travelDelayed ?? 0 },
          { title: "Avg Road Delay", value: fmtMins(sm.avgTravelDelayMins) },
        ]}
      />
      <Table
        rowKey="tripId"
        size="middle"
        loading={loading}
        columns={columns}
        dataSource={body?.data || []}
        scroll={{ x: 1500 }}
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

export default DelayedTripsReport;
