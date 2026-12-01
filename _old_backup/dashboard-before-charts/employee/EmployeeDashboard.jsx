import React from "react";
import {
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
import {
  DashShell,
  Hero,
  KpiGrid,
  Panel,
  MiniTable,
  QuickActions,
  Pill,
} from "../common/DashboardUI";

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
