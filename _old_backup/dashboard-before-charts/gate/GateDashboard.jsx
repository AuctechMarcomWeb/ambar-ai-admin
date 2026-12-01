import React from "react";
import {
  LoginOutlined,
  LogoutOutlined,
  CarOutlined,
  FieldTimeOutlined,
  WarningOutlined,
  ExceptionOutlined,
  PlusOutlined,
  SecurityScanOutlined,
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

// ========== DUMMY DATA ==========
const INSIDE = [
  { id: "GE-0002", vehicle: "HR26 CD 5678", driver: "Mohan Lal", purpose: "Dispatch", gateIn: "09:05", inside: "3h 25m", status: "Long Waiting" },
  { id: "GE-0004", vehicle: "MH12 GH 3456", driver: "Pappu Singh", purpose: "Material Pickup", gateIn: "11:40", inside: "0h 50m", status: "Inside" },
];

const TODAY = [
  { id: "GE-0001", time: "08:25", type: "In", vehicle: "UP16 AB 1234", party: "JK Paper Ltd" },
  { id: "GE-0002", time: "09:05", type: "In", vehicle: "HR26 CD 5678", party: "Reliance Retail Ltd" },
  { id: "GE-0001-OUT", time: "11:40", type: "Out", vehicle: "UP16 AB 1234", party: "JK Paper Ltd" },
  { id: "GE-0004", time: "11:40", type: "In", vehicle: "MH12 GH 3456", party: "Big Bazaar" },
];

const GateDashboard = () => (
  <DashShell>
    <Hero title="Gate" highlight="Register" subtitle="Main Gate · Unit 1" roleLabel="Gate & Security Staff" icon={<SecurityScanOutlined />} />

    <KpiGrid
      kpis={[
        { label: "Inside Premises Now", value: INSIDE.length, hint: "Gate-in, not exited", icon: <CarOutlined />, tone: "blue", to: "/transport/gate-entry" },
        { label: "Entries Today", value: 3, hint: "Incoming + outgoing", icon: <LoginOutlined />, tone: "green", to: "/transport/gate-entry" },
        { label: "Exits Today", value: 1, hint: "Gate-out recorded", icon: <LogoutOutlined />, tone: "slate", to: "/transport/gate-entry" },
        { label: "Avg Time Inside", value: "2h 10m", hint: "Today", icon: <FieldTimeOutlined />, tone: "purple" },
        { label: "Long Waiting (> 2 hrs)", value: 1, hint: "Inform transport manager", icon: <WarningOutlined />, tone: "red", to: "/transport/gate-entry" },
        { label: "Exceptions", value: 1, hint: "Authorised with reason", icon: <ExceptionOutlined />, tone: "amber", to: "/transport/gate-entry" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="Vehicles Inside Premises" to="/transport/gate-entry" span={7} note="Duplicate active entry for the same vehicle is not allowed without an authorised exception.">
        <MiniTable
          rows={INSIDE}
          columns={[
            { title: "Entry", dataIndex: "id" },
            { title: "Vehicle", dataIndex: "vehicle" },
            { title: "Driver", dataIndex: "driver" },
            { title: "Purpose", dataIndex: "purpose" },
            { title: "Gate-In", dataIndex: "gateIn" },
            { title: "Time Inside", dataIndex: "inside" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} tone={v === "Long Waiting" ? "red" : "amber"} /> },
          ]}
        />
      </Panel>

      <Panel title="Today's Movement Log" to="/transport/gate-entry" span={5}>
        <MiniTable
          rows={TODAY}
          columns={[
            { title: "Time", dataIndex: "time" },
            { title: "In / Out", dataIndex: "type", render: (v) => <Pill value={v} tone={v === "In" ? "green" : "slate"} /> },
            { title: "Vehicle", dataIndex: "vehicle" },
            { title: "Party", dataIndex: "party" },
          ]}
        />
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "New Gate Entry", icon: <PlusOutlined />, to: "/transport/gate-entry" },
            { label: "Record Gate Exit", icon: <LogoutOutlined />, to: "/transport/gate-entry" },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default GateDashboard;
