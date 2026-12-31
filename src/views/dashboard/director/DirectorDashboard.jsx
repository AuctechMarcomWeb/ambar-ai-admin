import React, { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import { Table, Tooltip, Segmented, Button, Alert, Spin } from "antd";
import { getRequest } from "../../../Helpers";
import {
  RightOutlined,
  CarOutlined,
  ClockCircleOutlined,
  AlertOutlined,
  CheckSquareOutlined,
  LoginOutlined,
  SendOutlined,
  RollbackOutlined,
  WalletOutlined,
  ReloadOutlined,
  RobotOutlined,
  DashboardOutlined,
  FileSearchOutlined,
  CrownOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import DirectorAiFloat from "./DirectorAiFloat";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Filler,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip as ChartTooltip,
} from "chart.js";

ChartJS.register(BarElement, ArcElement, LineElement, PointElement, Filler, CategoryScale, LinearScale, Legend, ChartTooltip);

// ============================================================
// UI PIECES (own copy for this dashboard)
// ============================================================
const CSS = `
.rd { min-height: 100vh; padding: 5px; background: #f5f6f8; color: #141821; font-size: 13px; }
.rd * { box-sizing: border-box; }
.rd-hero { position: relative; overflow: hidden; padding: 22px; border-radius: 16px; color: #fff; background: linear-gradient(120deg, #12151d, #232a3b); margin-bottom: 14px; }
.rd-hero::after { content: ""; position: absolute; right: -60px; top: -60px; width: 220px; height: 220px; border-radius: 50%; background: radial-gradient(circle, rgba(245,158,11,.28), transparent 70%); }
.rd-hero-top { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
.rd-hero h1 { margin: 0; font-size: 22px; font-weight: 700; color: #fff; }
.rd-hero h1 span { color: #f59e0b; }
.rd-sub { margin-top: 4px; color: #aab2c5; font-size: 12.5px; }
.rd-role { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; background: rgba(245,158,11,.15); color: #fbbf24; font-weight: 600; font-size: 12px; border: 1px solid rgba(245,158,11,.35); }
.rd-kpis { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; margin-bottom: 14px; }
.rd-kpi { position: relative; overflow: hidden; text-align: left; border: 1px solid #e7e9ee; background: #fff; border-radius: 14px; padding: 14px 16px; cursor: pointer; transition: transform .15s, box-shadow .15s; font: inherit; color: inherit; }
.rd-kpi::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--tone); }
.rd-kpi:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(15,23,42,.10); }
.rd-kpi-top { display: flex; justify-content: space-between; align-items: center; }
.rd-kpi-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 17px; }
.rd-kpi-value { font-size: 26px; font-weight: 800; margin-top: 8px; line-height: 1; }
.rd-kpi-label { margin-top: 6px; font-size: 11px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: #667085; }
.rd-kpi-hint { margin-top: 4px; font-size: 11.5px; color: #98a2b3; }
.rd-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 14px; }
.rd-panel { background: #fff; border: 1px solid #e7e9ee; border-radius: 14px; padding: 14px 16px; min-width: 0; }
.rd-panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.rd-panel-title { font-weight: 700; font-size: 14px; color: #141821; }
.rd-link { border: 0; background: none; color: #d97706; font-weight: 600; cursor: pointer; font-size: 12px; padding: 0; }
.rd-pill { display: inline-flex; justify-content: center; min-width: 70px; padding: 2px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 600; }
.rd-bar { height: 8px; border-radius: 999px; background: #f1f2f5; overflow: hidden; }
.rd-bar > i { display: block; height: 100%; border-radius: 999px; }
.rd-actions { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
.rd-action { display: flex; align-items: center; gap: 10px; border: 1px solid #e7e9ee; background: #fafbfc; border-radius: 12px; padding: 12px; cursor: pointer; font: inherit; color: inherit; text-align: left; font-weight: 600; }
.rd-action:hover { border-color: #f59e0b; background: #fffbeb; }
.rd-chart { position: relative; height: 250px; }
.rd-note { margin-top: 10px; font-size: 11.5px; color: #98a2b3; }
.rd-span-12 { grid-column: span 12; } .rd-span-8 { grid-column: span 8; } .rd-span-7 { grid-column: span 7; }
.rd-span-6 { grid-column: span 6; } .rd-span-5 { grid-column: span 5; } .rd-span-4 { grid-column: span 4; }
@media (max-width: 1100px) { .rd-span-8, .rd-span-7, .rd-span-6, .rd-span-5, .rd-span-4 { grid-column: span 12; } }
`;

const TONES = {
  amber: { bg: "#fff7e6", fg: "#d97706" },
  red: { bg: "#fef2f2", fg: "#dc2626" },
  green: { bg: "#ecfdf3", fg: "#16a34a" },
  blue: { bg: "#eff6ff", fg: "#2563eb" },
  purple: { bg: "#f5f3ff", fg: "#7c3aed" },
  slate: { bg: "#f1f5f9", fg: "#475569" },
};

const PILL_RULES = {
  red: /(delay|overdue|expired|critical|failed|rejected|escalated|missing|high|emergency)/i,
  green: /(delivered|completed|verified|approved|resolved|active|closed|on track|available|exited|released|accepted|valid|low)/i,
  amber: /(pending|transit|progress|waiting|expiring|submitted|scheduled|inside|open|assigned|acknowledged|due|medium|loading|upload|retrying|queued|awaiting|urgent)/i,
};
const toneFor = (value) =>
  PILL_RULES.red.test(value)
    ? "red"
    : PILL_RULES.green.test(value)
      ? "green"
      : PILL_RULES.amber.test(value)
        ? "amber"
        : "slate";

const Pill = ({ value, tone }) => {
  const t = TONES[tone || toneFor(String(value || ""))];
  return (
    <span className="rd-pill" style={{ background: t.bg, color: t.fg }}>
      {value || "—"}
    </span>
  );
};

const DashShell = ({ children }) => (
  <>
    <style>{CSS}</style>
    <div className="rd">{children}</div>
  </>
);

const Hero = ({ title, highlight, subtitle, roleLabel, icon }) => (
  <header className="rd-hero">
    <div className="rd-hero-top">
      <div>
        <h1>
          {title} {highlight && <span>{highlight}</span>}
        </h1>
        <div className="rd-sub">
          Amber Packages India Pvt. Ltd. · {dayjs().format("dddd, DD MMMM YYYY")}
          {subtitle ? ` · ${subtitle}` : ""}
        </div>
      </div>
      <span className="rd-role">
        {icon} {roleLabel}
      </span>
    </div>
  </header>
);

// kpis: [{ label, value, hint, icon, tone, to }]
const KpiGrid = ({ kpis }) => {
  const navigate = useNavigate();
  return (
    <div className="rd-kpis">
      {kpis.map((k) => {
        const t = TONES[k.tone || "slate"];
        return (
          <Tooltip key={k.label} title={k.to ? "Click to open records" : ""}>
            <button
              type="button"
              className="rd-kpi"
              style={{ "--tone": t.fg }}
              onClick={() => k.to && navigate(k.to)}
            >
              <div className="rd-kpi-top">
                <div className="rd-kpi-icon" style={{ background: t.bg, color: t.fg }}>
                  {k.icon}
                </div>
                {k.to && <RightOutlined style={{ color: "#c0c5d0", fontSize: 11 }} />}
              </div>
              <div className="rd-kpi-value" style={{ color: t.fg }}>
                {k.value}
              </div>
              <div className="rd-kpi-label">{k.label}</div>
              {k.hint && <div className="rd-kpi-hint">{k.hint}</div>}
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
};

const Panel = ({ title, to, linkText = "View all", span = 6, children, note }) => {
  const navigate = useNavigate();
  return (
    <section className={`rd-panel rd-span-${span}`}>
      <div className="rd-panel-head">
        <span className="rd-panel-title">{title}</span>
        {to && (
          <button type="button" className="rd-link" onClick={() => navigate(to)}>
            {linkText} <RightOutlined style={{ fontSize: 10 }} />
          </button>
        )}
      </div>
      {children}
      {note && <div className="rd-note">{note}</div>}
    </section>
  );
};

const MiniTable = ({ columns, rows, rowKey = "id" }) => (
  <Table
    size="small"
    columns={columns}
    dataSource={rows}
    rowKey={rowKey}
    pagination={false}
    scroll={{ x: "max-content" }}
  />
);

// items: [{ label, value, max, tone, suffix, display }]
const BarList = ({ items }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    {items.map((item) => {
      const t = TONES[item.tone || "amber"];
      const pct = item.max ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
      return (
        <div key={item.label}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontWeight: 600 }}>{item.label}</span>
            <span style={{ color: "#667085" }}>
              {item.display ?? item.value}
              {item.suffix || ""}
            </span>
          </div>
          <div className="rd-bar">
            <i style={{ width: `${pct}%`, background: t.fg }} />
          </div>
        </div>
      );
    })}
  </div>
);

// actions: [{ label, icon, to }]
const QuickActions = ({ actions }) => {
  const navigate = useNavigate();
  return (
    <div className="rd-actions">
      {actions.map((a) => (
        <button key={a.label} type="button" className="rd-action" onClick={() => navigate(a.to)}>
          <span style={{ color: "#d97706", fontSize: 16 }}>{a.icon}</span>
          {a.label}
        </button>
      ))}
    </div>
  );
};

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// ========== CHART THEME ==========
const CHART_COLORS = {
  amber: "#f59e0b",
  red: "#ef4444",
  green: "#22c55e",
  blue: "#3b82f6",
  purple: "#8b5cf6",
  slate: "#94a3b8",
  teal: "#14b8a6",
};

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 8, padding: 14 } },
    tooltip: { backgroundColor: "#141821", padding: 10, cornerRadius: 8 },
  },
};

const axisOptions = (stacked = false) => ({
  ...baseOptions,
  scales: {
    x: { stacked, grid: { display: false }, ticks: { color: "#667085" } },
    y: { stacked, beginAtZero: true, grid: { color: "#f1f2f5" }, ticks: { color: "#667085", precision: 0 } },
  },
});

const doughnutOptions = { ...baseOptions, cutout: "68%" };

const ChartBox = ({ children, height = 250 }) => (
  <div className="rd-chart" style={{ height }}>
    {children}
  </div>
);

// ========== LIVE DATA ==========
// Sources (all real, refreshed every 60s):
//   /reports/dashboard        live position, period flow, expense totals (onward / return), SLA overdue, trend, recent
//   /reports/director         stage times, team activity, top customers, delay reasons
//   /reports/expenses         expense total by type for the period
//   /reports/delayed-trips    delayed %, late on road, late returns
//   /reports/trip-performance on-time %, returning now, avg return time
const RANGES = [
  { label: "Today", value: "today", days: 0 },
  { label: "Last 7 days", value: "7d", days: 6 },
  { label: "Last 30 days", value: "30d", days: 29 },
];

const STATUS_LABEL = {
  ARRIVED_AT_FACTORY: "Arrived at factory",
  GATE_IN_COMPLETE: "Gate-in done",
  TRIP_ASSIGNED: "Trip assigned",
  LOADING_COMPLETE: "Loading done",
  BILL_GENERATED: "Bill generated",
  GATE_OUT_COMPLETE: "Gate-out done",
  IN_TRANSIT: "In transit",
  ARRIVED_AT_CUSTOMER: "At customer",
  UNLOADING_COMPLETE: "Unloading done",
  RETURN_TO_FACTORY: "Returning to factory",
  TRIP_COMPLETE: "Trip complete",
  CANCELLED: "Cancelled",
  LOADING_START_REVERTED: "Loading start reverted",
};
const statusText = (s) => STATUS_LABEL[s] || String(s || "-").replace(/_/g, " ").toLowerCase();

const fmtMins = (m) => {
  if (m === null || m === undefined) return "—";
  const v = Math.max(0, Math.round(m));
  const h = Math.floor(v / 60);
  const min = v % 60;
  if (!h) return `${min}m`;
  return min ? `${h}h ${min}m` : `${h}h`;
};

const EXPENSE_TONES = ["amber", "blue", "purple", "green", "red", "slate"];

const reportPath = (path, params) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== "")).toString();
  return `reports/${path}${qs ? `?${qs}` : ""}`;
};

const Empty = ({ text }) => <div style={{ padding: "18px 0", textAlign: "center", color: "#98a2b3" }}>{text}</div>;

const useDirectorData = (rangeKey) => {
  const [state, setState] = useState({ loading: true, error: "", data: {} });

  const load = useCallback(async () => {
    const r = RANGES.find((x) => x.value === rangeKey) || RANGES[0];
    const dates = {
      startDate: dayjs().subtract(r.days, "day").format("YYYY-MM-DD"),
      endDate: dayjs().format("YYYY-MM-DD"),
    };
    const calls = {
      dash: reportPath("dashboard", { range: rangeKey, slaLimit: 8, recentLimit: 8 }),
      director: reportPath("director", { range: rangeKey }),
      expenses: reportPath("expenses", { ...dates, page: 1, limit: 1 }),
      delayed: reportPath("delayed-trips", { ...dates, page: 1, limit: 1 }),
      perf: reportPath("trip-performance", { ...dates, page: 1, limit: 1 }),
    };
    const keys = Object.keys(calls);
    // One failing report must not blank the whole dashboard
    const results = await Promise.allSettled(keys.map((k) => getRequest(calls[k])));
    const data = {};
    const failed = [];
    results.forEach((res, i) => {
      if (res.status === "fulfilled") data[keys[i]] = res.value?.data || {};
      else failed.push(res.reason);
    });
    const firstErr = failed[0];
    setState({
      loading: false,
      data,
      error: failed.length
        ? firstErr?.response?.status === 403
          ? "Only Director / Super Admin can see the full dashboard."
          : firstErr?.response?.data?.message || firstErr?.message || "Some figures could not be loaded."
        : "",
    });
  }, [rangeKey]);

  useEffect(() => {
    setState((s) => ({ ...s, loading: true }));
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, [load]);

  return { ...state, reload: load };
};

const DirectorDashboard = () => {
  const [rangeKey, setRangeKey] = useState("today");
  const { loading, error, data, reload } = useDirectorData(rangeKey);
  const rangeLabel = RANGES.find((r) => r.value === rangeKey)?.label || "";

  const dashBody = data.dash || {};
  const dash = dashBody.data || {};
  const live = dash.live || {};
  const period = dash.period || {};
  const sla = dash.sla || {};
  const director = data.director?.data || {};
  const expSummary = data.expenses?.meta?.summary || data.expenses?.summary || {};
  const delayedSummary = data.delayed?.meta?.summary || data.delayed?.summary || {};
  const perfSummary = data.perf?.meta?.summary || data.perf?.summary || {};
  const statusCounts = live.statusCounts || {};
  const returningLive = (statusCounts.UNLOADING_COMPLETE || 0) + (statusCounts.RETURN_TO_FACTORY || 0);
  const outboundLive = Math.max(0, (live.onRoad || 0) - returningLive);

  // Expense bars: by type + the onward / return split
  const byType = expSummary.byType || [];
  const expMax = Math.max(1, ...byType.map((t) => t.amount || 0));
  const legMax = Math.max(1, period.onwardExpenseTotal || 0, period.returnExpenseTotal || 0);

  const trendDays = dash.trend || [];
  const trend = {
    labels: trendDays.map((d) => dayjs(d.date).format("DD MMM")),
    datasets: [
      { label: "Arrived", data: trendDays.map((d) => d.arrived), borderColor: CHART_COLORS.blue, backgroundColor: "rgba(59,130,246,.10)", fill: true, tension: 0.4 },
      { label: "Completed", data: trendDays.map((d) => d.completed), borderColor: CHART_COLORS.green, backgroundColor: "rgba(34,197,94,.12)", fill: true, tension: 0.4 },
    ],
  };

  const liveSplit = [
    { label: "At gate", value: live.atGate || 0, color: CHART_COLORS.amber },
    { label: "Inside factory", value: live.inside || 0, color: CHART_COLORS.purple },
    { label: "On road (to customer)", value: outboundLive, color: CHART_COLORS.blue },
    { label: "Returning", value: returningLive, color: CHART_COLORS.teal },
  ];
  const liveChart = {
    labels: liveSplit.map((s) => s.label),
    datasets: [{ data: liveSplit.map((s) => s.value), backgroundColor: liveSplit.map((s) => s.color), borderWidth: 0 }],
  };

  const stages = director.stages || [];
  const stageChart = {
    labels: stages.map((s) => s.stage),
    datasets: [
      { label: "Avg time (min)", data: stages.map((s) => s.avgMinutes), backgroundColor: CHART_COLORS.amber, borderRadius: 6 },
      { label: "Limit (min)", data: stages.map((s) => s.limit || 0), backgroundColor: CHART_COLORS.slate, borderRadius: 6 },
    ],
  };

  const hasTrend = trendDays.some((d) => d.arrived || d.completed);
  const hasLive = liveSplit.some((s) => s.value);
  const hasStages = stages.some((s) => s.count);

  return (
    <DashShell>
      <Hero
        title="Director"
        highlight="Overview"
        subtitle={`${rangeLabel}${dash.generatedAt ? ` · updated ${dayjs(dash.generatedAt).format("hh:mm A")}` : ""}`}
        roleLabel="Director"
        icon={<CrownOutlined />}
      />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 12 }}>
        <Segmented options={RANGES.map(({ label, value }) => ({ label, value }))} value={rangeKey} onChange={setRangeKey} />
        <Button icon={<ReloadOutlined />} onClick={reload} loading={loading}>
          Refresh
        </Button>
      </div>

      {error ? <Alert type="warning" showIcon message={error} style={{ marginBottom: 12 }} /> : null}

      <Spin spinning={loading && !dashBody.data}>
        <KpiGrid
          kpis={[
            { label: "Open Trips", value: live.open ?? "—", hint: `Out ${live.outward ?? 0} · In ${live.inward ?? 0}`, icon: <CarOutlined />, tone: "blue", to: "/reports/trip-performance" },
            { label: "At Gate / Inside", value: `${live.atGate ?? 0} / ${live.inside ?? 0}`, hint: "Waiting at gate · inside factory", icon: <LoginOutlined />, tone: "purple", to: "/reports/trip-performance" },
            { label: "On Road", value: outboundLive, hint: "Going to customer", icon: <SendOutlined />, tone: "blue", to: "/reports/trip-performance" },
            { label: "Returning to Factory", value: returningLive, hint: perfSummary.avgReturnMins ? `Avg return ${fmtMins(perfSummary.avgReturnMins)}` : "After unloading", icon: <RollbackOutlined />, tone: "green", to: "/reports/trip-performance" },
            { label: "SLA Overdue Now", value: sla.overdue ?? 0, hint: `${sla.unacknowledged ?? 0} not acknowledged`, icon: <AlertOutlined />, tone: sla.overdue ? "red" : "green", to: "/reports/delayed-trips" },
            { label: "Delayed Trips", value: delayedSummary.delayedTrips ?? 0, hint: `${delayedSummary.delayedPct ?? 0}% of ${delayedSummary.totalTrips ?? 0} · ${rangeLabel}`, icon: <ClockCircleOutlined />, tone: delayedSummary.delayedTrips ? "red" : "green", to: "/reports/delayed-trips" },
            { label: "On-time %", value: `${perfSummary.onTimePct ?? 0}%`, hint: `${perfSummary.onTimeTrips ?? 0} of ${perfSummary.totalTrips ?? 0} trips`, icon: <CheckSquareOutlined />, tone: (perfSummary.onTimePct ?? 0) >= 90 ? "green" : "amber", to: "/reports/trip-performance" },
            { label: "Trip Expenses", value: inr(period.expenseTotal), hint: `Return trip ${inr(period.returnExpenseTotal)}`, icon: <WalletOutlined />, tone: "amber", to: "/reports/expenses" },
          ]}
        />

        <div className="rd-grid">
          <Panel title={`SLA Overdue Now (${sla.overdue ?? 0})`} to="/reports/delayed-trips" span={7} note="Trips stuck in a stage longer than its acknowledgement time.">
            {(sla.items || []).length ? (
              <MiniTable
                rowKey="tripId"
                rows={sla.items}
                columns={[
                  { title: "Trip", dataIndex: "tripNumber" },
                  { title: "Vehicle", dataIndex: "vehicleRegNo" },
                  { title: "Stage", dataIndex: "stage" },
                  { title: "Owner", dataIndex: "owner" },
                  { title: "Waiting", dataIndex: "minutes", render: (m, r) => <Pill value={`${fmtMins(m)} / ${fmtMins(r.limit)}`} tone="red" /> },
                  { title: "Ack", dataIndex: "acknowledged", render: (a, r) => (a ? <Tooltip title={r.delayReason || ""}><span><Pill value="Acknowledged" tone="amber" /></span></Tooltip> : <Pill value="Pending" tone="red" />) },
                ]}
              />
            ) : (
              <Empty text="No trip is over its SLA right now" />
            )}
          </Panel>

          <Panel title={`Trip Expenses · ${rangeLabel}`} to="/reports/expenses" span={5} note={`${period.expenseCount ?? 0} entries · return trip = added after unloading`}>
            <BarList
              items={[
                { label: `Onward trip (${period.onwardExpenseCount ?? 0})`, value: period.onwardExpenseTotal || 0, max: legMax, tone: "blue", display: inr(period.onwardExpenseTotal) },
                { label: `Return trip (${period.returnExpenseCount ?? 0})`, value: period.returnExpenseTotal || 0, max: legMax, tone: "green", display: inr(period.returnExpenseTotal) },
              ]}
            />
            <div style={{ borderTop: "1px solid #f1f2f5", margin: "14px 0" }} />
            {byType.length ? (
              <BarList
                items={byType.slice(0, 5).map((t, i) => ({
                  label: t.expenseType,
                  value: t.amount,
                  max: expMax,
                  tone: EXPENSE_TONES[i % EXPENSE_TONES.length],
                  display: inr(t.amount),
                }))}
              />
            ) : (
              <Empty text="No expenses in this period" />
            )}
          </Panel>

          <Panel title="Trips - Arrived vs Completed" to="/reports/trip-performance" span={8}>
            {hasTrend ? (
              <ChartBox>
                <Line data={trend} options={axisOptions()} />
              </ChartBox>
            ) : (
              <Empty text="No trips in this period" />
            )}
          </Panel>

          <Panel title="Vehicles Right Now" span={4}>
            {hasLive ? (
              <ChartBox>
                <Doughnut data={liveChart} options={doughnutOptions} />
              </ChartBox>
            ) : (
              <Empty text="No open trips" />
            )}
          </Panel>

          <Panel title="Return Journeys" to="/reports/delayed-trips" span={5} note="Expected return = planned road time (+15 min grace).">
            <BarList
              items={[
                { label: "Returning now", value: returningLive, max: Math.max(1, live.open || 0), tone: "green" },
                { label: `Returned · ${rangeLabel}`, value: perfSummary.returnedTrips || 0, max: Math.max(1, perfSummary.totalTrips || 0), tone: "blue" },
                { label: `Late returns · ${rangeLabel}`, value: delayedSummary.returnDelayed || 0, max: Math.max(1, perfSummary.returnedTrips || 0, delayedSummary.returnDelayed || 0), tone: "red", suffix: delayedSummary.returningLate ? ` (${delayedSummary.returningLate} still on the way)` : "" },
              ]}
            />
            <div style={{ display: "flex", gap: 24, marginTop: 14 }}>
              <div>
                <div className="rd-kpi-label">Avg return time</div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>{fmtMins(perfSummary.avgReturnMins || null)}</div>
              </div>
              <div>
                <div className="rd-kpi-label">Avg return delay</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: delayedSummary.returnDelayed ? "#dc2626" : undefined }}>
                  {delayedSummary.returnDelayed ? fmtMins(delayedSummary.avgReturnDelayMins) : "—"}
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Stage Time vs Limit" to="/reports/trip-performance" span={7}>
            {hasStages ? (
              <ChartBox height={240}>
                <Bar data={stageChart} options={axisOptions()} />
              </ChartBox>
            ) : (
              <Empty text="No stage finished in this period" />
            )}
            {hasStages ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                {stages.filter((s) => s.count).map((s) => (
                  <Pill
                    key={s.key}
                    value={`${s.stage}: ${s.onTimePct == null ? "—" : `${s.onTimePct}%`} on time`}
                    tone={s.onTimePct == null ? "slate" : s.onTimePct >= 90 ? "green" : s.onTimePct >= 70 ? "amber" : "red"}
                  />
                ))}
              </div>
            ) : null}
          </Panel>

          <Panel title="Recent Delay Reasons" to="/reports/delayed-trips" span={6}>
            {(director.delays || []).length ? (
              <MiniTable
                rows={director.delays}
                columns={[
                  { title: "Trip", dataIndex: "tripNumber" },
                  { title: "Vehicle", dataIndex: "vehicleRegNo" },
                  { title: "Reason", dataIndex: "delayReason", ellipsis: true },
                  { title: "When", dataIndex: "delayAcknowledgedAt", render: (v) => (v ? dayjs(v).format("DD MMM, hh:mm A") : "—") },
                ]}
              />
            ) : (
              <Empty text="No delay recorded in this period" />
            )}
          </Panel>

          <Panel title="Recent Activity" span={6}>
            {(dash.recent || []).length ? (
              <MiniTable
                rows={dash.recent}
                columns={[
                  { title: "Trip", dataIndex: "tripNumber", render: (v, r) => `${v || "—"}${r.vehicleRegNo ? ` · ${r.vehicleRegNo}` : ""}` },
                  { title: "Action", dataIndex: "action", render: (a) => <Pill value={statusText(a)} /> },
                  { title: "By", dataIndex: "performer", render: (p) => (p?.name ? `${p.name}${(p.roles || []).includes("FLEET_CONTROLLER") ? " (Fleet Controller)" : ""}` : "-") },
                  { title: "When", dataIndex: "performedAt", render: (v) => dayjs(v).format("DD MMM, hh:mm A") },
                ]}
              />
            ) : (
              <Empty text="No activity yet" />
            )}
          </Panel>

          <Panel title="Top Customers (dispatched)" span={4}>
            {(director.customers || []).length ? (
              <BarList
                items={director.customers.map((c) => ({
                  label: c.name,
                  value: c.dispatched,
                  max: Math.max(...director.customers.map((x) => x.dispatched)),
                  tone: "blue",
                  suffix: " trips",
                }))}
              />
            ) : (
              <Empty text="No dispatch in this period" />
            )}
          </Panel>

          <Panel title="Most Active Team Members" span={4}>
            {(director.team || []).length ? (
              <BarList
                items={director.team.slice(0, 6).map((u) => ({
                  label: u.name,
                  value: u.actions,
                  max: Math.max(...director.team.map((x) => x.actions)),
                  tone: "purple",
                  suffix: " actions",
                }))}
              />
            ) : (
              <Empty text="No activity in this period" />
            )}
          </Panel>

          <Panel title="Company Setup" span={4}>
            <BarList
              items={[
                { label: "Active users", value: director.masters?.activeUsers ?? 0, max: 0, display: director.masters?.activeUsers ?? "—" },
                { label: "Vehicles", value: director.masters?.vehicles ?? 0, max: 0, display: director.masters?.vehicles ?? "—" },
                { label: "Customers", value: director.masters?.customers ?? 0, max: 0, display: director.masters?.customers ?? "—" },
                { label: "Total trips (all time)", value: live.totalTrips ?? 0, max: 0, display: live.totalTrips ?? "—" },
              ]}
            />
          </Panel>

          <Panel title="Quick Actions" span={12}>
            <QuickActions
              actions={[
                { label: "Expense Report", icon: <WalletOutlined />, to: "/reports/expenses" },
                { label: "Monthly Expenses", icon: <FileSearchOutlined />, to: "/reports/monthly-expenses" },
                { label: "Delayed Trips", icon: <ClockCircleOutlined />, to: "/reports/delayed-trips" },
                { label: "Trip Performance", icon: <DashboardOutlined />, to: "/reports/trip-performance" },
                { label: "Ask AI Assistant", icon: <RobotOutlined />, to: "/ai-assistant" },
              ]}
            />
          </Panel>
        </div>
      </Spin>
      <DirectorAiFloat />
    </DashShell>
  );
};

export default DirectorDashboard;
