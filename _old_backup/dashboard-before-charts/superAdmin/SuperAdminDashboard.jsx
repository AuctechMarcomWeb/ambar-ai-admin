import React from "react";
import {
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
