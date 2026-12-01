import React from "react";
import dayjs from "dayjs";
import { Table, Tooltip } from "antd";
import {
  RightOutlined,
  CarOutlined,
  NodeIndexOutlined,
  LoginOutlined,
  ClockCircleOutlined,
  RollbackOutlined,
  FileDoneOutlined,
  DollarOutlined,
  SafetyCertificateOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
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
const VEHICLES = [
  { id: "UP16 AB 1234", type: "Truck 10T", driver: "Ramesh Yadav", status: "Available", update: "2026-11-30 12:30", source: "Gate Entry" },
  { id: "HR26 CD 5678", type: "Container 20T", driver: "Mohan Lal", status: "Loading", update: "2026-12-01 10:05", source: "Loading Staff" },
  { id: "DL01 EF 9012", type: "Tempo 2T", driver: "Sanjay Kumar", status: "In Transit", update: "2026-12-02 10:15", source: "Transport Manager" },
  { id: "MH12 GH 3456", type: "Truck 16T", driver: "Pappu Singh", status: "Delayed", update: "2026-11-29 18:00", source: "Manual Entry" },
];

const DELAYS = [
  { id: "TRIP-0003", what: "Delivery delay", ref: "MH12 GH 3456 → Big Bazaar", reason: "Highway blocked near Kanpur", status: "Delayed" },
  { id: "LU-0002", what: "Loading delay", ref: "HR26 CD 5678 · Bay 2", reason: "Forklift breakdown (50 min)", status: "Delayed" },
  { id: "VR-0002", what: "Return overdue", ref: "MH12 GH 3456", reason: "Trip still on route", status: "Overdue" },
];

const EXPENSES = [
  { id: "TEX-0002", cat: "Toll", vehicle: "UP16 AB 1234", amount: 1180, status: "Submitted" },
  { id: "TEX-0003", cat: "Transporter Bill", vehicle: "MH12 GH 3456", amount: 46500, status: "Correction Required" },
];

const VEHICLE_DOCS = [
  { id: "1", doc: "PUC", vehicle: "HR26 CD 5678", expiry: "2026-11-28", status: "Expired" },
  { id: "2", doc: "Fitness", vehicle: "DL01 EF 9012", expiry: "2026-12-06", status: "Expiring" },
  { id: "3", doc: "Insurance", vehicle: "UP16 AB 1234", expiry: "2026-12-20", status: "Expiring" },
];


// ========== CHART DATA ==========
const FLEET = {
  labels: ["Available", "Loading", "In Transit", "Delayed", "Under Maintenance"],
  datasets: [{ data: [1, 1, 1, 1, 0], backgroundColor: [CHART_COLORS.green, CHART_COLORS.amber, CHART_COLORS.blue, CHART_COLORS.red, CHART_COLORS.slate], borderWidth: 0 }],
};

const DAILY_TRIPS = {
  labels: ["25 Nov", "26 Nov", "27 Nov", "28 Nov", "29 Nov", "30 Nov", "01 Dec"],
  datasets: [
    { label: "On Time", data: [5, 7, 5, 8, 6, 4, 6], backgroundColor: CHART_COLORS.green, borderRadius: 6 },
    { label: "Delayed", data: [1, 0, 2, 1, 2, 1, 1], backgroundColor: CHART_COLORS.red, borderRadius: 6 },
  ],
};

const EXPENSE_CATEGORY = {
  labels: ["Diesel", "Freight", "Toll", "Driver", "Transporter Bills", "Other"],
  datasets: [
    { label: "Estimated", data: [180000, 120000, 30000, 20000, 95000, 8000], backgroundColor: "rgba(148,163,184,.6)", borderRadius: 6 },
    { label: "Actual", data: [184500, 112000, 28600, 19200, 104500, 6400], backgroundColor: CHART_COLORS.amber, borderRadius: 6 },
  ],
};

const WAITING = {
  labels: ["06-08", "08-10", "10-12", "12-14", "14-16", "16-18"],
  datasets: [{ label: "Avg gate waiting (min)", data: [12, 35, 50, 28, 18, 22], borderColor: CHART_COLORS.purple, backgroundColor: "rgba(139,92,246,.12)", fill: true, tension: 0.4 }],
};

const TransportManagerDashboard = () => (
  <DashShell>
    <Hero title="Transport" highlight="Control" subtitle="Vehicle operations · first priority module" roleLabel="Transport Manager" icon={<CarOutlined />} />

    <KpiGrid
      kpis={[
        { label: "Vehicles Available", value: 1, hint: "Ready for next trip", icon: <CarOutlined />, tone: "green", to: "/masters/vehicle" },
        { label: "In Transit", value: 1, hint: "Activity based, not GPS", icon: <NodeIndexOutlined />, tone: "blue", to: "/transport/trip" },
        { label: "Inside Premises", value: 1, hint: "Gate-in, not exited", icon: <LoginOutlined />, tone: "slate", to: "/transport/gate-entry" },
        { label: "Delayed (Trip / Loading)", value: 2, hint: "Needs action", icon: <ClockCircleOutlined />, tone: "red", to: "/transport/trip" },
        { label: "Overdue Returns", value: 1, hint: "MH12 GH 3456", icon: <RollbackOutlined />, tone: "red", to: "/transport/vehicle-return" },
        { label: "Missing / Unverified POD", value: 2, hint: "Follow up", icon: <FileDoneOutlined />, tone: "amber", to: "/transport/pod" },
        { label: "Expenses to Approve", value: inr(47680), hint: "2 bills", icon: <DollarOutlined />, tone: "purple", to: "/transport/expenses" },
        { label: "Vehicle Docs at Risk", value: 3, hint: "1 expired", icon: <SafetyCertificateOutlined />, tone: "red", to: "/compliance/documents" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="Vehicle Status Board" to="/masters/vehicle" span={7} note="Status shows the latest recorded activity and its source - not live GPS location.">
        <MiniTable
          rows={VEHICLES}
          columns={[
            { title: "Vehicle", dataIndex: "id" },
            { title: "Type", dataIndex: "type" },
            { title: "Driver", dataIndex: "driver" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
            { title: "Last Update", dataIndex: "update" },
            { title: "Source", dataIndex: "source" },
          ]}
        />
      </Panel>

      <Panel title="Delays & Exceptions" to="/monitoring/alerts" span={5}>
        <MiniTable
          rows={DELAYS}
          columns={[
            { title: "Ref", dataIndex: "id" },
            { title: "Issue", dataIndex: "what" },
            { title: "Reason", dataIndex: "reason" },
          ]}
        />
      </Panel>

      <Panel title="Expenses Pending Approval" to="/transport/expenses" span={6}>
        <MiniTable
          rows={EXPENSES}
          columns={[
            { title: "Expense", dataIndex: "id" },
            { title: "Category", dataIndex: "cat" },
            { title: "Vehicle", dataIndex: "vehicle" },
            { title: "Amount", dataIndex: "amount", render: inr },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Vehicle Compliance" to="/compliance/documents" span={6} note="Expired documents show a warning during vehicle assignment.">
        <MiniTable
          rows={VEHICLE_DOCS}
          columns={[
            { title: "Document", dataIndex: "doc" },
            { title: "Vehicle", dataIndex: "vehicle" },
            { title: "Expiry", dataIndex: "expiry" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Fleet Status" to="/masters/vehicle" span={4}>
        <ChartBox>
          <Doughnut data={FLEET} options={doughnutOptions} />
        </ChartBox>
      </Panel>

      <Panel title="Trips - Last 7 Days" to="/transport/trip" span={8}>
        <ChartBox>
          <Bar data={DAILY_TRIPS} options={axisOptions(true)} />
        </ChartBox>
      </Panel>

      <Panel title="Transport Expense - Estimated vs Actual" to="/transport/expenses" span={7}>
        <ChartBox>
          <Bar data={EXPENSE_CATEGORY} options={axisOptions()} />
        </ChartBox>
      </Panel>

      <Panel title="Gate Waiting by Time Slot (Today)" to="/transport/gate-entry" span={5}>
        <ChartBox>
          <Line data={WAITING} options={axisOptions()} />
        </ChartBox>
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "Assign Dispatch", icon: <SendOutlined />, to: "/transport/dispatch" },
            { label: "Trips", icon: <NodeIndexOutlined />, to: "/transport/trip" },
            { label: "Gate Register", icon: <LoginOutlined />, to: "/transport/gate-entry" },
            { label: "Vehicle Return", icon: <RollbackOutlined />, to: "/transport/vehicle-return" },
            { label: "Approve Expenses", icon: <DollarOutlined />, to: "/transport/expenses" },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default TransportManagerDashboard;
