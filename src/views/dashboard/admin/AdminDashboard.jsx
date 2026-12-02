import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import {
  Button,
  ConfigProvider,
  DatePicker,
  Empty,
  Input,
  Modal,
  Segmented,
  Select,
  Table,
} from "antd";
import {
  AlertOutlined,
  AuditOutlined,
  CarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  ReloadOutlined,
  RightOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  SendOutlined,
  ToolOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

ChartJS.register(BarElement, CategoryScale, Legend, LinearScale, Tooltip);

/* ============================================================
   DEMO DATA — replace with backend APIs
   (dates are relative to today so the demo never goes stale)
   ============================================================ */
const day = (offset) => dayjs().add(offset, "day").format("YYYY-MM-DD");

const FACILITIES = {
  KNP: "Kanpur Main Unit",
  LKO: "Lucknow Packaging Hub",
  UNA: "Unnao Logistics Yard",
};
const DEPTS = {
  TR: "Transport & Logistics",
  DP: "Dispatch & Gate",
  MT: "Maintenance & Purchase",
  CM: "Compliance & Admin",
};

// [vehicleNo, type, facility, transporter, driver, stage, minutesSinceUpdate]
const VEHICLES = [
  [
    "UP78-HT-4521",
    "32ft Multi-Axle",
    "KNP",
    "Shree Balaji Roadlines",
    "Ramesh Yadav",
    "In Transit",
    18,
  ],
  [
    "UP32-DN-8890",
    "20ft Container",
    "LKO",
    "Company Owned",
    "Suresh Pal",
    "In Transit",
    190,
  ],
  [
    "UP78-BT-1120",
    "14ft Eicher",
    "KNP",
    "Awadh Cargo Movers",
    "Manoj Tiwari",
    "Available",
    35,
  ],
  [
    "UP70-AT-9934",
    "32ft Multi-Axle",
    "UNA",
    "Company Owned",
    "Dinesh Kumar",
    "Awaiting Return",
    12,
  ],
  [
    "UP32-FN-6312",
    "24ft Container",
    "LKO",
    "Shree Balaji Roadlines",
    "Imran Khan",
    "In Transit",
    42,
  ],
  [
    "UP78-CK-3319",
    "19ft Truck",
    "KNP",
    "Awadh Cargo Movers",
    "Sanjay Gupta",
    "Loading",
    25,
  ],
  [
    "UP78-DT-7002",
    "14ft Eicher",
    "KNP",
    "Company Owned",
    "Vinod Kumar",
    "Waiting at Gate",
    55,
  ],
  [
    "UP35-AT-2214",
    "20ft Container",
    "UNA",
    "Company Owned",
    "Arif Ali",
    "Available",
    160,
  ],
  [
    "UP32-KN-5521",
    "14ft Eicher",
    "LKO",
    "Awadh Cargo Movers",
    "Rakesh Singh",
    "Unloading",
    20,
  ],
  [
    "UP78-EN-9087",
    "32ft Multi-Axle",
    "KNP",
    "Shree Balaji Roadlines",
    "Mahesh Verma",
    "In Transit",
    65,
  ],
  [
    "UP35-BT-6640",
    "19ft Truck",
    "UNA",
    "Company Owned",
    "Pappu Yadav",
    "Maintenance",
    240,
  ],
  [
    "UP32-HN-1188",
    "24ft Container",
    "LKO",
    "Company Owned",
    "Kamlesh",
    "Available",
    15,
  ],
  [
    "UP78-FT-3450",
    "20ft Container",
    "KNP",
    "Company Owned",
    "Naresh",
    "Expected In",
    30,
  ],
  [
    "UP35-CT-8123",
    "14ft Eicher",
    "UNA",
    "Awadh Cargo Movers",
    "Shyam Lal",
    "Available",
    48,
  ],
].map(([vehicle, type, facility, transporter, driver, stage, mins]) => ({
  id: vehicle,
  vehicle,
  type,
  facility,
  dept: "TR",
  transporter,
  driver,
  stage,
  mins,
}));

const vehicleByNo = Object.fromEntries(VEHICLES.map((v) => [v.vehicle, v]));

// [id, dayOffset, vehicle, customer, status, pod, onTime, returnState, reason]
const TRIPS = [
  [
    "TRP-1041",
    0,
    "UP78-HT-4521",
    "Hindustan FMCG Ltd.",
    "In-Transit",
    "Not Due",
    true,
    "Expected",
    "",
  ],
  [
    "TRP-1042",
    0,
    "UP32-DN-8890",
    "Aakash Foods",
    "Delayed",
    "Not Due",
    false,
    "Expected",
    "Traffic diversion near Barabanki",
  ],
  [
    "TRP-1045",
    0,
    "UP32-FN-6312",
    "Prime Beverages",
    "In-Transit",
    "Not Due",
    true,
    "Expected",
    "",
  ],
  [
    "TRP-1046",
    0,
    "UP78-EN-9087",
    "Metro Retail Corp",
    "In-Transit",
    "Not Due",
    false,
    "Expected",
    "",
  ],
  [
    "TRP-1047",
    0,
    "UP78-CK-3319",
    "Varanasi Agro Pack",
    "Assigned",
    "Not Due",
    true,
    "Not Departed",
    "Loading delayed",
  ],
  [
    "TRP-1048",
    0,
    "UP78-DT-7002",
    "Hindustan FMCG Ltd.",
    "Assigned",
    "Not Due",
    true,
    "Not Departed",
    "",
  ],
  [
    "TRP-1044",
    -1,
    "UP70-AT-9934",
    "Varanasi Agro Pack",
    "Delivered",
    "Verified",
    false,
    "Overdue",
    "Unloading queue at customer dock",
  ],
  [
    "TRP-1043",
    -1,
    "UP78-BT-1120",
    "Metro Retail Corp",
    "Delivered",
    "Missing",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1039",
    -1,
    "UP32-HN-1188",
    "Prime Beverages",
    "Delivered",
    "Uploaded",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1038",
    -2,
    "UP32-DN-8890",
    "Aakash Foods",
    "Delivered",
    "Missing",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1036",
    -2,
    "UP35-AT-2214",
    "Metro Retail Corp",
    "Delivered",
    "Verified",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1034",
    -2,
    "UP78-HT-4521",
    "Hindustan FMCG Ltd.",
    "Delivered",
    "Verified",
    false,
    "Returned",
    "Late departure",
  ],
  [
    "TRP-1031",
    -3,
    "UP35-CT-8123",
    "Varanasi Agro Pack",
    "Delivered",
    "Verified",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1030",
    -3,
    "UP78-BT-1120",
    "Prime Beverages",
    "Cancelled",
    "Not Due",
    false,
    "Returned",
    "Order cancelled",
  ],
  [
    "TRP-1028",
    -3,
    "UP32-FN-6312",
    "Aakash Foods",
    "Delivered",
    "Verified",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1025",
    -4,
    "UP78-EN-9087",
    "Metro Retail Corp",
    "Delivered",
    "Verified",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1024",
    -4,
    "UP32-KN-5521",
    "Hindustan FMCG Ltd.",
    "Delivered",
    "Verified",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1021",
    -5,
    "UP35-AT-2214",
    "Aakash Foods",
    "Delivered",
    "Verified",
    false,
    "Returned",
    "Vehicle breakdown",
  ],
  [
    "TRP-1019",
    -5,
    "UP78-HT-4521",
    "Prime Beverages",
    "Delivered",
    "Verified",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1017",
    -6,
    "UP32-HN-1188",
    "Varanasi Agro Pack",
    "Delivered",
    "Verified",
    true,
    "Returned",
    "",
  ],
  [
    "TRP-1016",
    -6,
    "UP78-BT-1120",
    "Metro Retail Corp",
    "Delivered",
    "Verified",
    true,
    "Returned",
    "",
  ],
].map(
  ([id, off, vehicle, customer, status, pod, onTime, returnState, reason]) => {
    const v = vehicleByNo[vehicle];
    return {
      id,
      date: day(off),
      vehicle,
      customer,
      status,
      pod,
      onTime,
      returnState,
      reason,
      facility: v.facility,
      dept: "DP",
      transporter: v.transporter,
      driver: v.driver,
      owner: v.facility === "LKO" ? "Neha Srivastava" : "Ankit Verma",
    };
  },
);

// [id, tripId, category, estimated, actual, status]
const EXPENSES = [
  ["EXP-701", "TRP-1041", "Diesel", 12000, 12800, "Submitted"],
  ["EXP-702", "TRP-1042", "Toll", 2200, 2450, "Submitted"],
  ["EXP-703", "TRP-1044", "Diesel", 15000, 16900, "Approved"],
  ["EXP-704", "TRP-1044", "Driver", 1500, 1500, "Approved"],
  ["EXP-705", "TRP-1043", "Freight", 6500, 6800, "Approved"],
  ["EXP-706", "TRP-1039", "Diesel", 8000, 7700, "Approved"],
  ["EXP-707", "TRP-1038", "Toll", 1800, 1800, "Rejected"],
  ["EXP-708", "TRP-1036", "Transporter Bill", 9500, 9500, "Approved"],
  ["EXP-709", "TRP-1034", "Diesel", 13000, 14100, "Approved"],
  ["EXP-710", "TRP-1028", "Transporter Bill", 11000, 11600, "Approved"],
  ["EXP-711", "TRP-1025", "Freight", 14000, 14000, "Approved"],
  ["EXP-712", "TRP-1021", "Other", 2500, 4200, "Submitted"],
  ["EXP-713", "TRP-1019", "Driver", 1500, 1600, "Approved"],
].map(([id, tripId, category, estimated, actual, status]) => {
  const t = TRIPS.find((x) => x.id === tripId);
  return {
    id,
    tripId,
    category,
    estimated,
    actual,
    status,
    date: t.date,
    facility: t.facility,
    dept: "TR",
    vehicle: t.vehicle,
    transporter: t.transporter,
    owner: t.owner,
  };
});

// [id, title, ref, facility, dept, vehicle, owner, senior, severity, status, action, minutesAgo]
const ALERTS = [
  [
    "ALT-901",
    "Vehicle return overdue",
    "TRP-1044",
    "UNA",
    "TR",
    "UP70-AT-9934",
    "Vikram Singh",
    "Rajiv Khanna",
    "Critical",
    "Escalated",
    "Confirm location and revised return time",
    12,
  ],
  [
    "ALT-903",
    "Fire NOC expiring",
    "CMP-102",
    "LKO",
    "CM",
    null,
    "R.K. Mishra",
    "S. Agarwal",
    "Critical",
    "Acknowledged",
    "Follow up for department approval",
    60,
  ],
  [
    "ALT-905",
    "Goods permit expired",
    "CMP-103",
    "UNA",
    "CM",
    "UP70-AT-9934",
    "Vikram Singh",
    "Rajiv Khanna",
    "Critical",
    "Open",
    "Block assignment until renewal is verified",
    90,
  ],
  [
    "ALT-902",
    "Loading delay over 90 min",
    "TRP-1047",
    "KNP",
    "DP",
    "UP78-CK-3319",
    "Ankit Verma",
    "Rajiv Khanna",
    "High",
    "Open",
    "Record delay reason, add loading team",
    25,
  ],
  [
    "ALT-906",
    "Delivery delayed",
    "TRP-1042",
    "LKO",
    "DP",
    "UP32-DN-8890",
    "Neha Srivastava",
    "Rajiv Khanna",
    "High",
    "Assigned",
    "Update customer with new ETA",
    40,
  ],
  [
    "ALT-904",
    "Missing POD over 24 hrs",
    "TRP-1038",
    "LKO",
    "DP",
    "UP32-DN-8890",
    "Neha Srivastava",
    "Rajiv Khanna",
    "Medium",
    "Assigned",
    "Collect signed POD and upload",
    120,
  ],
  [
    "ALT-899",
    "Gate waiting over limit",
    "UP78-BT-1120",
    "KNP",
    "DP",
    "UP78-BT-1120",
    "Ankit Verma",
    "Rajiv Khanna",
    "Medium",
    "Resolved",
    "Verified and closed",
    300,
  ],
].map(
  ([
    id,
    title,
    ref,
    facility,
    dept,
    vehicle,
    owner,
    senior,
    severity,
    status,
    action,
    mins,
  ]) => ({
    id,
    title,
    ref,
    facility,
    dept,
    vehicle,
    owner,
    senior,
    severity,
    status,
    action,
    mins,
    date: dayjs().subtract(mins, "minute").format("YYYY-MM-DD"),
    transporter: vehicleByNo[vehicle]?.transporter,
  }),
);

// [id, doc, asset, facility, vehicle, daysLeft, owner, senior, stage]
const COMPLIANCE = [
  [
    "CMP-103",
    "National Goods Permit",
    "UP70-AT-9934",
    "UNA",
    "UP70-AT-9934",
    -3,
    "Vikram Singh",
    "Rajiv Khanna",
    "Application Submitted",
  ],
  [
    "CMP-101",
    "Vehicle Fitness",
    "UP78-HT-4521",
    "KNP",
    "UP78-HT-4521",
    5,
    "Vikram Singh",
    "Rajiv Khanna",
    "Payment Done",
  ],
  [
    "CMP-102",
    "Factory Fire NOC",
    "Plant 2 Building",
    "LKO",
    null,
    7,
    "R.K. Mishra",
    "S. Agarwal",
    "Awaiting Approval",
  ],
  [
    "CMP-105",
    "Vehicle PUC",
    "UP32-FN-6312",
    "LKO",
    "UP32-FN-6312",
    10,
    "Amit Tiwari",
    "Rajiv Khanna",
    "Renewal Pending",
  ],
  [
    "CMP-104",
    "Boiler Inspection",
    "Boiler Unit B2",
    "KNP",
    null,
    21,
    "Pradeep Sharma",
    "S. Agarwal",
    "Inspection Scheduled",
  ],
  [
    "CMP-106",
    "Vehicle Insurance",
    "UP78-BT-1120",
    "KNP",
    "UP78-BT-1120",
    44,
    "Amit Tiwari",
    "Rajiv Khanna",
    "Renewal Pending",
  ],
  [
    "CMP-107",
    "Factory Licence",
    "Kanpur Main Unit",
    "KNP",
    null,
    82,
    "R.K. Mishra",
    "S. Agarwal",
    "Not Started",
  ],
].map(
  ([id, doc, asset, facility, vehicle, daysLeft, owner, senior, stage]) => ({
    id,
    doc,
    asset,
    facility,
    dept: "CM",
    vehicle,
    daysLeft,
    owner,
    senior,
    stage,
    expiry: day(daysLeft),
    transporter: vehicleByNo[vehicle]?.transporter,
  }),
);

// [id, module, title, facility, dept, owner, senior, vendor, dueOffset, status, action, pendingQty]
const WORK = [
  [
    "TSK-401",
    "Tasks",
    "Gate bay 2 loading process review",
    "KNP",
    "DP",
    "Ankit Verma",
    "Rajiv Khanna",
    null,
    -1,
    "In-Progress",
    "Submit completion evidence",
    null,
  ],
  [
    "TSK-405",
    "Tasks",
    "Upload renewed PUC for fleet vehicles",
    "UNA",
    "CM",
    "Amit Tiwari",
    "R.K. Mishra",
    null,
    3,
    "In-Progress",
    "Upload certificates",
    null,
  ],
  [
    "TSK-407",
    "Tasks",
    "Verify uploaded POD for TRP-1039",
    "LKO",
    "DP",
    "Neha Srivastava",
    "Rajiv Khanna",
    null,
    0,
    "Submitted",
    "Senior verification",
    null,
  ],
  [
    "MNT-301",
    "Maintenance",
    "Hydraulic press seal — Line 3",
    "KNP",
    "MT",
    "Pradeep Sharma",
    "S. Agarwal",
    "Kanpur Hydraulics",
    -2,
    "Spares Awaited",
    "Follow up with vendor",
    null,
  ],
  [
    "MNT-302",
    "Maintenance",
    "Brake service — UP35-BT-6640",
    "UNA",
    "MT",
    "Vikram Singh",
    "Rajiv Khanna",
    "Sharma Auto Works",
    1,
    "In-Progress",
    "Confirm completion date",
    null,
  ],
  [
    "PUR-512",
    "Purchase",
    "Kraft paper rolls, 18 MT",
    "LKO",
    "MT",
    "Nitin Gupta",
    "S. Agarwal",
    "Ganga Paper Mills",
    1,
    "Awaiting Approval",
    "Director approval",
    null,
  ],
  [
    "PUR-509",
    "Purchase",
    "Printing ink, 200 kg",
    "KNP",
    "MT",
    "Nitin Gupta",
    "S. Agarwal",
    "Colour Chem Traders",
    -3,
    "Partially Received",
    "Receive balance 80 kg",
    80,
  ],
  [
    "OUT-209",
    "Outward",
    "Printing cylinders for re-engraving",
    "KNP",
    "MT",
    "Nitin Gupta",
    "Pradeep Sharma",
    "Zenith Engravers",
    2,
    "Out for Rework",
    "Confirm return date",
    4,
  ],
  [
    "OUT-205",
    "Outward",
    "Gearbox assembly for repair",
    "UNA",
    "MT",
    "Pradeep Sharma",
    "S. Agarwal",
    "Sharma Auto Works",
    -4,
    "Out for Repair",
    "Escalate to vendor",
    1,
  ],
].map(
  ([
    id,
    module,
    title,
    facility,
    dept,
    owner,
    senior,
    vendor,
    off,
    status,
    action,
    pendingQty,
  ]) => ({
    id,
    module,
    title,
    facility,
    dept,
    owner,
    senior,
    vendor,
    status,
    action,
    pendingQty,
    due: day(off),
    date: day(Math.min(off - 5, 0)),
    overdue: off < 0,
  }),
);

/* ============================================================
   HELPERS
   ============================================================ */
const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const ago = (m) => (m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} hr ago`);
const STALE_AFTER_MIN = 120;
const sum = (rows, key) => rows.reduce((total, r) => total + r[key], 0);
const unique = (rows, key) =>
  [...new Set(rows.map((r) => r[key]).filter(Boolean))].sort();

// Section 7.4 — only the highest applicable frequency
const reminderStage = (days) =>
  days < 0
    ? "Overdue reminder"
    : days <= 7
      ? "Twice daily"
      : days <= 10
        ? "Daily"
        : days <= 30
          ? "Every 2 days"
          : days <= 60
            ? "Every 7 days"
            : "Not started";

const TONE = {
  red: [
    "Critical",
    "Delayed",
    "Overdue",
    "Missing",
    "Escalated",
    "Expired",
    "Rejected",
  ],
  amber: [
    "High",
    "Open",
    "Pending",
    "Submitted",
    "Uploaded",
    "Awaiting Approval",
    "Waiting at Gate",
    "Awaiting Return",
    "Spares Awaited",
    "Partially Received",
    "Maintenance",
  ],
  green: [
    "Delivered",
    "Verified",
    "Approved",
    "Resolved",
    "Available",
    "Returned",
  ],
  blue: [
    "In-Transit",
    "In Transit",
    "In-Progress",
    "Assigned",
    "Acknowledged",
    "Loading",
    "Unloading",
  ],
};
const Pill = ({ children }) => {
  const tone =
    Object.keys(TONE).find((k) => TONE[k].includes(children)) || "gray";
  return <span className={`am-pill am-${tone}`}>{children}</span>;
};

// Column = [title, getter, type]. The same getter feeds table, Excel and PDF.
const pill = "pill";
const COLUMNS = {
  vehicles: [
    ["Vehicle", (r) => r.vehicle],
    ["Type", (r) => r.type],
    ["Facility", (r) => FACILITIES[r.facility]],
    ["Transporter", (r) => r.transporter],
    ["Driver", (r) => r.driver],
    ["Status", (r) => r.stage, pill],
    [
      "Last update",
      (r) => ago(r.mins) + (r.mins > STALE_AFTER_MIN ? " (needs update)" : ""),
    ],
  ],
  trips: [
    ["Trip", (r) => r.id],
    ["Date", (r) => dayjs(r.date).format("DD MMM")],
    ["Vehicle", (r) => r.vehicle],
    ["Customer", (r) => r.customer],
    ["Responsible", (r) => r.owner],
    ["Status", (r) => r.status, pill],
    ["POD", (r) => r.pod, pill],
    ["Return", (r) => r.returnState, pill],
    ["Remarks", (r) => r.reason || "—"],
  ],
  expenses: [
    ["Expense", (r) => r.id],
    ["Trip", (r) => r.tripId],
    ["Vehicle", (r) => r.vehicle],
    ["Category", (r) => r.category],
    ["Estimated", (r) => inr(r.estimated)],
    ["Actual", (r) => inr(r.actual)],
    ["Status", (r) => r.status, pill],
  ],
  alerts: [
    ["Alert", (r) => r.id],
    ["Event", (r) => r.title],
    ["Reference", (r) => r.ref],
    ["Severity", (r) => r.severity, pill],
    ["Status", (r) => r.status, pill],
    ["Responsible", (r) => r.owner],
    ["Senior", (r) => r.senior],
    ["Action required", (r) => r.action],
    ["Raised", (r) => ago(r.mins)],
  ],
  compliance: [
    ["Doc ID", (r) => r.id],
    ["Document", (r) => r.doc],
    ["Asset", (r) => r.asset],
    ["Expiry", (r) => dayjs(r.expiry).format("DD MMM YYYY")],
    [
      "Validity",
      (r) =>
        r.daysLeft < 0
          ? `Expired ${-r.daysLeft}d ago`
          : `${r.daysLeft} days left`,
    ],
    ["Renewal stage", (r) => r.stage],
    ["Reminder", (r) => reminderStage(r.daysLeft)],
    ["Responsible", (r) => r.owner],
    ["Senior", (r) => r.senior],
  ],
  work: [
    ["Ref", (r) => r.id],
    ["Description", (r) => r.title],
    ["Responsible", (r) => r.owner],
    ["Senior", (r) => r.senior],
    ["Vendor", (r) => r.vendor || "—"],
    [
      "Due",
      (r) => dayjs(r.due).format("DD MMM") + (r.overdue ? " (overdue)" : ""),
    ],
    ["Status", (r) => r.status, pill],
    ["Action required", (r) => r.action],
    ["Pending qty", (r) => r.pendingQty ?? "—"],
  ],
};

const toTableColumns = (type) =>
  COLUMNS[type].map(([title, get, kind]) => ({
    title,
    key: title,
    render: (_, r) => (kind === pill ? <Pill>{get(r)}</Pill> : get(r)),
  }));

const fileName = (title, ext) =>
  `AMBER_AI_${title.replace(/[^a-z0-9]+/gi, "_")}_${dayjs().format("YYYY-MM-DD")}.${ext}`;

const exportExcel = ({ title, type, rows }) => {
  const cols = COLUMNS[type];
  const sheet = XLSX.utils.aoa_to_sheet([
    cols.map((c) => c[0]),
    ...rows.map((r) => cols.map((c) => c[1](r))),
  ]);
  sheet["!cols"] = cols.map(() => ({ wch: 20 }));
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Report");
  XLSX.writeFile(book, fileName(title, "xlsx"));
};

const exportPDF = ({ title, type, rows }) => {
  const cols = COLUMNS[type];
  // built-in PDF fonts cannot draw the rupee sign
  const safe = (v) => String(v).replace(/₹/g, "Rs. ");
  const doc = new jsPDF("l", "mm", "a4");
  doc.setFontSize(14);
  doc.text(`AMBER AI - ${title}`, 14, 14);
  doc.setFontSize(9);
  doc.text(
    `Amber Packages India Pvt. Ltd. | ${dayjs().format("DD MMM YYYY, HH:mm")}`,
    14,
    20,
  );
  autoTable(doc, {
    startY: 25,
    head: [cols.map((c) => c[0])],
    body: rows.map((r) => cols.map((c) => safe(c[1](r)))),
    styles: { fontSize: 7.5 },
    headStyles: { fillColor: [20, 24, 33] },
  });
  doc.save(fileName(title, "pdf"));
};

/* ============================================================
   CHART OPTIONS (palette checked for colour-blind separation)
   ============================================================ */
const C = {
  blue: "#2a78d6",
  aqua: "#1baf7a",
  yellow: "#eda100",
  violet: "#4a3aa7",
};

const chartOptions = ({
  stacked = false,
  horizontal = false,
  money = false,
} = {}) => {
  const valueAxis = {
    stacked,
    beginAtZero: true,
    border: { display: false },
    grid: { color: "#eef0f4" },
    ticks: { precision: 0, callback: (v) => (money ? `₹${v / 1000}k` : v) },
  };
  const labelAxis = { stacked, grid: { display: false } };
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? "y" : "x",
    interaction: {
      mode: "index",
      intersect: false,
      axis: horizontal ? "y" : "x",
    },
    plugins: {
      legend: {
        position: "bottom",
        labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8 },
      },
      tooltip: money
        ? { callbacks: { label: (c) => `${c.dataset.label}: ${inr(c.raw)}` } }
        : {},
    },
    scales: horizontal
      ? { x: valueAxis, y: labelAxis }
      : { x: labelAxis, y: valueAxis },
  };
};

const bars = (label, data, color, extra = {}) => ({
  label,
  data,
  backgroundColor: color,
  borderRadius: 4,
  maxBarThickness: 26,
  ...extra,
});
const segment = { borderColor: "#fff", borderWidth: 1, borderRadius: 2 };

/* ============================================================
   STYLES
   ============================================================ */

const CSS = `
/* ---------- Base ---------- */
.am {
  --ink: #141821;
  --muted: #667085;
  --line: #e7e9ee;
  --amber: #f59e0b;

  min-height: 100vh;
  padding: 5px;
  background: #f5f6f8;
  color: var(--ink);
  font-size: 13px;
  font-family: Inter, Arial, sans-serif;
}

.am * {
  box-sizing: border-box;
}

.am button.am-btn {
  font: inherit;
  color: inherit;
  cursor: pointer;
  text-align: left;
  border: 0;
  background: none;
  padding: 0;
}

.am button:focus-visible {
  outline: 2px solid var(--amber);
  outline-offset: 2px;
}

/* ---------- Header ---------- */
.am-hero {
  padding: 22px;
  border-radius: 16px;
  color: #fff;
  background: linear-gradient(120deg, #12151d, #232a3b);
}

.am-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.am-hero h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
}

.am-hero h1 span {
  color: var(--amber);
}

.am-sub {
  margin-top: 5px;
  color: #b9c0cf;
}

.am-heads {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-top: 20px;
}

.am .am-head {
  padding: 14px 16px !important;
  color: #fff !important;
  background: rgba(255, 255, 255, 0.07) !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  border-radius: 12px;
  transition: background 0.2s ease;
}

.am .am-head:hover {
  background: rgba(255, 255, 255, 0.13) !important;
}

.am-head b {
  display: block;
  font-size: 28px;
  line-height: 1.3;
}

.am-head small {
  color: #b9c0cf;
}

/* ---------- Cards ---------- */
.am-card {
  min-width: 0;
  padding: 18px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 2px 6px rgba(16, 24, 40, 0.04);
}

.am-gap {
  margin-top: 20px;
}

/* ---------- Filters ---------- */
.am-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 10px;
}

/* ---------- KPI Cards ---------- */
.am-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.am button.am-kpi {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.am button.am-kpi:hover {
  border-color: #f6c667;
  box-shadow: 0 5px 14px rgba(16, 24, 40, 0.08);
}

.am-ico {
  display: grid;
  flex: none;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  font-size: 21px;
}

.am-label {
  color: var(--muted);
  font-weight: 600;
}

.am-value {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
}

.am-hint {
  color: var(--muted);
  font-size: 12px;
}

/* ---------- Section Titles ---------- */
.am-title {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.am-title h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

/* ---------- Operations Flow ---------- */
.am-flow {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 6px;
}

.am button.am-step {
  position: relative;
  flex: 1;
  min-width: 125px;
  padding: 12px;
  background: #f8f9fb;
  border: 1px solid var(--line);
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.am button.am-step:hover {
  background: #fff8e8;
  border-color: #f6c667;
}

.am-step b {
  display: block;
  font-size: 24px;
}

/* ---------- Layouts ---------- */
.am-split {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 16px;
}

.am-three {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

/* ---------- Lists ---------- */
.am-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 430px;
  overflow-y: auto;
}

.am button.am-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.am button.am-row:hover {
  background: #fafbfc;
  border-color: #f6c667;
}

.am-grow {
  flex: 1;
  min-width: 0;
}

.am-days {
  flex: none;
  width: 52px;
  padding: 6px 0;
  border-radius: 10px;
  text-align: center;
  font-weight: 700;
  line-height: 1.1;
}

.am-days small {
  display: block;
  font-size: 10px;
  font-weight: 500;
}

/* ---------- Chips ---------- */
.am-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.am button.am-chip {
  padding: 4px 10px;
  font-size: 12px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 20px;
  cursor: pointer;
}

.am button.am-chip:hover {
  background: #fff7e6;
  border-color: var(--amber);
}

/* ---------- Status Badges ---------- */
.am-pill {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 20px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
}

.am-red {
  background: #fdecec;
  color: #b42318;
}

.am-amber {
  background: #fff4d6;
  color: #93560a;
}

.am-green {
  background: #e3f6ec;
  color: #067647;
}

.am-blue {
  background: #e8f1fd;
  color: #175cd3;
}

.am-gray {
  background: #f0f2f5;
  color: #475467;
}

/* ---------- Chart ---------- */
.am-chart {
  position: relative;
  height: 260px;
}

/* ---------- Brand ---------- */
.am-brand {
  display: flex;
  align-items: center;
  gap: 16px;
}

.am-scene {
  display: grid;
  flex: none;
  place-items: center;
  width: 54px;
  height: 54px;
}

.am-box {
  display: none;
}

/* ---------- Notes ---------- */
.am-note {
  margin-top: 18px;
  color: var(--muted);
  font-size: 12px;
  text-align: center;
}

/* ---------- Ant Design ---------- */
.am .ant-segmented {
  max-width: 100%;
  overflow-x: auto;
}

/* ---------- Tablet ---------- */
@media (max-width: 1100px) {
  .am-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .am-split,
  .am-three {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* ---------- Mobile ---------- */
@media (max-width: 600px) {
  .am {
    padding: 10px;
  }

  .am-hero {
    padding: 16px;
  }

  .am-hero h1 {
    font-size: 20px;
  }

  .am-kpis {
    grid-template-columns: minmax(0, 1fr);
  }

  .am-heads {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .am-card {
    padding: 14px;
  }

  .am-value {
    font-size: 21px;
  }

  .am-chart {
    height: 220px;
  }
}

/* ---------- Reduced Motion ---------- */
@media (prefers-reduced-motion: reduce) {
  .am *,
  .am *::before,
  .am *::after {
    transition: none !important;
    animation: none !important;
  }
}
`;

/* ============================================================
   COMPONENT
   ============================================================ */
const EMPTY_FILTERS = {
  facility: null,
  dept: null,
  range: null,
  vehicle: null,
  transporter: null,
  owner: null,
  vendor: null,
  status: null,
};

const Card = ({ title, extra, children, className = "" }) => (
  <section className={`am-card ${className}`}>
    <div className="am-title">
      <h2>{title}</h2>
      {extra}
    </div>
    {children}
  </section>
);

// cards lean towards the mouse pointer
const tilt = (e) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  el.style.setProperty("--rx", `${(-y * 14).toFixed(1)}deg`);
  el.style.setProperty("--ry", `${(x * 14).toFixed(1)}deg`);
};
const untilt = (e) => {
  e.currentTarget.style.removeProperty("--rx");
  e.currentTarget.style.removeProperty("--ry");
};

const AdminDashboard = () => {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [drill, setDrill] = useState(null); // { title, type, rows }
  const [search, setSearch] = useState("");
  const [workTab, setWorkTab] = useState("Tasks");
  const [syncedAt, setSyncedAt] = useState(dayjs()); // set from API response later

  const open = (title, type, rows) => {
    setSearch("");
    setDrill({ title, type, rows });
  };
  const setFilter = (key, value) =>
    setFilters((p) => ({ ...p, [key]: value ?? null }));

  /* ---------- filtering ---------- */
  const data = useMemo(() => {
    const keys = [
      "facility",
      "dept",
      "vehicle",
      "transporter",
      "owner",
      "vendor",
    ];
    const [from, to] = filters.range || [];
    const apply = (rows) =>
      rows.filter((r) => {
        if (keys.some((k) => filters[k] && r[k] !== filters[k])) return false;
        // master records (vehicles, documents) have no transaction date
        if (from && to && r.date) {
          const d = dayjs(r.date);
          if (d.isBefore(from, "day") || d.isAfter(to, "day")) return false;
        }
        return true;
      });
    const trips = apply(TRIPS).filter(
      (t) => !filters.status || t.status === filters.status,
    );
    const tripIds = new Set(trips.map((t) => t.id));
    return {
      vehicles: apply(VEHICLES),
      trips,
      expenses: apply(EXPENSES).filter(
        (e) => !filters.status || tripIds.has(e.tripId),
      ),
      alerts: apply(ALERTS),
      compliance: apply(COMPLIANCE),
      work: apply(WORK),
    };
  }, [filters]);

  const { vehicles, trips, expenses, alerts, compliance, work } = data;

  /* ---------- derived records (every count opens exactly these) ---------- */
  const atStage = (...s) => vehicles.filter((v) => s.includes(v.stage));
  const onTrip = atStage("In Transit", "Awaiting Return");
  const stale = vehicles.filter((v) => v.mins > STALE_AFTER_MIN);
  const openAlerts = alerts
    .filter((a) => a.status !== "Resolved")
    .sort(
      (a, b) =>
        ["Critical", "High", "Medium"].indexOf(a.severity) -
        ["Critical", "High", "Medium"].indexOf(b.severity),
    );
  const critical = openAlerts.filter((a) => a.severity === "Critical");
  const delayed = trips.filter((t) => t.status === "Delayed");
  const overdueReturns = trips.filter((t) => t.returnState === "Overdue");
  const expectedReturns = trips.filter((t) => t.returnState === "Expected");
  const pendingDispatch = trips.filter((t) => t.status === "Assigned");
  const released = trips.filter(
    (t) => !["Assigned", "Cancelled"].includes(t.status),
  );
  const podPending = trips.filter((t) =>
    ["Missing", "Uploaded"].includes(t.pod),
  );
  const podVerified = trips.filter((t) => t.pod === "Verified");
  const approved = expenses.filter((e) => e.status === "Approved");
  const submitted = expenses.filter((e) => e.status === "Submitted");
  const expired = compliance.filter((c) => c.daysLeft < 0);
  const due30 = compliance.filter((c) => c.daysLeft >= 0 && c.daysLeft <= 30);
  const overdueWork = work.filter((w) => w.overdue);
  const tasks = work.filter((w) => w.module === "Tasks");
  const maintPurchase = work.filter((w) =>
    ["Maintenance", "Purchase"].includes(w.module),
  );
  const outward = work.filter((w) => w.module === "Outward");
  const utilisation = vehicles.length
    ? Math.round((onTrip.length / vehicles.length) * 100)
    : 0;

  const headlines = [
    [
      "Critical alerts",
      critical.length,
      `${openAlerts.length} open in total`,
      "alerts",
      critical,
    ],
    [
      "Delayed deliveries",
      delayed.length,
      "Reason & owner recorded",
      "trips",
      delayed,
    ],
    [
      "Overdue returns",
      overdueReturns.length,
      `${expectedReturns.length} more expected back`,
      "trips",
      overdueReturns,
    ],
    [
      "Expired documents",
      expired.length,
      `${due30.length} due within 30 days`,
      "compliance",
      expired,
    ],
    [
      "Overdue work items",
      overdueWork.length,
      "Tasks, maintenance, purchase, outward",
      "work",
      overdueWork,
    ],
  ];

  const kpis = [
    [
      "Fleet utilisation",
      `${utilisation}%`,
      `${onTrip.length} of ${vehicles.length} vehicles on trip`,
      <CarOutlined />,
      "blue",
      "vehicles",
      onTrip,
    ],
    [
      "Pending dispatches",
      pendingDispatch.length,
      "Assigned, not yet released",
      <ClockCircleOutlined />,
      "amber",
      "trips",
      pendingDispatch,
    ],
    [
      "Released dispatches",
      released.length,
      `${released.filter((t) => t.onTime).length} on time`,
      <SendOutlined />,
      "green",
      "trips",
      released,
    ],
    [
      "POD to close",
      podPending.length,
      `${podVerified.length} already verified`,
      <FileDoneOutlined />,
      "red",
      "trips",
      podPending,
    ],
    [
      "Approved expense",
      inr(sum(approved, "actual")),
      `${approved.length} bills approved`,
      <WalletOutlined />,
      "green",
      "expenses",
      approved,
    ],
    [
      "Expense awaiting approval",
      inr(sum(submitted, "actual")),
      `${submitted.length} bills submitted`,
      <AuditOutlined />,
      "amber",
      "expenses",
      submitted,
    ],
    [
      "Maintenance & purchase",
      maintPurchase.length,
      `${maintPurchase.filter((w) => w.overdue).length} overdue`,
      <ToolOutlined />,
      "blue",
      "work",
      maintPurchase,
    ],
    [
      "Records needing update",
      stale.length,
      "No vehicle update for 2+ hours",
      <ReloadOutlined />,
      "gray",
      "vehicles",
      stale,
    ],
  ];

  const flow = [
    "Expected In",
    "Waiting at Gate",
    "Loading",
    "Unloading",
    "In Transit",
    "Awaiting Return",
    "Available",
    "Maintenance",
  ];

  /* ---------- charts ---------- */
  const facilityIds = Object.keys(FACILITIES).filter((id) =>
    vehicles.some((v) => v.facility === id),
  );
  const countAt = (id, stages) =>
    vehicles.filter((v) => v.facility === id && stages.includes(v.stage))
      .length;
  const fleetData = {
    labels: facilityIds.map((id) => FACILITIES[id].split(" ")[0]),
    datasets: [
      ["On trip", ["In Transit", "Awaiting Return"], C.blue],
      ["Available", ["Available"], C.aqua],
      [
        "Gate / loading",
        ["Expected In", "Waiting at Gate", "Loading", "Unloading"],
        C.yellow,
      ],
      ["Maintenance", ["Maintenance"], C.violet],
    ].map(([label, stages, color]) =>
      bars(
        label,
        facilityIds.map((id) => countAt(id, stages)),
        color,
        segment,
      ),
    ),
  };

  const week = Array.from({ length: 7 }, (_, i) => day(i - 6));
  const trendData = {
    labels: week.map((d) => dayjs(d).format("ddd D")),
    datasets: [
      bars(
        "Released",
        week.map((d) => released.filter((t) => t.date === d).length),
        C.blue,
      ),
      bars(
        "On time",
        week.map(
          (d) => released.filter((t) => t.date === d && t.onTime).length,
        ),
        C.aqua,
      ),
    ],
  };

  const categories = unique(approved, "category");
  const byCategory = (key) =>
    categories.map((c) =>
      sum(
        approved.filter((e) => e.category === c),
        key,
      ),
    );
  const expenseData = {
    labels: categories,
    datasets: [
      bars("Estimated", byCategory("estimated"), C.yellow),
      bars("Actual", byCategory("actual"), C.blue),
    ],
  };

  const select = (key, placeholder, options) => (
    <Select
      allowClear
      showSearch
      optionFilterProp="label"
      placeholder={placeholder}
      aria-label={placeholder}
      value={filters[key]}
      onChange={(v) => setFilter(key, v)}
      options={options}
    />
  );
  const list = (values) => values.map((v) => ({ value: v, label: v }));
  const mapOptions = (obj) =>
    Object.entries(obj).map(([value, label]) => ({ value, label }));

  const workRows = work.filter((w) => w.module === workTab);
  const drillRows = drill
    ? drill.rows.filter((r) =>
        COLUMNS[drill.type].some(([, get]) =>
          String(get(r)).toLowerCase().includes(search.toLowerCase()),
        ),
      )
    : [];
  const viewAll = (title, type, rows) => (
    <Button type="link" size="small" onClick={() => open(title, type, rows)}>
      View all ({rows.length}) <RightOutlined />
    </Button>
  );

  return (
    <ConfigProvider
      theme={{ token: { colorPrimary: "#d97706", borderRadius: 10 } }}
    >
      <style>{CSS}</style>
      <div className="am">
        {/* HERO */}
        <header className="am-hero">
          <div className="am-top">
            <div className="am-brand">
              {/* <div className="am-scene" aria-hidden="true">
                <div className="am-box">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </div> */}
              <div>
                <h1>
                  AMBER <span>AI</span> Command Centre
                </h1>
                <div className="am-sub">
                  Amber Packages India Pvt. Ltd. ·{" "}
                  {dayjs().format("dddd, DD MMMM YYYY")}
                </div>
              </div>
            </div>
            <div>
              {/* <Button
                ghost
                icon={<ReloadOutlined />}
                onClick={() => setSyncedAt(dayjs())}
              >
                Refresh
              </Button> */}
              {/* <div className="am-sub">
                Updated {syncedAt.format("hh:mm A")} · activity-based, not GPS
              </div> */}
            </div>
          </div>
          {/* <div className="am-heads">
            {headlines.map(([label, value, hint, type, rows]) => (
              <button
                type="button"
                key={label}
                className="am-btn am-head"
                onClick={() => open(label, type, rows)}
              >
                {label}
                <b style={{ color: value ? "#fbbf24" : "#6ee7b7" }}>{value}</b>
                <small>{hint}</small>
              </button>
            ))}
          </div> */}
        </header>

        {/* FILTERS */}
        <div className="am-card am-gap am-filters">
          {select("facility", "All facilities", mapOptions(FACILITIES))}
          {select("dept", "All departments", mapOptions(DEPTS))}
          <DatePicker.RangePicker
            value={filters.range}
            onChange={(v) => setFilter("range", v)}
            format="DD MMM"
          />
          {select("vehicle", "All vehicles", list(unique(VEHICLES, "vehicle")))}
          {select(
            "transporter",
            "All transporters",
            list(unique(VEHICLES, "transporter")),
          )}
          {select(
            "owner",
            "All employees",
            list(
              unique([...TRIPS, ...ALERTS, ...COMPLIANCE, ...WORK], "owner"),
            ),
          )}
          {select("vendor", "All vendors", list(unique(WORK, "vendor")))}
          {select("status", "All trip statuses", list(unique(TRIPS, "status")))}
          <Button
            icon={<ReloadOutlined />}
            onClick={() => setFilters(EMPTY_FILTERS)}
          >
            Reset filters
          </Button>
        </div>

        {/* KPI CARDS */}
        <div className="am-kpis am-gap">
          {kpis.map(([label, value, hint, icon, tone, type, rows]) => (
            <button
              type="button"
              key={label}
              className="am-btn am-kpi"
              onMouseMove={tilt}
              onMouseLeave={untilt}
              onClick={() => open(label, type, rows)}
            >
              <span className={`am-ico am-${tone}`}>{icon}</span>
              <span>
                <span className="am-label">{label}</span>
                <div className="am-value">{value}</div>
                <div className="am-hint">{hint}</div>
              </span>
            </button>
          ))}
        </div>

        {/* VEHICLE FLOW */}
        <Card
          className="am-gap"
          title="Vehicle movement board"
          extra={viewAll("All vehicles", "vehicles", vehicles)}
        >
          <div className="am-flow">
            {flow.map((stage) => (
              <button
                type="button"
                key={stage}
                className="am-btn am-step"
                onClick={() => open(stage, "vehicles", atStage(stage))}
              >
                <b>{atStage(stage).length}</b>
                <Pill>{stage}</Pill>
              </button>
            ))}
          </div>
        </Card>

        {/* ACTION QUEUE + COMPLIANCE */}
        <div className="am-split am-gap">
          <Card
            title={
              <>
                <AlertOutlined /> Action queue — who must do what
              </>
            }
            extra={viewAll("Open alerts", "alerts", openAlerts)}
          >
            <div className="am-list">
              {openAlerts.length === 0 && (
                <Empty description="No open alerts" />
              )}
              {openAlerts.map((a) => (
                <button
                  type="button"
                  key={a.id}
                  className="am-btn am-row"
                  onClick={() => open(a.id, "alerts", [a])}
                >
                  <span style={{ width: 70, flex: "none" }}>
                    <Pill>{a.severity}</Pill>
                  </span>
                  <span className="am-grow">
                    <b>{a.title}</b>{" "}
                    <span className="am-hint">
                      · {a.ref} · {ago(a.mins)}
                    </span>
                    <div>{a.action}</div>
                    <div className="am-hint">
                      {a.owner} → senior: {a.senior}
                    </div>
                  </span>
                  <Pill>{a.status}</Pill>
                </button>
              ))}
            </div>
          </Card>

          <Card
            title={
              <>
                <SafetyCertificateOutlined /> Compliance expiry
              </>
            }
            extra={viewAll("Compliance register", "compliance", compliance)}
          >
            <div className="am-chips">
              <button
                type="button"
                className="am-btn am-chip"
                onClick={() => open("Expired documents", "compliance", expired)}
              >
                Expired · <b>{expired.length}</b>
              </button>
              {[7, 15, 30, 60, 90].map((n) => {
                const rows = compliance.filter(
                  (c) => c.daysLeft >= 0 && c.daysLeft <= n,
                );
                return (
                  <button
                    type="button"
                    key={n}
                    className="am-btn am-chip"
                    onClick={() =>
                      open(`Expiring in ${n} days`, "compliance", rows)
                    }
                  >
                    {n}d · <b>{rows.length}</b>
                  </button>
                );
              })}
            </div>
            <div className="am-list" style={{ maxHeight: 360 }}>
              {compliance.length === 0 && <Empty description="No documents" />}
              {[...compliance]
                .sort((a, b) => a.daysLeft - b.daysLeft)
                .map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    className="am-btn am-row"
                    onClick={() => open(c.doc, "compliance", [c])}
                  >
                    <span
                      className={`am-days am-${c.daysLeft <= 7 ? "red" : c.daysLeft <= 30 ? "amber" : "green"}`}
                    >
                      {Math.abs(c.daysLeft)}
                      <small>{c.daysLeft < 0 ? "d over" : "days"}</small>
                    </span>
                    <span className="am-grow">
                      <b>{c.doc}</b>
                      <div className="am-hint">
                        {c.asset} · {c.owner}
                      </div>
                      <div className="am-hint">
                        {c.stage} · {reminderStage(c.daysLeft)}
                      </div>
                    </span>
                  </button>
                ))}
            </div>
          </Card>
        </div>

        {/* CHARTS */}
        <div className="am-three am-gap">
          <Card title="Fleet by facility">
            <div className="am-chart">
              <Bar
                data={fleetData}
                options={chartOptions({ stacked: true, horizontal: true })}
              />
            </div>
          </Card>
          <Card title="Dispatches — last 7 days">
            <div className="am-chart">
              <Bar data={trendData} options={chartOptions()} />
            </div>
          </Card>
          <Card
            title="Approved expense: estimate vs actual"
            extra={viewAll("Transport expenses", "expenses", expenses)}
          >
            <div className="am-chart">
              <Bar data={expenseData} options={chartOptions({ money: true })} />
            </div>
          </Card>
        </div>

        {/* WORK TABLE */}
        <Card
          className="am-gap"
          title="Tasks, maintenance, purchase & outward material"
          extra={
            <Segmented
              value={workTab}
              onChange={setWorkTab}
              options={[
                { value: "Tasks", label: `Tasks (${tasks.length})` },
                {
                  value: "Maintenance",
                  label: `Maintenance (${work.filter((w) => w.module === "Maintenance").length})`,
                },
                {
                  value: "Purchase",
                  label: `Purchase (${work.filter((w) => w.module === "Purchase").length})`,
                },
                { value: "Outward", label: `Outward (${outward.length})` },
              ]}
            />
          }
        >
          <Table
            size="middle"
            rowKey="id"
            columns={toTableColumns("work")}
            dataSource={workRows}
            pagination={false}
            scroll={{ x: "max-content" }}
          />
          {viewAll(`${workTab} report`, "work", workRows)}
        </Card>

        <div className="am-note">
          <CheckCircleOutlined /> Acknowledging an alert does not close it —
          closure needs completed action and verification.
        </div>

        {/* DRILL-DOWN */}
        <Modal
          open={!!drill}
          title={drill?.title}
          onCancel={() => setDrill(null)}
          footer={null}
          width={1150}
          centered
        >
          {drill && (
            <>
              <div className="am-top" style={{ marginBottom: 12 }}>
                <Input
                  allowClear
                  prefix={<SearchOutlined />}
                  placeholder="Search records"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ maxWidth: 280 }}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <Button
                    icon={<FileExcelOutlined />}
                    disabled={!drillRows.length}
                    onClick={() => exportExcel({ ...drill, rows: drillRows })}
                  >
                    Excel
                  </Button>
                  <Button
                    icon={<FilePdfOutlined />}
                    disabled={!drillRows.length}
                    onClick={() => exportPDF({ ...drill, rows: drillRows })}
                  >
                    PDF
                  </Button>
                </div>
              </div>
              <Table
                size="small"
                rowKey="id"
                columns={toTableColumns(drill.type)}
                dataSource={drillRows}
                pagination={{ pageSize: 8, hideOnSinglePage: true }}
                scroll={{ x: "max-content" }}
              />
            </>
          )}
        </Modal>
      </div>
    </ConfigProvider>
  );
};

export default AdminDashboard;
