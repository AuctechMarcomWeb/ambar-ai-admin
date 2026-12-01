import React from "react";
import {
  NodeIndexOutlined,
  CheckCircleOutlined,
  FileDoneOutlined,
  RollbackOutlined,
  DollarOutlined,
  SafetyCertificateOutlined,
  CarOutlined,
  UploadOutlined,
  EnvironmentOutlined,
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

// ========== DUMMY DATA (logged in: Sanjay Kumar · DL01 EF 9012) ==========
const CURRENT_TRIP = {
  id: "TRIP-0002",
  route: "Noida → Saharanpur (ITC Warehouse)",
  customer: "ITC Ltd",
  dispatch: "DSP-0003",
  departure: "2026-12-02 06:20",
  expected: "2026-12-02 15:00",
  lastUpdate: "2026-12-02 10:15",
  status: "In Transit",
};

const MY_TRIPS = [
  { id: "TRIP-0002", customer: "ITC Ltd", date: "2026-12-02", status: "In Transit", pod: "Pending" },
  { id: "TRIP-0011", customer: "Hindustan Unilever", date: "2026-11-24", status: "Delivered", pod: "Verified" },
  { id: "TRIP-0009", customer: "Big Bazaar", date: "2026-11-19", status: "Delivered", pod: "Verified" },
];

const MY_EXPENSES = [
  { id: "TEX-0007", cat: "Diesel", amount: 6200, status: "Approved" },
  { id: "TEX-0008", cat: "Toll", amount: 860, status: "Submitted" },
];

const MY_DOCS = [
  { id: "1", doc: "Driving Licence", expiry: "2028-03-14", status: "Valid" },
  { id: "2", doc: "Vehicle Fitness (DL01 EF 9012)", expiry: "2026-12-06", status: "Expiring" },
];

const Field = ({ label, value }) => (
  <div>
    <div style={{ fontSize: 11, fontWeight: 700, color: "#98a2b3", textTransform: "uppercase" }}>{label}</div>
    <div style={{ fontWeight: 600, marginTop: 2 }}>{value}</div>
  </div>
);

const DriverTransporterDashboard = () => (
  <DashShell>
    <Hero title="My" highlight="Trips" subtitle="Sanjay Kumar · DL01 EF 9012" roleLabel="Driver / Transporter" icon={<CarOutlined />} />

    <KpiGrid
      kpis={[
        { label: "Trips This Month", value: 6, hint: "Assigned", icon: <NodeIndexOutlined />, tone: "blue", to: "/transport/trip" },
        { label: "Delivered", value: 5, hint: "On time: 4", icon: <CheckCircleOutlined />, tone: "green", to: "/transport/trip" },
        { label: "POD to Upload", value: 1, hint: "TRIP-0002", icon: <FileDoneOutlined />, tone: "amber", to: "/transport/pod" },
        { label: "Expected Return", value: "03 Dec", hint: "08:00 AM", icon: <RollbackOutlined />, tone: "purple", to: "/transport/vehicle-return" },
        { label: "Expenses Submitted", value: inr(7060), hint: "1 pending approval", icon: <DollarOutlined />, tone: "slate", to: "/transport/expenses" },
      ]}
    />

    <div className="rd-grid">
      <Panel title="Current Trip" to="/transport/trip" span={12} note="Status is updated from the app - this is not live GPS tracking.">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
          <Field label="Trip" value={CURRENT_TRIP.id} />
          <Field label="Route" value={<><EnvironmentOutlined /> {CURRENT_TRIP.route}</>} />
          <Field label="Customer" value={CURRENT_TRIP.customer} />
          <Field label="Departure" value={CURRENT_TRIP.departure} />
          <Field label="Expected Delivery" value={CURRENT_TRIP.expected} />
          <Field label="Last Update" value={CURRENT_TRIP.lastUpdate} />
          <Field label="Status" value={<Pill value={CURRENT_TRIP.status} />} />
        </div>
      </Panel>

      <Panel title="My Trips" to="/transport/trip" span={7}>
        <MiniTable
          rows={MY_TRIPS}
          columns={[
            { title: "Trip", dataIndex: "id" },
            { title: "Customer", dataIndex: "customer" },
            { title: "Date", dataIndex: "date" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
            { title: "POD", dataIndex: "pod", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="My Expenses" to="/transport/expenses" span={5}>
        <MiniTable
          rows={MY_EXPENSES}
          columns={[
            { title: "Expense", dataIndex: "id" },
            { title: "Category", dataIndex: "cat" },
            { title: "Amount", dataIndex: "amount", render: inr },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="My Documents" to="/compliance/documents" span={12}>
        <MiniTable
          rows={MY_DOCS}
          columns={[
            { title: "Document", dataIndex: "doc" },
            { title: "Expiry", dataIndex: "expiry" },
            { title: "Status", dataIndex: "status", render: (v) => <Pill value={v} /> },
          ]}
        />
      </Panel>

      <Panel title="Quick Actions" span={12}>
        <QuickActions
          actions={[
            { label: "Update Trip Status", icon: <NodeIndexOutlined />, to: "/transport/trip" },
            { label: "Upload POD", icon: <UploadOutlined />, to: "/transport/pod" },
            { label: "Submit Expense", icon: <DollarOutlined />, to: "/transport/expenses" },
            { label: "My Documents", icon: <SafetyCertificateOutlined />, to: "/compliance/documents" },
          ]}
        />
      </Panel>
    </div>
  </DashShell>
);

export default DriverTransporterDashboard;
