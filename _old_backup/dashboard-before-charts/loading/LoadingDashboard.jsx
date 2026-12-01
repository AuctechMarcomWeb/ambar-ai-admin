import React from "react";
import {
  ContainerOutlined,
  ScheduleOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  AuditOutlined,
  CameraOutlined,
} from "@ant-design/icons";
import {
  DashShell,
  Hero,
  KpiGrid,
  Panel,
  MiniTable,
  QuickActions,
  Pill,
  TONES,
} from "../common/DashboardUI";

// ========== DUMMY DATA ==========
const BAYS = [
  { bay: "Bay 1", vehicle: "MH12 GH 3456", activity: "Loading", status: "Scheduled" },
  { bay: "Bay 2", vehicle: "HR26 CD 5678", activity: "Loading", status: "Delayed" },
  { bay: "Bay 3", vehicle: "—", activity: "—", status: "Free" },
  { bay: "Dock A", vehicle: "UP16 AB 1234", activity: "Unloading", status: "Verified" },
  { bay: "Dock B", vehicle: "—", activity: "—", status: "Free" },
];

const QUEUE = [
  { id: "LU-0003", vehicle: "MH12 GH 3456", bay: "Bay 1", scheduled: "13:00", started: "—", waiting: "—", status: "Scheduled" },
  { id: "LU-0002", vehicle: "HR26 CD 5678", bay: "Bay 2", scheduled: "09:15", started: "10:05", waiting: "0h 50m", status: "Delayed" },
  { id: "LU-0001", vehicle: "UP16 AB 1234", bay: "Dock A", scheduled: "08:30", started: "08:50", waiting: "0h 20m", status: "Verified" },
];

const BayCard = ({ b }) => {
  const tone = b.status === "Free" ? "slate" : b.status === "Delayed" ? "red" : b.status === "Verified" ? "green" : "amber";
  const t = TONES[tone];
  return (
    <div style={{ border: `1px solid ${t.fg}33`, background: t.bg, borderRadius: 12, padding: 12 }}>
      <div style={{ fontWeight: 800, color: t.fg }}>{b.bay}</div>
      <div style={{ marginTop: 6, fontWeight: 600 }}>{b.vehicle}</div>
      <div style={{ color: "#667085", fontSize: 12 }}>{b.activity}</div>
      <div style={{ marginTop: 6 }}>
        <Pill value={b.status} tone={tone} />
      </div>
    </div>
  );
};

const LoadingDashboard = () => (
  <DashShell>
    <Hero title="Loading" highlight="Bays" subtitle="Warehouse & Dock · Unit 1" roleLabel="Loading & Unloading Staff" icon={<ContainerOutlined />} />

    <KpiGrid
      kpis={[
        { label: "Scheduled", value: 1, hint: "Not started", icon: <ScheduleOutlined />, tone: "blue", to: "/transport/loading-unloading" },
        { label: "In Progress", value: 1, hint: "Started", icon: <SyncOutlined />, tone: "amber", to: "/transport/loading-unloading" },
        { label: "Completed Today", value: 1, hint: "Verified", icon: <CheckCircleOutlined />, tone: "green", to: "/transport/loading-unloading" },
        { label: "Delayed", value: 1, hint: "Record delay reason", icon: <ClockCircleOutlined />, tone: "red", to: "/transport/loading-unloading" },
        { label: "Awaiting Verification", value: 0, hint: "Completion confirm", icon: <AuditOutlined />, tone: "purple", to: "/transport/loading-unloading" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="Bay Status" to="/transport/loading-unloading" span={12}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
          {BAYS.map((b) => (
            <BayCard key={b.bay} b={b} />
          ))}
        </div>
      </Panel>

      <Panel title="My Loading / Unloading Queue" to="/transport/loading-unloading" span={12} note="Waiting time (scheduled → start) is tracked separately from processing time.">
        <MiniTable
          rows={QUEUE}
          columns={[
            { title: "Record", dataIndex: "id" },
            { title: "Vehicle", dataIndex: "vehicle" },
            { title: "Bay", dataIndex: "bay" },
            { title: "Scheduled", dataIndex: "scheduled" },
            { title: "Actual Start", dataIndex: "started" },
            { title: "Waiting", dataIndex: "waiting" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "Start / Complete Loading", icon: <SyncOutlined />, to: "/transport/loading-unloading" },
            { label: "Upload Photos", icon: <CameraOutlined />, to: "/transport/loading-unloading" },
            { label: "Record Delay Reason", icon: <ClockCircleOutlined />, to: "/transport/loading-unloading" },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default LoadingDashboard;
