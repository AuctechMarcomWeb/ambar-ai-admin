import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  ToolOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Raised": "bg-amber-100 text-amber-700",
  "Stock Checked": "bg-amber-100 text-amber-700",
  "Technical Verification": "bg-amber-100 text-amber-700",
  "Approved": "bg-green-100 text-green-700",
  "Rejected": "bg-red-100 text-red-700",
  "Clarification Required": "bg-amber-100 text-amber-700",
  "Emergency Approved": "bg-green-100 text-green-700",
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

const PurchaseRequestViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "requestType", label: "Request Type", children: renderSelect(record.requestType) },
    { key: "linkedAsset", label: "Machine / Asset", children: renderSelect(record.linkedAsset) },
    { key: "department", label: "Department", children: renderSelect(record.department) },
    { key: "location", label: "Location", children: renderSelect(record.location) },
    { key: "itemSpecification", label: "Item / Specification", children: show(record.itemSpecification), span: "filled" },
    { key: "quantity", label: "Quantity", children: show(record.quantity) },
    { key: "unit", label: "Unit", children: renderSelect(record.unit) },
    { key: "urgency", label: "Urgency", children: renderSelect(record.urgency) },
    { key: "reason", label: "Reason", children: show(record.reason), span: "filled" },
    { key: "requiredDate", label: "Required Date", children: show(record.requiredDate) },
    { key: "attachments", label: "Photographs / Drawings / Documents", children: renderFiles(record.attachments), span: "filled" },
    { key: "requestedBy", label: "Requested By", children: renderSelect(record.requestedBy) },
    { key: "approvingSenior", label: "Approving Senior", children: renderSelect(record.approvingSenior) },
    { key: "stockAvailability", label: "Stock Availability Check", children: renderSelect(record.stockAvailability) },
    { key: "technicalVerification", label: "HOD Technical Verification Remarks", children: show(record.technicalVerification), span: "filled" },
    { key: "assignedTo", label: "Assigned To", children: renderSelect(record.assignedTo) },
    { key: "targetActionDate", label: "Target Action Date", children: show(record.targetActionDate), span: "filled" },
  ];

  const statusValue = record.stage;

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
            <ToolOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Request Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.requestType) ? record.requestType.join(", ") : record.requestType || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.requestId}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
            Stage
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

export default PurchaseRequestViewModal;
