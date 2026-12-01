import React from "react";
import {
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
import {
  DashShell,
  Hero,
  KpiGrid,
  Panel,
  MiniTable,
  BarList,
  QuickActions,
  Pill,
  inr,
} from "../common/DashboardUI";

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
  </DashShell>
);

export default DirectorDashboard;
