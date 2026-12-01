import React from "react";
import dayjs from "dayjs";
import { Table, Tooltip } from "antd";
import {
  RightOutlined,
  TeamOutlined,
  UserSwitchOutlined,
  SafetyOutlined,
  DatabaseOutlined,
  NotificationOutlined,
  WarningOutlined,
  UserAddOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  BranchesOutlined,
  ToolOutlined,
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
const ACTIVITY = [
  { id: 1, time: "2026-12-01 10:05", user: "Ankit Verma", action: "Updated menu access", detail: "Rahul Sharma - Transport module" },
  { id: 2, time: "2026-12-01 09:42", user: "Rajesh Agarwal", action: "Login (OTP)", detail: "Web dashboard" },
  { id: 3, time: "2026-12-01 09:15", user: "Rajesh Agarwal", action: "Approved expense", detail: "TEX-0001 Diesel ₹9,450" },
  { id: 4, time: "2026-12-01 08:30", user: "Rahul Sharma", action: "Login (OTP)", detail: "Android app" },
  { id: 5, time: "2026-11-30 18:20", user: "Ankit Verma", action: "Deactivated user", detail: "Karan Mehta (EMP-0010)" },
];

const ROLE_COUNT = [
  { role: "Director", users: 2 },
  { role: "Super Admin / Admin", users: 1 },
  { role: "HOD", users: 1 },
  { role: "Transport Manager", users: 1 },
  { role: "Dispatch", users: 1 },
  { role: "Gate & Security", users: 1 },
  { role: "Loading & Unloading", users: 1 },
  { role: "Employee / Operator", users: 2 },
  { role: "Driver / Transporter", users: 2 },
];

const NOTIFY = [
  { label: "Delivered", value: 142, max: 150, tone: "green" },
  { label: "Retrying", value: 3, max: 150, tone: "amber" },
  { label: "Queued", value: 4, max: 150, tone: "blue" },
  { label: "Failed", value: 1, max: 150, tone: "red" },
];


// ========== CHART DATA ==========
const LOGIN_TREND = {
  labels: ["25 Nov", "26 Nov", "27 Nov", "28 Nov", "29 Nov", "30 Nov", "01 Dec"],
  datasets: [
    { label: "Web", data: [6, 7, 7, 8, 5, 3, 7], borderColor: CHART_COLORS.amber, backgroundColor: "rgba(245,158,11,.15)", fill: true, tension: 0.4 },
    { label: "Mobile App", data: [4, 5, 6, 5, 4, 2, 6], borderColor: CHART_COLORS.blue, backgroundColor: "rgba(59,130,246,.10)", fill: true, tension: 0.4 },
  ],
};

const USERS_BY_ROLE = {
  labels: ROLE_COUNT.map((r) => r.role),
  datasets: [{
    data: ROLE_COUNT.map((r) => r.users),
    backgroundColor: [CHART_COLORS.amber, CHART_COLORS.purple, CHART_COLORS.blue, CHART_COLORS.teal, CHART_COLORS.green, CHART_COLORS.red, "#f97316", CHART_COLORS.slate, "#0ea5e9"],
    borderWidth: 0,
  }],
};

const CHANNELS = {
  labels: ["In-App", "Email", "Push"],
  datasets: [
    { label: "Delivered", data: [64, 38, 40], backgroundColor: CHART_COLORS.green, borderRadius: 6 },
    { label: "Failed / Retrying", data: [0, 2, 2], backgroundColor: CHART_COLORS.red, borderRadius: 6 },
  ],
};

const SuperAdminDashboard = () => (
  <DashShell>
    <Hero title="System" highlight="Administration" subtitle="Users, access, masters & notifications" roleLabel="Super Admin" icon={<SafetyOutlined />} />

    <KpiGrid
      kpis={[
        { label: "Registered Users", value: 12, hint: "Capacity 100 - 500", icon: <TeamOutlined />, tone: "blue", to: "/user-list" },
        { label: "Active Logins", value: 11, hint: "1 deactivated", icon: <UserSwitchOutlined />, tone: "green", to: "/user-access" },
        { label: "Roles Configured", value: 10, hint: "Role-based screens", icon: <SafetyOutlined />, tone: "purple", to: "/user-menu-access" },
        { label: "Master Screens", value: 19, hint: "Admin, operational, workflow", icon: <DatabaseOutlined />, tone: "slate", to: "/masters/company" },
        { label: "Notifications Today", value: 150, hint: "In-app, email, push", icon: <NotificationOutlined />, tone: "amber", to: "/monitoring/notification-log" },
        { label: "Failed Notifications", value: 1, hint: "Retry / check logs", icon: <WarningOutlined />, tone: "red", to: "/monitoring/notification-log" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="Recent Activity (Audit)" to="/user-access" span={7} note="Activity = actions inside the application, not personal surveillance.">
        <MiniTable
          rows={ACTIVITY}
          columns={[
            { title: "Time", dataIndex: "time" },
            { title: "User", dataIndex: "user" },
            { title: "Action", dataIndex: "action" },
            { title: "Detail", dataIndex: "detail" },
          ]}
        />
      </Panel>

      <Panel title="Notification Delivery Health" to="/monitoring/notification-log" span={5}>
        <BarList items={NOTIFY} />
      </Panel>

      <Panel title="Users by Role" to="/user-list" span={5}>
        <MiniTable
          rowKey="role"
          rows={ROLE_COUNT}
          columns={[
            { title: "Role", dataIndex: "role" },
            { title: "Users", dataIndex: "users", align: "center" },
          ]}
        />
      </Panel>

      <Panel title="Configuration Checklist" span={7}>
        <MiniTable
          rowKey="item"
          rows={[
            { item: "Masters imported (templates)", status: "Completed" },
            { item: "Workflow & approval chains", status: "Completed" },
            { item: "Alert recipients & escalation rules", status: "Pending" },
            { item: "Expiry reminder schedule", status: "Completed" },
            { item: "Daily backup & restore test", status: "Pending" },
          ]}
          columns={[
            { title: "Setup Item", dataIndex: "item" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Logins - Last 7 Days" to="/user-access" span={8}>
        <ChartBox>
          <Line data={LOGIN_TREND} options={axisOptions()} />
        </ChartBox>
      </Panel>

      <Panel title="Users by Role" to="/user-list" span={4}>
        <ChartBox>
          <Doughnut data={USERS_BY_ROLE} options={{ ...doughnutOptions, plugins: { ...doughnutOptions.plugins, legend: { display: false } } }} />
        </ChartBox>
      </Panel>

      <Panel title="Notifications by Channel (Today)" to="/monitoring/notification-log" span={12}>
        <ChartBox height={230}>
          <Bar data={CHANNELS} options={axisOptions(true)} />
        </ChartBox>
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "Users", icon: <UserAddOutlined />, to: "/user-list" },
            { label: "Menu Access", icon: <MenuUnfoldOutlined />, to: "/user-menu-access" },
            { label: "Company Master", icon: <SettingOutlined />, to: "/masters/company" },
            { label: "Workflow Chains", icon: <BranchesOutlined />, to: "/masters/workflow" },
            { label: "Alert Rules", icon: <ToolOutlined />, to: "/masters/notification-rule" },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default SuperAdminDashboard;
