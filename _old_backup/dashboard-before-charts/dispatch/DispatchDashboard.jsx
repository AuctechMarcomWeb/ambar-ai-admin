import React from "react";
import {
  SendOutlined,
  CheckCircleOutlined,
  FileExclamationOutlined,
  FileDoneOutlined,
  AuditOutlined,
  PlusOutlined,
  ContainerOutlined,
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
