import React from "react";
import dayjs from "dayjs";
import { Table, Tooltip } from "antd";
import {
  RightOutlined,
  CarOutlined,
  ClockCircleOutlined,
  AuditOutlined,
  AlertOutlined,
  SafetyCertificateOutlined,
  CheckSquareOutlined,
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

// ========== DUMMY DATA ==========
const CRITICAL_ALERTS = [
  { id: "ALT-0003", event: "Document Expired", ref: "PUC HR26 CD 5678", owner: "Rahul Sharma", level: "Level 3 - Director", status: "Escalated" },
  { id: "ALT-0004", event: "Delivery Delay", ref: "TRIP-0003 (Pune → Lucknow)", owner: "Rahul Sharma", level: "Level 2 - HOD", status: "Open" },
  { id: "ALT-0001", event: "Loading Delay", ref: "LU-0002 Bay 2", owner: "Amit Kumar", level: "Level 1 - Senior", status: "Acknowledged" },
];

const MY_APPROVALS = [
  { id: "TEX-0002", type: "Transport Expense", detail: "Toll - UP16 AB 1234", amount: 1180, by: "Rahul Sharma", status: "Pending" },
  { id: "PO-0002", type: "Purchase Approval", detail: "Printing ink - Om Spare Parts", amount: 16500, by: "Neha Singh", status: "Pending" },
  { id: "DER-0001", type: "Deadline Extension", detail: "TSK-0001 PUC renewal → 08 Dec", amount: null, by: "Rahul Sharma", status: "Pending" },
];

const EXPIRING = [
  { id: "CDOC-0004", name: "PUC HR26 CD 5678", expiry: "2026-11-28", days: -3, stage: "Renewal Pending" },
  { id: "CDOC-0005", name: "Fitness DL01 EF 9012", expiry: "2026-12-06", days: 5, stage: "Application Submitted" },
  { id: "CDOC-0001", name: "Insurance UP16 AB 1234", expiry: "2026-12-20", days: 19, stage: "Renewal Pending" },
  { id: "CDOC-0003", name: "Factory Licence", expiry: "2026-12-31", days: 30, stage: "Inspection" },
];

const COST = [
  { label: "Diesel", value: 184500, max: 250000, tone: "amber" },
  { label: "Freight / Transporter Bills", value: 142000, max: 250000, tone: "blue" },
  { label: "Toll", value: 28600, max: 250000, tone: "purple" },
  { label: "Driver Expenses", value: 19200, max: 250000, tone: "green" },
];


// ========== CHART DATA ==========
const TRIP_TREND = {
  labels: ["25 Nov", "26 Nov", "27 Nov", "28 Nov", "29 Nov", "30 Nov", "01 Dec"],
  datasets: [
    { label: "Delivered", data: [6, 8, 7, 9, 8, 5, 7], borderColor: CHART_COLORS.green, backgroundColor: "rgba(34,197,94,.12)", fill: true, tension: 0.4 },
    { label: "Delayed", data: [1, 0, 2, 1, 2, 1, 1], borderColor: CHART_COLORS.red, backgroundColor: "rgba(239,68,68,.08)", fill: true, tension: 0.4 },
  ],
};

const ALERT_PRIORITY = {
  labels: ["Critical", "High", "Medium", "Low"],
  datasets: [{ data: [1, 2, 1, 1], backgroundColor: [CHART_COLORS.red, CHART_COLORS.amber, CHART_COLORS.blue, CHART_COLORS.green], borderWidth: 0 }],
};

const MODULE_PENDING = {
  labels: ["Transport", "Compliance", "Tasks", "Purchase", "Outward"],
  datasets: [
    { label: "Pending", data: [4, 3, 7, 3, 2], backgroundColor: CHART_COLORS.amber, borderRadius: 6 },
    { label: "Overdue", data: [2, 1, 5, 1, 1], backgroundColor: CHART_COLORS.red, borderRadius: 6 },
  ],
};

const DirectorDashboard = () => (
  <DashShell>
    <Hero title="Director" highlight="Overview" subtitle="All facilities" roleLabel="Director" icon={<CrownOutlined />} />

    <KpiGrid
      kpis={[
        { label: "Vehicles in Transit", value: 1, hint: "Activity based, not GPS", icon: <CarOutlined />, tone: "blue", to: "/transport/trip" },
        { label: "Delayed Trips", value: 1, hint: "TRIP-0003 > 24 hrs", icon: <ClockCircleOutlined />, tone: "red", to: "/transport/trip" },
        { label: "Awaiting My Approval", value: MY_APPROVALS.length, hint: "Expenses, PO, extensions", icon: <AuditOutlined />, tone: "amber", to: "/transport/expenses" },
        { label: "Critical / Escalated Alerts", value: 2, hint: "Open & unresolved", icon: <AlertOutlined />, tone: "red", to: "/monitoring/alerts" },
        { label: "Docs Expiring ≤ 30 Days", value: 3, hint: "1 already expired", icon: <SafetyCertificateOutlined />, tone: "amber", to: "/compliance/expiry-report" },
        { label: "Overdue Employee Tasks", value: 5, hint: "Across departments", icon: <CheckSquareOutlined />, tone: "purple", to: "/work/performance-report" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="Critical & Escalated Alerts" to="/monitoring/alerts" span={7}>
        <MiniTable
          rows={CRITICAL_ALERTS}
          columns={[
            { title: "Alert", dataIndex: "id" },
            { title: "Event", dataIndex: "event" },
            { title: "Reference", dataIndex: "ref" },
            { title: "Responsible", dataIndex: "owner" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Awaiting My Approval" to="/purchase/orders" span={5} note="AI or system never approves automatically.">
        <MiniTable
          rows={MY_APPROVALS}
          columns={[
            { title: "Type", dataIndex: "type" },
            { title: "Detail", dataIndex: "detail" },
            { title: "Amount", dataIndex: "amount", render: (v) => (v ? inr(v) : "—") },
          ]}
        />
      </Panel>

      <Panel title="Compliance - Upcoming & Expired" to="/compliance/expiry-report" span={7}>
        <MiniTable
          rows={EXPIRING}
          columns={[
            { title: "Document", dataIndex: "name" },
            { title: "Expiry", dataIndex: "expiry" },
            {
              title: "Days Left",
              dataIndex: "days",
              render: (d) => <Pill value={d < 0 ? `Expired ${-d}d` : `${d} days`} tone={d < 0 ? "red" : d <= 7 ? "red" : "amber"} />,
            },
            { title: "Renewal Stage", dataIndex: "stage" },
          ]}
        />
      </Panel>

      <Panel title="Transport Cost - This Month (Approved)" to="/transport/expenses" span={5}>
        <BarList items={COST.map((c) => ({ ...c, display: inr(c.value) }))} />
      </Panel>

      <Panel title="Deliveries - Last 7 Days" to="/transport/trip" span={8}>
        <ChartBox>
          <Line data={TRIP_TREND} options={axisOptions()} />
        </ChartBox>
      </Panel>

      <Panel title="Open Alerts by Priority" to="/monitoring/alerts" span={4}>
        <ChartBox>
          <Doughnut data={ALERT_PRIORITY} options={doughnutOptions} />
        </ChartBox>
      </Panel>

      <Panel title="Pending vs Overdue by Module" span={12}>
        <ChartBox height={240}>
          <Bar data={MODULE_PENDING} options={axisOptions()} />
        </ChartBox>
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "Ask AI Assistant", icon: <RobotOutlined />, to: "/ai-assistant" },
            { label: "Command Centre", icon: <DashboardOutlined />, to: "/admin-dashboard" },
            { label: "Alert Center", icon: <AlertOutlined />, to: "/monitoring/alerts" },
            { label: "Expiry Report", icon: <FileSearchOutlined />, to: "/compliance/expiry-report" },
            { label: "Performance Report", icon: <CheckSquareOutlined />, to: "/work/performance-report" },
          ]}
        />
      </Panel>
    </div>
    <DirectorAiFloat />
  </DashShell>
);

export default DirectorDashboard;
