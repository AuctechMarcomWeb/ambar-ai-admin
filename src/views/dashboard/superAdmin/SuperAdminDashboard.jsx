import React, { useMemo, useState } from "react";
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
  CheckSquareOutlined,
  ShoppingCartOutlined,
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
.rd-tabs-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; background: #fff; border: 1px solid #e7e9ee; border-radius: 14px; padding: 10px 14px; margin-bottom: 14px; }
.rd-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.rd-tab { border: 1px solid #e7e9ee; background: #fafbfc; color: #475569; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all .15s; }
.rd-tab:hover { border-color: #f59e0b; color: #141821; }
.rd-tab.active { background: #141821; color: #fbbf24; border-color: #141821; }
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
.rd-comp-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 10px; }
.rd-comp-box { border: 1px solid #eef0f4; border-radius: 10px; padding: 10px 12px; background: #fafbfc; }
.rd-comp-box-title { font-size: 11.5px; font-weight: 700; color: #667085; margin-bottom: 6px; }
.rd-comp-row { display: flex; justify-content: space-between; font-size: 12px; padding: 2px 0; }
.rd-span-12 { grid-column: span 12; } .rd-span-8 { grid-column: span 8; } .rd-span-7 { grid-column: span 7; }
.rd-span-6 { grid-column: span 6; } .rd-span-5 { grid-column: span 5; } .rd-span-4 { grid-column: span 4; }
@media (max-width: 1100px) { .rd-span-8, .rd-span-7, .rd-span-6, .rd-span-5, .rd-span-4 { grid-column: span 12; } .rd-comp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .rd-comp-grid { grid-template-columns: 1fr; } }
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
  red: /(delay|overdue|expired|critical|failed|rejected|escalated|missing|high|emergency|breakdown|late)/i,
  green:
    /(delivered|completed|verified|approved|resolved|active|closed|on track|available|exited|released|accepted|valid|low|operational)/i,
  amber:
    /(pending|transit|progress|waiting|expiring|submitted|scheduled|inside|open|assigned|acknowledged|due|medium|loading|upload|retrying|queued|awaiting|urgent|maintenance|repair)/i,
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

// ========== DATA FROM IMAGES ==========
const COMPANIES = [
  {
    id: "amber-press",
    name: "Amber Press",
    employees: 11,
    tasks: { open: 9, onTime: 5, overdue: 4, completed: 3, inProgressOpen: 3 },
    machines: {
      total: 2,
      operational: 4,
      underMaintenance: 2,
      sentForRepair: 1,
      breakdown: 1,
    },
    orders: {
      openWork: 17,
      pendingDispatch: 1,
      onTheWay: 2,
      openRequests: 10,
      posAwaiting: 4,
      supplierLate: 2,
      delayedDeliveries: 1,
    },
  },
  {
    id: "amber-construction",
    name: "Amber Construction",
    employees: 4,
    tasks: { open: 3, onTime: 2, overdue: 1, completed: 1, inProgressOpen: 3 },
    machines: {
      total: 3,
      operational: 1,
      underMaintenance: 1,
      sentForRepair: 1,
      breakdown: 1,
    },
    orders: {
      openWork: 8,
      pendingDispatch: 0,
      onTheWay: 1,
      openRequests: 5,
      posAwaiting: 2,
      supplierLate: 1,
      delayedDeliveries: 1,
    },
  },
  {
    id: "amber-logistics",
    name: "Amber Logistics",
    employees: 4,
    tasks: { open: 3, onTime: 2, overdue: 1, completed: 1, inProgressOpen: 3 },
    machines: {
      total: 3,
      operational: 2,
      underMaintenance: 1,
      sentForRepair: 0,
      breakdown: 0,
    },
    orders: {
      openWork: 4,
      pendingDispatch: 0,
      onTheWay: 1,
      openRequests: 3,
      posAwaiting: 1,
      supplierLate: 0,
      delayedDeliveries: 0,
    },
  },
];

const MACHINES_ATTENTION = [
  {
    id: 1,
    machine: "Corrugation Machine 1",
    company: "Amber Press",
    status: "Under maintenance",
  },
  {
    id: 2,
    machine: "Excavator",
    company: "Amber Construction",
    status: "Sent for repair",
  },
  {
    id: 3,
    machine: "Tower Crane",
    company: "Amber Construction",
    status: "Breakdown",
  },
  {
    id: 4,
    machine: "Forklift",
    company: "Amber Logistics",
    status: "Under maintenance",
  },
];

const LOGIN_TREND = {
  labels: [
    "25 Nov",
    "26 Nov",
    "27 Nov",
    "28 Nov",
    "29 Nov",
    "30 Nov",
    "01 Dec",
  ],
  datasets: [
    {
      label: "Web",
      data: [6, 7, 7, 8, 5, 3, 7],
      borderColor: CHART_COLORS.amber,
      backgroundColor: "rgba(245,158,11,.15)",
      fill: true,
      tension: 0.4,
    },
    {
      label: "Mobile App",
      data: [4, 5, 6, 5, 4, 2, 6],
      borderColor: CHART_COLORS.blue,
      backgroundColor: "rgba(59,130,246,.10)",
      fill: true,
      tension: 0.4,
    },
  ],
};

const SuperAdminDashboard = () => {
  const [selectedCompany, setSelectedCompany] = useState("all");

  const activeCompanies = useMemo(() => {
    if (selectedCompany === "all") return COMPANIES;
    return COMPANIES.filter((c) => c.id === selectedCompany);
  }, [selectedCompany]);

  const summary = useMemo(() => {
    if (selectedCompany === "all") {
      return {
        employees: 19,
        tasksOpen: 9,
        tasksOnTime: 5,
        tasksOverdue: 4,
        tasksCompleted: 3,
        machinesTotal: 8,
        machinesOperational: 4,
        machinesMaintenance: 2,
        machinesRepair: 1,
        machinesBreakdown: 1,
        openWork: 17,
        pendingDispatch: 1,
        onTheWay: 2,
        openRequests: 10,
        posAwaiting: 4,
        supplierLate: 2,
        delayedDeliveries: 1,
      };
    }

    const c = activeCompanies[0];
    const down =
      c.machines.underMaintenance +
      c.machines.sentForRepair +
      c.machines.breakdown;
    return {
      employees: c.employees,
      tasksOpen: c.tasks.inProgressOpen,
      tasksOnTime: c.tasks.onTime,
      tasksOverdue: c.tasks.overdue,
      tasksCompleted: c.tasks.completed,
      machinesTotal: c.machines.total,
      machinesOperational: c.machines.operational,
      machinesMaintenance: c.machines.underMaintenance,
      machinesRepair: c.machines.sentForRepair,
      machinesBreakdown: c.machines.breakdown,
      openWork: c.orders.openWork,
      pendingDispatch: c.orders.pendingDispatch,
      onTheWay: c.orders.onTheWay,
      openRequests: c.orders.openRequests,
      posAwaiting: c.orders.posAwaiting,
      supplierLate: c.orders.supplierLate,
      delayedDeliveries: c.orders.delayedDeliveries,
      _down: down,
    };
  }, [selectedCompany, activeCompanies]);

  const machinesNeedAttentionCount =
    summary.machinesMaintenance +
    summary.machinesRepair +
    summary.machinesBreakdown;
  const lateOrdersCount = summary.supplierLate + summary.delayedDeliveries;

  const filteredMachines = useMemo(() => {
    if (selectedCompany === "all") return MACHINES_ATTENTION;
    const label = activeCompanies[0]?.name;
    return MACHINES_ATTENTION.filter((m) => m.company === label);
  }, [selectedCompany, activeCompanies]);

  const needsAttentionRows = [
    {
      id: 1,
      item: "Overdue tasks",
      area: "Tasks",
      count: summary.tasksOverdue,
    },
    {
      id: 2,
      item: "Machines down / in maintenance",
      area: "Machines",
      count: machinesNeedAttentionCount,
    },
    {
      id: 3,
      item: "Supplier late (past promised date)",
      area: "Purchase",
      count: summary.supplierLate,
    },
    {
      id: 4,
      item: "Delayed deliveries",
      area: "Deliveries",
      count: summary.delayedDeliveries,
    },
    {
      id: 5,
      item: "Open purchase / repair requests",
      area: "Purchase",
      count: summary.openRequests,
    },
    {
      id: 6,
      item: "Orders pending dispatch",
      area: "Dispatch",
      count: summary.pendingDispatch,
    },
  ];

  const comparisonChart = useMemo(() => {
    const metrics = [
      "Employees",
      "Tasks open",
      "Tasks overdue",
      "Machines",
      "Machines down",
      "Open orders",
      "Late orders",
    ];
    const palette = [
      CHART_COLORS.purple,
      CHART_COLORS.blue,
      CHART_COLORS.amber,
    ];
    return {
      labels: metrics,
      datasets: activeCompanies.map((c, idx) => {
        const down =
          c.machines.underMaintenance +
          c.machines.sentForRepair +
          c.machines.breakdown;
        const late = c.orders.supplierLate + c.orders.delayedDeliveries;
        return {
          label: c.name,
          data: [
            c.employees,
            c.tasks.inProgressOpen,
            c.tasks.overdue,
            c.machines.total,
            down,
            c.orders.openWork,
            late,
          ],
          backgroundColor: palette[idx % palette.length],
          borderRadius: 5,
        };
      }),
    };
  }, [activeCompanies]);

  const taskStatusChart = useMemo(
    () => ({
      labels: ["On time", "Overdue", "Completed"],
      datasets: [
        {
          data: [
            summary.tasksOnTime,
            summary.tasksOverdue,
            summary.tasksCompleted,
          ],
          backgroundColor: [
            CHART_COLORS.blue,
            CHART_COLORS.red,
            CHART_COLORS.green,
          ],
          borderWidth: 0,
        },
      ],
    }),
    [summary],
  );

  const machineBars = [
    {
      label: "Operational",
      value: summary.machinesOperational,
      max: Math.max(summary.machinesTotal, 4),
      tone: "green",
    },
    {
      label: "Under maintenance",
      value: summary.machinesMaintenance,
      max: Math.max(summary.machinesTotal, 4),
      tone: "amber",
    },
    {
      label: "Sent for repair",
      value: summary.machinesRepair,
      max: Math.max(summary.machinesTotal, 4),
      tone: "blue",
    },
    {
      label: "Breakdown",
      value: summary.machinesBreakdown,
      max: Math.max(summary.machinesTotal, 4),
      tone: "red",
    },
  ];

  return (
    <DashShell>
      <Hero
        title="System"
        highlight="Administration"
        subtitle="Company Overview · Users, tasks, machines & orders"
        roleLabel="Super Admin"
        icon={<SafetyOutlined />}
      />

      {/* Company Tabs */}
      <div className="rd-tabs-bar">
        <div className="rd-tabs">
          <button
            type="button"
            className={`rd-tab ${selectedCompany === "all" ? "active" : ""}`}
            onClick={() => setSelectedCompany("all")}
          >
            All
          </button>
          {COMPANIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`rd-tab ${selectedCompany === c.id ? "active" : ""}`}
              onClick={() => setSelectedCompany(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
        <span style={{ color: "#667085", fontSize: 12 }}>
          Showing:{" "}
          <strong>
            {selectedCompany === "all"
              ? "All Companies (3)"
              : activeCompanies[0]?.name}
          </strong>
        </span>
      </div>

      {/* KPIs */}
      <KpiGrid
        kpis={[
          {
            label: "Employees",
            value: summary.employees,
            hint:
              selectedCompany === "all"
                ? "Active people across 3 companies"
                : "Active people",
            icon: <TeamOutlined />,
            tone: "blue",
            to: "/user-list",
          },
          {
            label: "Tasks",
            value: summary.tasksOpen,
            hint: `${summary.tasksOverdue} overdue · ${summary.tasksCompleted} completed`,
            icon: <CheckSquareOutlined />,
            tone: "purple",
            to: "/tasks",
          },
          {
            label: "Machines",
            value: summary.machinesTotal,
            hint: `50% running · ${machinesNeedAttentionCount} need attention`,
            icon: <ToolOutlined />,
            tone: "green",
            to: "/machines",
          },
          {
            label: "Orders & Purchase",
            value: summary.openWork,
            hint: `${lateOrdersCount} late · ${summary.pendingDispatch} pending dispatch`,
            icon: <ShoppingCartOutlined />,
            tone: "amber",
            to: "/orders",
          },
          {
            label: "Open Requests",
            value: summary.openRequests,
            hint: `${summary.posAwaiting} POs awaiting delivery`,
            icon: <DatabaseOutlined />,
            tone: "slate",
            to: "/purchase",
          },
          {
            label: "Needs Attention",
            value:
              summary.tasksOverdue +
              machinesNeedAttentionCount +
              lateOrdersCount,
            hint: "Overdue, breakdowns & late items",
            icon: <WarningOutlined />,
            tone: "red",
            to: "/alerts",
          },
        ]}
      />

      <div className="rd-grid">
        {/* Needs your attention */}
        <Panel
          title="Needs Your Attention"
          to="/alerts"
          span={6}
          note="Click any item to view matching records."
        >
          <MiniTable
            rows={needsAttentionRows}
            columns={[
              { title: "Item", dataIndex: "item" },
              { title: "Module", dataIndex: "area" },
              {
                title: "Count",
                dataIndex: "count",
                align: "right",
                render: (v) => (
                  <Pill value={String(v)} tone={v > 0 ? "red" : "green"} />
                ),
              },
            ]}
          />
        </Panel>

        {/* Machines needing attention */}
        <Panel title="Machines Needing Attention" to="/machines" span={6}>
          <MiniTable
            rows={filteredMachines}
            columns={[
              { title: "Machine", dataIndex: "machine" },
              { title: "Company", dataIndex: "company" },
              {
                title: "Status",
                dataIndex: "status",
                render: (v) => <Pill value={v} />,
              },
            ]}
          />
        </Panel>

        {/* Company Comparison Bar */}
        <Panel title="Company Comparison" span={8}>
          <ChartBox>
            <Bar data={comparisonChart} options={axisOptions(false)} />
          </ChartBox>
        </Panel>

        {/* Task Status Doughnut */}
        <Panel title="Task Status" to="/tasks" linkText="Tasks" span={4}>
          <ChartBox>
            <Doughnut data={taskStatusChart} options={doughnutOptions} />
          </ChartBox>
        </Panel>

        {/* Machine Health Bars */}
        <Panel title="Machine Status Breakdown" to="/machines" span={5}>
          <BarList items={machineBars} />
        </Panel>

        {/* Recent Logins / Activity */}
        <Panel title="Recent Activity (Last 7 Days)" to="/user-access" span={7}>
          <ChartBox height={210}>
            <Line data={LOGIN_TREND} options={axisOptions()} />
          </ChartBox>
        </Panel>

        {/* Company Details Live Status */}
        <Panel title="Company Details — Live Status" span={12}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {activeCompanies.map((comp) => {
              const down =
                comp.machines.underMaintenance +
                comp.machines.sentForRepair +
                comp.machines.breakdown;
              return (
                <div
                  key={comp.id}
                  style={{ borderTop: "1px solid #eef0f4", paddingTop: 12 }}
                >
                  <div style={{ fontWeight: 700, fontSize: 14 }}>
                    {comp.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#667085" }}>
                    Live status of this company
                  </div>

                  <div className="rd-comp-grid">
                    <div className="rd-comp-box">
                      <div className="rd-comp-box-title">Employees</div>
                      <div className="rd-comp-row">
                        <span>Active employees</span>
                        <strong>{comp.employees}</strong>
                      </div>
                    </div>

                    <div className="rd-comp-box">
                      <div className="rd-comp-box-title">
                        Tasks (who is doing what)
                      </div>
                      <div className="rd-comp-row">
                        <span>In progress / open</span>
                        <strong>{comp.tasks.inProgressOpen}</strong>
                      </div>
                      <div className="rd-comp-row">
                        <span>Overdue</span>
                        <strong style={{ color: "#dc2626" }}>
                          {comp.tasks.overdue}
                        </strong>
                      </div>
                      <div className="rd-comp-row">
                        <span>Completed</span>
                        <strong>{comp.tasks.completed}</strong>
                      </div>
                    </div>

                    <div className="rd-comp-box">
                      <div className="rd-comp-box-title">Machines</div>
                      <div className="rd-comp-row">
                        <span>Total machines</span>
                        <strong>{comp.machines.total}</strong>
                      </div>
                      <div className="rd-comp-row">
                        <span>Operational</span>
                        <strong>{comp.machines.operational}</strong>
                      </div>
                      <div className="rd-comp-row">
                        <span>Breakdown / maintenance / workshop</span>
                        <strong style={{ color: "#dc2626" }}>{down}</strong>
                      </div>
                    </div>

                    <div className="rd-comp-box">
                      <div className="rd-comp-box-title">
                        Purchase &amp; Orders
                      </div>
                      <div className="rd-comp-row">
                        <span>Orders pending dispatch</span>
                        <strong>{comp.orders.pendingDispatch}</strong>
                      </div>
                      <div className="rd-comp-row">
                        <span>Open purchase / repair requests</span>
                        <strong>{comp.orders.openRequests}</strong>
                      </div>
                      <div className="rd-comp-row">
                        <span>POs awaiting delivery</span>
                        <strong>{comp.orders.posAwaiting}</strong>
                      </div>
                      <div className="rd-comp-row">
                        <span>Supplier late (past promised date)</span>
                        <strong style={{ color: "#dc2626" }}>
                          {comp.orders.supplierLate}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        {/* Quick Actions */}
        <Panel title="Quick Actions" span={12}>
          <QuickActions
            actions={[
              {
                label: "New Task",
                icon: <UserAddOutlined />,
                to: "/tasks/new",
              },
              {
                label: "New Order / Dispatch",
                icon: <MenuUnfoldOutlined />,
                to: "/orders/new",
              },
              {
                label: "Breakdown / Purchase Req",
                icon: <SettingOutlined />,
                to: "/requests/new",
              },
              {
                label: "Alerts",
                icon: <NotificationOutlined />,
                to: "/alerts",
              },
              {
                label: "User Access",
                icon: <UserSwitchOutlined />,
                to: "/user-access",
              },
              {
                label: "Workflow Chains",
                icon: <BranchesOutlined />,
                to: "/masters/workflow",
              },
            ]}
          />
        </Panel>
      </div>
    </DashShell>
  );
};

export default SuperAdminDashboard;
