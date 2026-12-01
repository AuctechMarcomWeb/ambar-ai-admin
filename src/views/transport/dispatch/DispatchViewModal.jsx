import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  SendOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Pending": "bg-amber-100 text-amber-700",
  "Released": "bg-green-100 text-green-700",
  "Completed": "bg-green-100 text-green-700",
  "Cancelled": "bg-red-100 text-red-700",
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

const DispatchViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "orderNumber", label: "Order Number", children: show(record.orderNumber) },
    { key: "orderDate", label: "Order Date", children: show(record.orderDate) },
    { key: "customer", label: "Customer", children: renderSelect(record.customer) },
    { key: "materialDescription", label: "Material Description", children: show(record.materialDescription), span: "filled" },
    { key: "quantity", label: "Quantity", children: show(record.quantity) },
    { key: "unit", label: "Unit", children: renderSelect(record.unit) },
    { key: "weightKg", label: "Weight (KG)", children: show(record.weightKg) },
    { key: "destination", label: "Destination", children: show(record.destination) },
    { key: "deliverySchedule", label: "Delivery Schedule", children: show(record.deliverySchedule) },
    { key: "vehicleNumber", label: "Vehicle", children: renderSelect(record.vehicleNumber) },
    { key: "driverName", label: "Driver", children: renderSelect(record.driverName) },
    { key: "transporter", label: "Transporter", children: renderSelect(record.transporter) },
    { key: "plannedDispatchTime", label: "Planned Dispatch Time", children: show(record.plannedDispatchTime) },
    { key: "actualDispatchTime", label: "Actual Dispatch Time", children: show(record.actualDispatchTime), span: "filled" },
  ];

  // Documents
  const section2Items = [
    { key: "invoiceNumber", label: "Invoice Number", children: show(record.invoiceNumber) },
    { key: "invoiceFile", label: "Invoice", children: renderFiles(record.invoiceFile) },
    { key: "challanNumber", label: "Delivery Challan Number", children: show(record.challanNumber) },
    { key: "challanFile", label: "Delivery Challan", children: renderFiles(record.challanFile) },
    { key: "ewayBillNumber", label: "E-Way Bill Number", children: show(record.ewayBillNumber) },
    { key: "ewayBillFile", label: "E-Way Bill", children: renderFiles(record.ewayBillFile) },
    { key: "verifiedBy", label: "Dispatch Verified By", children: renderSelect(record.verifiedBy) },
    { key: "releasedBy", label: "Release Authorised By", children: renderSelect(record.releasedBy), span: "filled" },
  ];

  const statusValue = record.status;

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
            <SendOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Dispatch Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.orderNumber) ? record.orderNumber.join(", ") : record.orderNumber || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.dispatchId}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
            Status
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
        <Descriptions
          title={<span className="text-[13px] font-bold text-gray-800">Basic Details</span>}
          bordered
          size="small"
          column={{ xs: 1, sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}
          items={section1Items}
          styles={DESC_STYLES}
          style={{ marginBottom: 16 }}
        />

        <Descriptions
          title={<span className="text-[13px] font-bold text-gray-800">Documents</span>}
          bordered
          size="small"
          column={{ xs: 1, sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}
          items={section2Items}
          styles={DESC_STYLES}
        />
    </Modal>
  );
};

export default DispatchViewModal;
