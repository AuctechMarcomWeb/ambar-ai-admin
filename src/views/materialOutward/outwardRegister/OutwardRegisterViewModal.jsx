import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  ExportOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Sent": "bg-green-100 text-green-700",
  "At Vendor": "bg-amber-100 text-amber-700",
  "Partially Returned": "bg-amber-100 text-amber-700",
  "Returned": "bg-green-100 text-green-700",
  "Closed": "bg-green-100 text-green-700",
  "Overdue": "bg-red-100 text-red-700",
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

const renderAmount = (value) =>
  isEmpty(value) ? show(value) : `₹ ${Number(value).toLocaleString("en-IN")}`;

const OutwardRegisterViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "materialName", label: "Material / Part Name", children: show(record.materialName) },
    { key: "specifications", label: "Specifications", children: show(record.specifications), span: "filled" },
    { key: "quantity", label: "Quantity", children: show(record.quantity) },
    { key: "serialNumber", label: "Serial Number", children: show(record.serialNumber) },
    { key: "photos", label: "Photographs", children: renderFiles(record.photos), span: "filled" },
    { key: "purpose", label: "Purpose", children: renderSelect(record.purpose) },
    { key: "originFacility", label: "Origin Facility", children: renderSelect(record.originFacility) },
    { key: "originDepartment", label: "Origin Department", children: renderSelect(record.originDepartment) },
    { key: "vendor", label: "Vendor / Service Provider", children: renderSelect(record.vendor) },
    { key: "responsibleEmployee", label: "Responsible Employee", children: renderSelect(record.responsibleEmployee) },
    { key: "approver", label: "Approver", children: renderSelect(record.approver) },
    { key: "challanNumber", label: "Challan / Gate Pass No.", children: show(record.challanNumber) },
    { key: "outwardDate", label: "Outward Date", children: show(record.outwardDate) },
    { key: "expectedReturnDate", label: "Expected Return Date", children: show(record.expectedReturnDate) },
    { key: "estimatedCharges", label: "Estimated Charges", children: renderAmount(record.estimatedCharges) },
    { key: "supportingDocs", label: "Supporting Documents", children: renderFiles(record.supportingDocs), span: "filled" },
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
            <ExportOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Outward Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.materialName) ? record.materialName.join(", ") : record.materialName || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.trackingId}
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
        />
    </Modal>
  );
};

export default OutwardRegisterViewModal;
