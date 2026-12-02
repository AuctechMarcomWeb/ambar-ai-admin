import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  CarOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Active": "bg-green-100 text-green-700",
  "Under Maintenance": "bg-amber-100 text-amber-700",
  "Inactive": "bg-red-100 text-red-700",
};

const DESC_STYLES = {
  label: { width: 200, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

// ========== VALUE RENDERERS ==========
const isEmpty = (value) =>
  value === undefined ||
  value === null ||
  value === "" ||
  (Array.isArray(value) && value.length === 0);

const show = (value) =>
  isEmpty(value) ? <span className="text-gray-400">—</span> : String(value);

const renderSelect = (value) =>
  isEmpty(value) ? show(value) : <span className="font-medium">{value}</span>;

const renderYesNo = (value) =>
  isEmpty(value) ? (
    show(value)
  ) : (
    <Tag color={value === "Yes" ? "green" : "red"} className="!rounded-full">
      {value}
    </Tag>
  );

const renderFiles = (value) =>
  isEmpty(value) ? (
    <span className="text-gray-400">No file uploaded</span>
  ) : (
    String(value)
      .split(", ")
      .filter(Boolean)
      .map((name) => (
        <Tag key={name} icon={<PaperClipOutlined />} className="!mb-1 !rounded-full">
          {name}
        </Tag>
      ))
  );

const AVAILABILITY_COLORS = {
  Available: "green",
  "On Trip": "blue",
  Loading: "gold",
  Unloading: "gold",
  "Under Maintenance": "orange",
  "Not Available": "red",
};

const renderAvailability = (value) =>
  isEmpty(value) ? (
    show(value)
  ) : (
    <Tag color={AVAILABILITY_COLORS[value] || "default"} className="!rounded-full">
      {value}
    </Tag>
  );

// Expiry date + days left (red = expired, amber = within 30 days)
const renderExpiry = (value) => {
  if (isEmpty(value)) return show(value);
  const days = dayjs(value).startOf("day").diff(dayjs().startOf("day"), "day");
  const color = days < 0 ? "red" : days <= 30 ? "gold" : "green";
  const text = days < 0 ? `Expired ${-days}d ago` : `${days} days left`;
  return (
    <span>
      {value}{" "}
      <Tag color={color} className="!ml-1 !rounded-full">
        {text}
      </Tag>
    </span>
  );
};

const VehicleViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Vehicle Details
  const section1Items = [
    { key: "registrationNumber", label: "Registration Number", children: show(record.registrationNumber) },
    { key: "vehicleType", label: "Vehicle Type", children: renderSelect(record.vehicleType) },
    { key: "make", label: "Make / Brand", children: renderSelect(record.make) },
    { key: "model", label: "Model", children: show(record.model) },
    { key: "manufacturingYear", label: "Manufacturing Year", children: show(record.manufacturingYear) },
    { key: "fuelType", label: "Fuel Type", children: renderSelect(record.fuelType) },
    { key: "bodyType", label: "Body Type", children: renderSelect(record.bodyType) },
    {
      key: "vehicleCapacity",
      label: "Capacity",
      children: isEmpty(record.vehicleCapacity) ? show() : `${record.vehicleCapacity} ${record.capacityUnit || ""}`,
    },
    { key: "chassisNumber", label: "Chassis Number", children: show(record.chassisNumber) },
    { key: "engineNumber", label: "Engine Number", children: show(record.engineNumber) },
    { key: "vehiclePhoto", label: "Vehicle Photo", children: renderFiles(record.vehiclePhoto), span: "filled" },
  ];

  // Ownership & Assignment
  const section2Items = [
    { key: "ownershipType", label: "Ownership Type", children: renderSelect(record.ownershipType) },
    { key: "ownerTransporter", label: "Owner / Transporter", children: renderSelect(record.ownerTransporter) },
    { key: "assignedDriver", label: "Assigned Driver", children: renderSelect(record.assignedDriver) },
    { key: "department", label: "Department", children: renderSelect(record.department) },
    { key: "facility", label: "Facility", children: renderSelect(record.facility), span: "filled" },
  ];

  // Availability & Utilisation
  const section3Items = [
    { key: "currentAvailability", label: "Current Availability", children: renderAvailability(record.currentAvailability) },
    {
      key: "odometerReading",
      label: "Odometer Reading",
      children: isEmpty(record.odometerReading) ? show() : `${Number(record.odometerReading).toLocaleString("en-IN")} KM`,
    },
    { key: "lastTripRef", label: "Last Trip ID", children: show(record.lastTripRef) },
    { key: "tripsThisMonth", label: "Trips This Month", children: show(record.tripsThisMonth) },
    { key: "lastServiceDate", label: "Last Service Date", children: show(record.lastServiceDate) },
    { key: "nextServiceDue", label: "Next Service Due", children: renderExpiry(record.nextServiceDue) },
    { key: "gpsEnabled", label: "GPS Enabled", children: renderYesNo(record.gpsEnabled) },
    { key: "gpsDeviceId", label: "GPS Device ID", children: show(record.gpsDeviceId) },
  ];

  // Compliance Documents
  const section4Items = [
    { key: "rcNumber", label: "RC Number", children: show(record.rcNumber) },
    { key: "rcExpiry", label: "RC Expiry", children: renderExpiry(record.rcExpiry) },
    { key: "insurancePolicyNo", label: "Insurance Policy No.", children: show(record.insurancePolicyNo) },
    { key: "insuranceCompany", label: "Insurance Company", children: show(record.insuranceCompany) },
    { key: "insuranceExpiry", label: "Insurance Expiry", children: renderExpiry(record.insuranceExpiry) },
    { key: "fitnessExpiry", label: "Fitness Expiry", children: renderExpiry(record.fitnessExpiry) },
    { key: "permitType", label: "Permit Type", children: renderSelect(record.permitType) },
    { key: "permitNumber", label: "Permit Number", children: show(record.permitNumber) },
    { key: "permitExpiry", label: "Permit Expiry", children: renderExpiry(record.permitExpiry) },
    { key: "pucExpiry", label: "PUC Expiry", children: renderExpiry(record.pucExpiry) },
    { key: "complianceDocuments", label: "Documents Link", children: show(record.complianceDocuments), span: "filled" },
    { key: "documentFiles", label: "Uploaded Documents", children: renderFiles(record.documentFiles), span: "filled" },
    { key: "remarks", label: "Remarks", children: show(record.remarks), span: "filled" },
  ];

  const statusValue = record.operationalStatus;

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={860}
      centered
      destroyOnHidden
      footer={[
        <Button key="close" type="primary" onClick={onClose}>
          Close
        </Button>,
      ]}
      className="hide-scrollbar"
      styles={{
        body: {
          maxHeight: "75vh",
          overflowY: "auto",
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE & Edge
        },
      }}
    >
      {/* ========== HEADER ========== */}
      <div className="mb-4 mt-2 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-100 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fdf6e7] text-2xl text-[#c89a3d]">
            <CarOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Vehicle Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.registrationNumber) ? record.registrationNumber.join(", ") : record.registrationNumber || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.vehicleId}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
            Operational Status
          </div>
          <span
            className={`inline-flex min-w-[90px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              STATUS_COLORS[statusValue] || "bg-gray-100 text-gray-700"
            }`}
          >
            {statusValue || "—"}
          </span>
        </div>
      </div>

      {/* ========== DETAILS ========== */}
      {[
        ["Vehicle Details", section1Items],
        ["Ownership & Assignment", section2Items],
        ["Availability & Utilisation", section3Items],
        ["Compliance Documents", section4Items],
      ].map(([title, items], index, all) => (
        <Descriptions
          key={title}
          title={<span className="text-[13px] font-bold text-gray-800">{title}</span>}
          bordered
          size="small"
          column={{ xs: 1, sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}
          items={items}
          styles={DESC_STYLES}
          style={index < all.length - 1 ? { marginBottom: 16 } : undefined}
        />
      ))}
    </Modal>
  );
};

export default VehicleViewModal;
