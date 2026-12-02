import React from "react";
import dayjs from "dayjs";
import { Table, Tooltip } from "antd";
import {
  RightOutlined,
  CheckSquareOutlined,
  ClockCircleOutlined,
  AuditOutlined,
  ToolOutlined,
  FieldTimeOutlined,
  RiseOutlined,
  ApartmentOutlined,
  PlusOutlined,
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

ChartJS.register(
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Filler,
  CategoryScale,
  LinearScale,
  Legend,
  ChartTooltip,
);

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
  green:
    /(delivered|completed|verified|approved|resolved|active|closed|on track|available|exited|released|accepted|valid|low)/i,
  amber:
    /(pending|transit|progress|waiting|expiring|submitted|scheduled|inside|open|assigned|acknowledged|due|medium|loading|upload|retrying|queued|awaiting|urgent)/i,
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
          Amber Packages India Pvt. Ltd. ·{" "}
          {dayjs().format("dddd, DD MMMM YYYY")}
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
                <div
                  className="rd-kpi-icon"
                  style={{ background: t.bg, color: t.fg }}
                >
                  {k.icon}
                </div>
                {k.to && (
                  <RightOutlined style={{ color: "#c0c5d0", fontSize: 11 }} />
                )}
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

const Panel = ({
  title,
  to,
  linkText = "View all",
  span = 6,
  children,
  note,
}) => {
  const navigate = useNavigate();
  return (
    <section className={`rd-panel rd-span-${span}`}>
      <div className="rd-panel-head">
        <span className="rd-panel-title">{title}</span>
        {to && (
          <button
            type="button"
            className="rd-link"
            onClick={() => navigate(to)}
          >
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
      const pct = item.max
        ? Math.min(100, Math.round((item.value / item.max) * 100))
        : 0;
      return (
        <div key={item.label}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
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
        <button
          key={a.label}
          type="button"
          className="rd-action"
          onClick={() => navigate(a.to)}
        >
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
    legend: {
      position: "bottom",
      labels: { usePointStyle: true, boxWidth: 8, padding: 14 },
    },
    tooltip: { backgroundColor: "#141821", padding: 10, cornerRadius: 8 },
  },
};

const axisOptions = (stacked = false) => ({
  ...baseOptions,
  scales: {
    x: { stacked, grid: { display: false }, ticks: { color: "#667085" } },
    y: {
      stacked,
      beginAtZero: true,
      grid: { color: "#f1f2f5" },
      ticks: { color: "#667085", precision: 0 },
    },
  },
});

const doughnutOptions = { ...baseOptions, cutout: "68%" };

const ChartBox = ({ children, height = 250 }) => (
  <div className="rd-chart" style={{ height }}>
    {children}
  </div>
);

// ========== DUMMY DATA (Department: Production & Maintenance) ==========
const TEAM_TASKS = [
  {
    id: "TSK-0003",
    title: "Repair corrugation roller",
    owner: "Karan Mehta",
    deadline: "2026-11-25",
    status: "Closed",
  },
  {
    id: "TSK-0006",
    title: "Machine PM checklist - Unit 1",
    owner: "Pooja Mishra",
    deadline: "2026-12-02",
    status: "In Progress",
  },
  {
    id: "TSK-0007",
    title: "Ink stock reconciliation",
    owner: "Pooja Mishra",
    deadline: "2026-11-29",
    status: "Overdue",
  },
  {
    id: "TSK-0008",
    title: "Boiler inspection documents",
    owner: "Karan Mehta",
    deadline: "2026-12-10",
    status: "Pending",
  },
];

const APPROVALS = [
  {
    id: "PRQ-0002",
    type: "Technical Verification",
    detail: "Printing ink Cyan 20 LTR",
    by: "Pooja Mishra",
    status: "Pending",
  },
  {
    id: "TSK-0004",
    type: "Task Verification",
    detail: "Collect missing POD",
    by: "Amit Kumar",
    status: "Submitted",
  },
  {
    id: "DER-0004",
    type: "Deadline Extension",
    detail: "TSK-0007 → 05 Dec",
    by: "Pooja Mishra",
    status: "Pending",
  },
];

const MAINTENANCE = [
  {
    id: "PRQ-0003",
    item: "DG annual service",
    asset: "DG-01",
    urgency: "Emergency",
    stage: "Emergency Approved",
  },
  {
    id: "PRQ-0002",
    item: "Printing ink Cyan 20 LTR",
    asset: "PRN-02",
    urgency: "Normal",
    stage: "Stock Checked",
  },
  {
    id: "PRQ-0001",
    item: "Roller re-grinding",
    asset: "CRG-01",
    urgency: "Urgent",
    stage: "Approved",
  },
];

const TEAM = [
  {
    label: "Pooja Mishra",
    value: 82,
    max: 100,
    tone: "green",
    suffix: "% on time",
  },
  {
    label: "Karan Mehta",
    value: 48,
    max: 100,
    tone: "red",
    suffix: "% on time",
  },
  {
    label: "Vikas Gupta",
    value: 95,
    max: 100,
    tone: "green",
    suffix: "% on time",
  },
];

// ========== CHART DATA ==========
const TEAM_STATUS = {
  labels: ["Pooja Mishra", "Karan Mehta", "Vikas Gupta"],
  datasets: [
    {
      label: "Completed",
      data: [9, 6, 17],
      backgroundColor: CHART_COLORS.green,
      borderRadius: 6,
    },
    {
      label: "In Progress",
      data: [2, 1, 1],
      backgroundColor: CHART_COLORS.blue,
      borderRadius: 6,
    },
    {
      label: "Overdue",
      data: [1, 3, 0],
      backgroundColor: CHART_COLORS.red,
      borderRadius: 6,
    },
  ],
};

const REQUEST_STAGE = {
  labels: ["Raised", "Stock Checked", "Verification", "Approved", "Emergency"],
  datasets: [
    {
      data: [1, 1, 1, 2, 1],
      backgroundColor: [
        CHART_COLORS.slate,
        CHART_COLORS.blue,
        CHART_COLORS.amber,
        CHART_COLORS.green,
        CHART_COLORS.red,
      ],
      borderWidth: 0,
    },
  ],
};

const ON_TIME_TREND = {
  labels: ["Wk 44", "Wk 45", "Wk 46", "Wk 47", "Wk 48"],
  datasets: [
    {
      label: "Team on-time %",
      data: [68, 72, 70, 78, 75],
      borderColor: CHART_COLORS.amber,
      backgroundColor: "rgba(245,158,11,.15)",
      fill: true,
      tension: 0.4,
    },
  ],
};

const HodDashboard = () => (
  <DashShell>
    <Hero
      title="Department"
      highlight="Head"
      subtitle="Production & Maintenance · Unit 1"
      roleLabel="HOD / Reporting Senior"
      icon={<ApartmentOutlined />}
    />

    <KpiGrid
      kpis={[
        {
          label: "Team Open Tasks",
          value: 7,
          hint: "Pending + in progress",
          icon: <CheckSquareOutlined />,
          tone: "blue",
          to: "/work/tasks",
        },
        {
          label: "Team Overdue",
          value: 3,
          hint: "Needs follow-up",
          icon: <ClockCircleOutlined />,
          tone: "red",
          to: "/work/tasks",
        },
        {
          label: "Awaiting My Verification",
          value: APPROVALS.length,
          hint: "Tasks, requests, extensions",
          icon: <AuditOutlined />,
          tone: "amber",
          to: "/purchase/requests",
        },
        {
          label: "Open Maintenance Requests",
          value: 2,
          hint: "1 emergency",
          icon: <ToolOutlined />,
          tone: "purple",
          to: "/purchase/requests",
        },
        {
          label: "Extension Requests",
          value: 1,
          hint: "Pending decision",
          icon: <FieldTimeOutlined />,
          tone: "amber",
          to: "/work/deadline-extensions",
        },
        {
          label: "Team On-Time Rate",
          value: "75%",
          hint: "This month",
          icon: <RiseOutlined />,
          tone: "green",
          to: "/work/performance-report",
        },
      ]}
    />

    <div className="rd-grid">
      <Panel
        title="Awaiting My Verification / Approval"
        to="/purchase/requests"
        span={6}
      >
        <MiniTable
          rows={APPROVALS}
          columns={[
            { title: "Type", dataIndex: "type" },
            { title: "Detail", dataIndex: "detail" },
            { title: "By", dataIndex: "by" },
            {
              title: "Status",
              dataIndex: "status",
              render: (v) => <Pill value={v} />,
            },
          ]}
        />
      </Panel>

      <Panel title="Team Tasks" to="/work/tasks" span={6}>
        <MiniTable
          rows={TEAM_TASKS}
          columns={[
            { title: "Task", dataIndex: "title" },
            { title: "Owner", dataIndex: "owner" },
            { title: "Deadline", dataIndex: "deadline" },
            {
              title: "Status",
              dataIndex: "status",
              render: (v) => <Pill value={v} />,
            },
          ]}
        />
      </Panel>

      <Panel
        title="Maintenance & Purchase Requests"
        to="/purchase/requests"
        span={7}
      >
        <MiniTable
          rows={MAINTENANCE}
          columns={[
            { title: "Request", dataIndex: "id" },
            { title: "Item", dataIndex: "item" },
            { title: "Asset", dataIndex: "asset" },
            {
              title: "Urgency",
              dataIndex: "urgency",
              render: (v) => (
                <Pill
                  value={v}
                  tone={
                    v === "Emergency"
                      ? "red"
                      : v === "Urgent"
                        ? "amber"
                        : "slate"
                  }
                />
              ),
            },
            {
              title: "Stage",
              dataIndex: "stage",
              render: (v) => <Pill value={v} />,
            },
          ]}
        />
      </Panel>

      <Panel
        title="Team Performance"
        to="/work/performance-report"
        span={5}
        note="Subject to human review - no automatic action."
      >
        <BarList items={TEAM} />
      </Panel>

      <Panel title="Team Tasks by Status" to="/work/tasks" span={7}>
        <ChartBox>
          <Bar data={TEAM_STATUS} options={axisOptions(true)} />
        </ChartBox>
      </Panel>

      <Panel title="Requests by Stage" to="/purchase/requests" span={5}>
        <ChartBox>
          <Doughnut data={REQUEST_STAGE} options={doughnutOptions} />
        </ChartBox>
      </Panel>

      <Panel title="Team On-Time Trend" to="/work/performance-report" span={12}>
        <ChartBox height={220}>
          <Line data={ON_TIME_TREND} options={axisOptions()} />
        </ChartBox>
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "Assign Task", icon: <PlusOutlined />, to: "/work/tasks" },
            {
              label: "Verify Requests",
              icon: <AuditOutlined />,
              to: "/purchase/requests",
            },
            {
              label: "Extension Requests",
              icon: <FieldTimeOutlined />,
              to: "/work/deadline-extensions",
            },
            {
              label: "Performance Report",
              icon: <RiseOutlined />,
              to: "/work/performance-report",
            },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default HodDashboard;
