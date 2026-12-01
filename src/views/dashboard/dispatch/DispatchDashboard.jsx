import React from "react";
import dayjs from "dayjs";
import { Table, Tooltip } from "antd";
import {
  RightOutlined,
  SendOutlined,
  CheckCircleOutlined,
  FileExclamationOutlined,
  FileDoneOutlined,
  AuditOutlined,
  PlusOutlined,
  ContainerOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip as ChartTooltip,
} from "chart.js";

ChartJS.register(BarElement, ArcElement, CategoryScale, LinearScale, Legend, ChartTooltip);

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

// ========== DUMMY DATA ==========
const QUEUE = [
  { id: "DSP-0001", order: "SO-2026-1101", customer: "Reliance Retail Ltd", vehicle: "HR26 CD 5678", planned: "2026-12-01 12:00", status: "Pending" },
  { id: "DSP-0003", order: "SO-2026-1104", customer: "ITC Ltd", vehicle: "DL01 EF 9012", planned: "2026-12-02 06:00", status: "Released" },
  { id: "DSP-0005", order: "SO-2026-1107", customer: "Big Bazaar", vehicle: "—", planned: "2026-12-02 10:00", status: "Pending" },
];

const ok = "✔";
const miss = "✖";
const DOCS = [
  { id: "DSP-0001", invoice: ok, challan: ok, eway: ok, verified: ok, release: miss },
  { id: "DSP-0005", invoice: miss, challan: miss, eway: miss, verified: miss, release: miss },
];

const POD = [
  { id: "POD-0002", trip: "TRIP-0002", customer: "ITC Ltd", status: "Pending" },
  { id: "POD-0003", trip: "TRIP-0004", customer: "Reliance Retail Ltd", status: "Uploaded" },
  { id: "POD-0001", trip: "TRIP-0001", customer: "Hindustan Unilever", status: "Verified" },
];

const mark = (v) => <span style={{ color: v === ok ? "#16a34a" : "#dc2626", fontWeight: 700 }}>{v}</span>;


// ========== CHART DATA ==========
const DISPATCH_TREND = {
  labels: ["25 Nov", "26 Nov", "27 Nov", "28 Nov", "29 Nov", "30 Nov", "01 Dec"],
  datasets: [
    { label: "Planned", data: [6, 8, 7, 9, 8, 5, 7], backgroundColor: "rgba(148,163,184,.6)", borderRadius: 6 },
    { label: "Released", data: [6, 7, 7, 8, 8, 5, 5], backgroundColor: CHART_COLORS.green, borderRadius: 6 },
  ],
};

const POD_STATUS = {
  labels: ["Verified", "Uploaded", "Pending", "Rejected"],
  datasets: [{ data: [18, 3, 2, 1], backgroundColor: [CHART_COLORS.green, CHART_COLORS.blue, CHART_COLORS.amber, CHART_COLORS.red], borderWidth: 0 }],
};

const DispatchDashboard = () => (
  <DashShell>
    <Hero title="Dispatch" highlight="Desk" subtitle="Orders, documents & release" roleLabel="Dispatch Personnel" icon={<SendOutlined />} />

    <KpiGrid
      kpis={[
        { label: "Pending Dispatch", value: 2, hint: "Not yet released", icon: <SendOutlined />, tone: "amber", to: "/transport/dispatch" },
        { label: "Released Today", value: 1, hint: "Authorised release", icon: <CheckCircleOutlined />, tone: "green", to: "/transport/dispatch" },
        { label: "Documents Missing", value: 1, hint: "Invoice / challan / e-way", icon: <FileExclamationOutlined />, tone: "red", to: "/transport/dispatch" },
        { label: "Awaiting Release Approval", value: 1, hint: "Verified, not released", icon: <AuditOutlined />, tone: "purple", to: "/transport/dispatch" },
        { label: "POD Pending", value: 1, hint: "Trip in transit", icon: <FileDoneOutlined />, tone: "amber", to: "/transport/pod" },
        { label: "POD to Verify", value: 1, hint: "Uploaded", icon: <FileDoneOutlined />, tone: "blue", to: "/transport/pod" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="Dispatch Queue" to="/transport/dispatch" span={7}>
        <MiniTable
          rows={QUEUE}
          columns={[
            { title: "Dispatch", dataIndex: "id" },
            { title: "Order", dataIndex: "order" },
            { title: "Customer", dataIndex: "customer" },
            { title: "Vehicle", dataIndex: "vehicle" },
            { title: "Planned", dataIndex: "planned" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Document Checklist" to="/transport/dispatch" span={5} note="E-way bill is uploaded & tracked, not generated.">
        <MiniTable
          rows={DOCS}
          columns={[
            { title: "Dispatch", dataIndex: "id" },
            { title: "Invoice", dataIndex: "invoice", align: "center", render: mark },
            { title: "Challan", dataIndex: "challan", align: "center", render: mark },
            { title: "E-Way", dataIndex: "eway", align: "center", render: mark },
            { title: "Verified", dataIndex: "verified", align: "center", render: mark },
            { title: "Released", dataIndex: "release", align: "center", render: mark },
          ]}
        />
      </Panel>

      <Panel title="Proof of Delivery Tracker" to="/transport/pod" span={12}>
        <MiniTable
          rows={POD}
          columns={[
            { title: "POD", dataIndex: "id" },
            { title: "Trip", dataIndex: "trip" },
            { title: "Customer", dataIndex: "customer" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Dispatches - Planned vs Released" to="/transport/dispatch" span={8}>
        <ChartBox>
          <Bar data={DISPATCH_TREND} options={axisOptions()} />
        </ChartBox>
      </Panel>

      <Panel title="POD Status (This Month)" to="/transport/pod" span={4}>
        <ChartBox>
          <Doughnut data={POD_STATUS} options={doughnutOptions} />
        </ChartBox>
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "New Dispatch", icon: <PlusOutlined />, to: "/transport/dispatch" },
            { label: "Loading Status", icon: <ContainerOutlined />, to: "/transport/loading-unloading" },
            { label: "Upload POD", icon: <FileDoneOutlined />, to: "/transport/pod" },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default DispatchDashboard;
