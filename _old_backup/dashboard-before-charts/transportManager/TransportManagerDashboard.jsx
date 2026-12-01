import React from "react";
import {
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
import {
  DashShell,
  Hero,
  KpiGrid,
  Panel,
  MiniTable,
  QuickActions,
  Pill,
  inr,
} from "../common/DashboardUI";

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
