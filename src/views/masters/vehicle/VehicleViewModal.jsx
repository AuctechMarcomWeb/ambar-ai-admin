import React from "react";
import { Modal, Descriptions, Button, Divider, Tag } from "antd";
import { CarOutlined } from "@ant-design/icons";
import { authorItems } from "../../../Utils/authors";

const DESC_STYLES = {
  label: { width: 200, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

const show = (val) =>
  val === undefined || val === null || val === ""
    ? <span style={{ color: "#9ca3af" }}>—</span>
    : String(val);

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "—";

const AVAIL_LABELS = {
  AVAILABLE:"Available", ON_TRIP:"On Trip", LOADING:"Loading",
  UNLOADING:"Unloading", UNDER_MAINTENANCE:"Under Maintenance", NOT_AVAILABLE:"Not Available",
};
const AVAIL_COLORS = {
  AVAILABLE:"green", ON_TRIP:"blue", LOADING:"gold",
  UNLOADING:"orange", UNDER_MAINTENANCE:"warning", NOT_AVAILABLE:"red",
};
const OP_LABELS  = { ACTIVE:"Active", UNDER_MAINTENANCE:"Under Maintenance", INACTIVE:"Inactive" };
const OP_COLORS  = { ACTIVE:"green", UNDER_MAINTENANCE:"orange", INACTIVE:"red" };

const VehicleViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  const vehicleItems = [
    { key: "vehicleId",          label: "Vehicle ID",          children: show(record.vehicleId) },
    { key: "registrationNumber", label: "Registration No.",    children: show(record.registrationNumber) },
    { key: "vehicleType",        label: "Vehicle Type",        children: show(record.vehicleType) },
    { key: "make",               label: "Make / Brand",        children: show(record.make) },
    { key: "model",              label: "Model",               children: show(record.model) },
    { key: "manufacturingYear",  label: "Manufacturing Year",  children: show(record.manufacturingYear) },
    { key: "fuelType",           label: "Fuel Type",           children: show(record.fuelType) },
    { key: "bodyType",           label: "Body Type",           children: show(record.bodyType) },
    { key: "vehicleCapacity",    label: "Capacity",            children: record.vehicleCapacity ? `${record.vehicleCapacity} ${record.capacityUnit || ""}` : "—" },
    { key: "chassisNumber",      label: "Chassis Number",      children: show(record.chassisNumber) },
    { key: "engineNumber",       label: "Engine Number",       children: show(record.engineNumber) },
    ...authorItems(record),
  ];

  const ownershipItems = [
    { key: "ownershipType",    label: "Ownership Type",    children: show(record.ownershipType) },
    { key: "ownerTransporter", label: "Owner/Transporter", children: show(record.ownerTransporter) },
    // Private vehicle: pre-selected at gate entry (outward customer / inward supplier)
    { key: "customer",         label: "Customer",          children: record.customer ? `${record.customer.partyName}${record.customer.partyCode ? ` (${record.customer.partyCode})` : ""}` : "—" },
    { key: "supplier",         label: "Supplier",          children: record.supplier ? `${record.supplier.vendorName}${record.supplier.vendorCode ? ` (${record.supplier.vendorCode})` : ""}` : "—" },
    { key: "assignedDriver",   label: "Assigned Driver",   children: show(record.assignedDriver) },
    { key: "department",       label: "Department",        children: record.department?.departmentName || "—" },
    { key: "facility",         label: "Facility",          children: record.facility?.locationName || "—" },
  ];

  const availabilityItems = [
    {
      key: "currentAvailability", label: "Current Availability",
      children: <Tag color={AVAIL_COLORS[record.currentAvailability] || "default"}>{AVAIL_LABELS[record.currentAvailability] || record.currentAvailability || "—"}</Tag>,
    },
    { key: "odometerReading", label: "Odometer (KM)", children: record.odometerReading ? `${record.odometerReading} KM` : "—" },
    { key: "lastServiceDate", label: "Last Service",  children: fmtDate(record.lastServiceDate) },
    { key: "nextServiceDue",  label: "Next Service",  children: fmtDate(record.nextServiceDue) },
    { key: "gpsEnabled",      label: "GPS Enabled",   children: record.gpsEnabled ? "Yes" : "No" },
    { key: "gpsDeviceId",     label: "GPS Device ID", children: show(record.gpsDeviceId) },
  ];

  const complianceItems = [
    { key: "rcNumber",           label: "RC Number",         children: show(record.rcNumber) },
    { key: "rcExpiry",           label: "RC Expiry",         children: fmtDate(record.rcExpiry) },
    { key: "insurancePolicyNo",  label: "Insurance Policy",  children: show(record.insurancePolicyNo) },
    { key: "insuranceCompany",   label: "Insurance Company", children: show(record.insuranceCompany) },
    { key: "insuranceExpiry",    label: "Insurance Expiry",  children: fmtDate(record.insuranceExpiry) },
    { key: "fitnessExpiry",      label: "Fitness Expiry",    children: fmtDate(record.fitnessExpiry) },
    { key: "permitType",         label: "Permit Type",       children: show(record.permitType) },
    { key: "permitNumber",       label: "Permit Number",     children: show(record.permitNumber) },
    { key: "permitExpiry",       label: "Permit Expiry",     children: fmtDate(record.permitExpiry) },
    { key: "pucExpiry",          label: "PUC Expiry",        children: fmtDate(record.pucExpiry) },
    { key: "complianceDocuments",label: "Documents Link",    children: record.complianceDocuments
        ? <a href={record.complianceDocuments} target="_blank" rel="noreferrer">{record.complianceDocuments}</a>
        : "—", span: 2 },
  ];

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={900}
      centered
      destroyOnHidden
      footer={[<Button key="close" type="primary" onClick={onClose}>Close</Button>]}
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "80vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      {/* Header */}
      <div className="mb-4 mt-2 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-100 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fdf6e7] text-2xl text-[#c89a3d]">
            <CarOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Vehicle Details</div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">{record.registrationNumber || "—"}</div>
            <div className="text-[13px] text-slate-400">
              {record.vehicleId} · {record.vehicleType} {record.make ? `· ${record.make}` : ""}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div>
            <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 text-right">Operational</div>
            <Tag color={OP_COLORS[record.operationalStatus] || "default"}>{OP_LABELS[record.operationalStatus] || record.operationalStatus}</Tag>
          </div>
          <div>
            <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 text-right">Availability</div>
            <Tag color={AVAIL_COLORS[record.currentAvailability] || "default"}>{AVAIL_LABELS[record.currentAvailability] || record.currentAvailability}</Tag>
          </div>
        </div>
      </div>

      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Vehicle Details</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={vehicleItems} styles={DESC_STYLES} />
      <Divider style={{ margin: "12px 0 8px" }} />
      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Ownership & Assignment</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={ownershipItems} styles={DESC_STYLES} />
      <Divider style={{ margin: "12px 0 8px" }} />
      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Availability & Utilisation</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={availabilityItems} styles={DESC_STYLES} />
      <Divider style={{ margin: "12px 0 8px" }} />
      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Compliance Documents</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={complianceItems} styles={DESC_STYLES} />

      {record.remarks && (
        <>
          <Divider style={{ margin: "12px 0 8px" }} />
          <div className="rounded-lg bg-slate-50 px-4 py-3">
            <div className="text-[11px] font-bold uppercase text-slate-500 mb-1">Remarks</div>
            <div className="text-sm text-gray-700">{record.remarks}</div>
          </div>
        </>
      )}
    </Modal>
  );
};

export default VehicleViewModal;
