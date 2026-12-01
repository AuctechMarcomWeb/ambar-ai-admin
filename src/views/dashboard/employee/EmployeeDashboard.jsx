import React from "react";
import dayjs from "dayjs";
import { Table, Tooltip } from "antd";
import {
  RightOutlined,
  CheckSquareOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  UploadOutlined,
  ToolOutlined,
  BellOutlined,
  UserOutlined,
  PlusOutlined,
  FieldTimeOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  LineElement,
  PointElement,
  Filler,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip as ChartTooltip,
} from "chart.js";

ChartJS.register(ArcElement, LineElement, PointElement, Filler, CategoryScale, LinearScale, Legend, ChartTooltip);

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

// ========== DUMMY DATA (logged in: Pooja Mishra) ==========
const MY_TASKS = [
  { id: "TSK-0007", title: "Ink stock reconciliation", priority: "High", deadline: "2026-11-29", status: "Overdue" },
  { id: "TSK-0006", title: "Machine PM checklist - Unit 1", priority: "Medium", deadline: "2026-12-02", status: "In Progress" },
  { id: "TSK-0009", title: "Upload printing QC report", priority: "Low", deadline: "2026-12-01", status: "Pending" },
];

const MY_REQUESTS = [
  { id: "PRQ-0002", item: "Printing ink Cyan 20 LTR", required: "2026-12-10", stage: "Stock Checked" },
  { id: "PRQ-0006", item: "Safety gloves (20 pairs)", required: "2026-12-05", stage: "Approved" },
];

const MY_ALERTS = [
  { id: "N-1", time: "2026-12-01 09:00", text: "TSK-0007 is overdue - please update progress", status: "Open" },
  { id: "N-2", time: "2026-11-30 17:00", text: "Deadline extension DER-0004 pending with Neha Singh", status: "Pending" },
];


// ========== CHART DATA ==========
const MY_STATUS = {
  labels: ["Completed", "In Progress", "Pending", "Overdue"],
  datasets: [{ data: [9, 1, 1, 1], backgroundColor: [CHART_COLORS.green, CHART_COLORS.blue, CHART_COLORS.amber, CHART_COLORS.red], borderWidth: 0 }],
};

const MY_TREND = {
  labels: ["Wk 43", "Wk 44", "Wk 45", "Wk 46", "Wk 47", "Wk 48"],
  datasets: [
    { label: "Assigned", data: [3, 2, 4, 3, 2, 3], borderColor: CHART_COLORS.slate, backgroundColor: "rgba(148,163,184,.12)", fill: true, tension: 0.4 },
    { label: "Completed on time", data: [3, 2, 3, 3, 1, 2], borderColor: CHART_COLORS.green, backgroundColor: "rgba(34,197,94,.12)", fill: true, tension: 0.4 },
  ],
};

const EmployeeDashboard = () => (
  <DashShell>
    <Hero title="My" highlight="Work" subtitle="Pooja Mishra · Production" roleLabel="Employee / Operator" icon={<UserOutlined />} />

    <KpiGrid
      kpis={[
        { label: "My Open Tasks", value: 3, hint: "Pending + in progress", icon: <CheckSquareOutlined />, tone: "blue", to: "/work/tasks" },
        { label: "Due Today", value: 1, hint: "TSK-0009", icon: <CalendarOutlined />, tone: "amber", to: "/work/tasks" },
        { label: "Overdue", value: 1, hint: "Update or request extension", icon: <ClockCircleOutlined />, tone: "red", to: "/work/tasks" },
        { label: "Submitted for Verification", value: 0, hint: "Waiting for senior", icon: <UploadOutlined />, tone: "purple", to: "/work/tasks" },
        { label: "My Requests", value: MY_REQUESTS.length, hint: "Maintenance / material", icon: <ToolOutlined />, tone: "slate", to: "/purchase/requests" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="My Tasks" to="/work/tasks" span={7}>
        <MiniTable
          rows={MY_TASKS}
          columns={[
            { title: "Task", dataIndex: "id" },
            { title: "Title", dataIndex: "title" },
            { title: "Priority", dataIndex: "priority", render: (v) => <Pill value={v} /> },
            { title: "Deadline", dataIndex: "deadline" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="My Notifications" to="/monitoring/alerts" span={5}>
        <MiniTable
          rows={MY_ALERTS}
          columns={[
            { title: "Time", dataIndex: "time" },
            { title: "Message", dataIndex: "text" },
          ]}
        />
      </Panel>

      <Panel title="My Maintenance / Material Requests" to="/purchase/requests" span={12}>
        <MiniTable
          rows={MY_REQUESTS}
          columns={[
            { title: "Request", dataIndex: "id" },
            { title: "Item", dataIndex: "item" },
            { title: "Required By", dataIndex: "required" },
            { title: "Stage", dataIndex: "stage", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="My Tasks by Status" to="/work/tasks" span={4}>
        <ChartBox>
          <Doughnut data={MY_STATUS} options={doughnutOptions} />
        </ChartBox>
      </Panel>

      <Panel title="My Weekly Progress" to="/work/tasks" span={8}>
        <ChartBox>
          <Line data={MY_TREND} options={axisOptions()} />
        </ChartBox>
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "Update Task Progress", icon: <CheckSquareOutlined />, to: "/work/tasks" },
            { label: "Request Extension", icon: <FieldTimeOutlined />, to: "/work/deadline-extensions" },
            { label: "Raise Request", icon: <PlusOutlined />, to: "/purchase/requests" },
            { label: "My Alerts", icon: <BellOutlined />, to: "/monitoring/alerts" },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default EmployeeDashboard;
