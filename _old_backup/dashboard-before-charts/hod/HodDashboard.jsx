import React from "react";
import {
  CheckSquareOutlined,
  ClockCircleOutlined,
  AuditOutlined,
  ToolOutlined,
  FieldTimeOutlined,
  RiseOutlined,
  ApartmentOutlined,
  PlusOutlined,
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
} from "../common/DashboardUI";

// ========== DUMMY DATA (Department: Production & Maintenance) ==========
const TEAM_TASKS = [
  { id: "TSK-0003", title: "Repair corrugation roller", owner: "Karan Mehta", deadline: "2026-11-25", status: "Closed" },
  { id: "TSK-0006", title: "Machine PM checklist - Unit 1", owner: "Pooja Mishra", deadline: "2026-12-02", status: "In Progress" },
  { id: "TSK-0007", title: "Ink stock reconciliation", owner: "Pooja Mishra", deadline: "2026-11-29", status: "Overdue" },
  { id: "TSK-0008", title: "Boiler inspection documents", owner: "Karan Mehta", deadline: "2026-12-10", status: "Pending" },
];

const APPROVALS = [
  { id: "PRQ-0002", type: "Technical Verification", detail: "Printing ink Cyan 20 LTR", by: "Pooja Mishra", status: "Pending" },
  { id: "TSK-0004", type: "Task Verification", detail: "Collect missing POD", by: "Amit Kumar", status: "Submitted" },
  { id: "DER-0004", type: "Deadline Extension", detail: "TSK-0007 → 05 Dec", by: "Pooja Mishra", status: "Pending" },
];

const MAINTENANCE = [
  { id: "PRQ-0003", item: "DG annual service", asset: "DG-01", urgency: "Emergency", stage: "Emergency Approved" },
  { id: "PRQ-0002", item: "Printing ink Cyan 20 LTR", asset: "PRN-02", urgency: "Normal", stage: "Stock Checked" },
  { id: "PRQ-0001", item: "Roller re-grinding", asset: "CRG-01", urgency: "Urgent", stage: "Approved" },
];

const TEAM = [
  { label: "Pooja Mishra", value: 82, max: 100, tone: "green", suffix: "% on time" },
  { label: "Karan Mehta", value: 48, max: 100, tone: "red", suffix: "% on time" },
  { label: "Vikas Gupta", value: 95, max: 100, tone: "green", suffix: "% on time" },
];

const HodDashboard = () => (
  <DashShell>
    <Hero title="Department" highlight="Head" subtitle="Production & Maintenance · Unit 1" roleLabel="HOD / Reporting Senior" icon={<ApartmentOutlined />} />

    <KpiGrid
      kpis={[
        { label: "Team Open Tasks", value: 7, hint: "Pending + in progress", icon: <CheckSquareOutlined />, tone: "blue", to: "/work/tasks" },
        { label: "Team Overdue", value: 3, hint: "Needs follow-up", icon: <ClockCircleOutlined />, tone: "red", to: "/work/tasks" },
        { label: "Awaiting My Verification", value: APPROVALS.length, hint: "Tasks, requests, extensions", icon: <AuditOutlined />, tone: "amber", to: "/purchase/requests" },
        { label: "Open Maintenance Requests", value: 2, hint: "1 emergency", icon: <ToolOutlined />, tone: "purple", to: "/purchase/requests" },
        { label: "Extension Requests", value: 1, hint: "Pending decision", icon: <FieldTimeOutlined />, tone: "amber", to: "/work/deadline-extensions" },
        { label: "Team On-Time Rate", value: "75%", hint: "This month", icon: <RiseOutlined />, tone: "green", to: "/work/performance-report" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="Awaiting My Verification / Approval" to="/purchase/requests" span={6}>
        <MiniTable
          rows={APPROVALS}
          columns={[
            { title: "Type", dataIndex: "type" },
            { title: "Detail", dataIndex: "detail" },
            { title: "By", dataIndex: "by" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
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
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Maintenance & Purchase Requests" to="/purchase/requests" span={7}>
        <MiniTable
          rows={MAINTENANCE}
          columns={[
            { title: "Request", dataIndex: "id" },
            { title: "Item", dataIndex: "item" },
            { title: "Asset", dataIndex: "asset" },
            { title: "Urgency", dataIndex: "urgency", render: (v) => <Pill value={v} tone={v === "Emergency" ? "red" : v === "Urgent" ? "amber" : "slate"} /> },
            { title: "Stage", dataIndex: "stage", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Team Performance" to="/work/performance-report" span={5} note="Subject to human review - no automatic action.">
        <BarList items={TEAM} />
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "Assign Task", icon: <PlusOutlined />, to: "/work/tasks" },
            { label: "Verify Requests", icon: <AuditOutlined />, to: "/purchase/requests" },
            { label: "Extension Requests", icon: <FieldTimeOutlined />, to: "/work/deadline-extensions" },
            { label: "Performance Report", icon: <RiseOutlined />, to: "/work/performance-report" },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default HodDashboard;
