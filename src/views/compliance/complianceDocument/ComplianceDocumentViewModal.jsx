import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  SafetyCertificateOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Valid": "bg-green-100 text-green-700",
  "Expiring Soon": "bg-amber-100 text-amber-700",
  "Expired": "bg-red-100 text-red-700",
  "Renewal In Progress": "bg-amber-100 text-amber-700",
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

const renderTags = (value) =>
  isEmpty(value)
    ? show(value)
    : (Array.isArray(value) ? value : [value]).map((item) => (
        <Tag key={item} color="blue" className="!mb-1 !rounded-full">
          {item}
        </Tag>
      ));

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

const ComplianceDocumentViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "category", label: "Category", children: renderSelect(record.category) },
    { key: "documentName", label: "Document Name", children: show(record.documentName) },
    { key: "documentNumber", label: "Document Number", children: show(record.documentNumber) },
    { key: "issuingAuthority", label: "Issuing Authority", children: show(record.issuingAuthority) },
    { key: "issueDate", label: "Issue Date", children: show(record.issueDate) },
    { key: "expiryDate", label: "Expiry / Due Date", children: show(record.expiryDate) },
    { key: "remainingValidity", label: "Remaining Validity (Days)", children: show(record.remainingValidity) },
    { key: "relatedTo", label: "Related To", children: renderSelect(record.relatedTo) },
    { key: "relatedRecord", label: "Related Record", children: show(record.relatedRecord) },
    { key: "responsibleEmployee", label: "Responsible Employee", children: renderSelect(record.responsibleEmployee) },
    { key: "reportingSenior", label: "Reporting Senior", children: renderSelect(record.reportingSenior) },
    { key: "designatedDirectors", label: "Designated Directors", children: renderTags(record.designatedDirectors) },
    { key: "certificate", label: "Certificate", children: renderFiles(record.certificate) },
    { key: "supportingDocs", label: "Supporting Attachments", children: renderFiles(record.supportingDocs), span: "filled" },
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
            <SafetyCertificateOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Document Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.documentName) ? record.documentName.join(", ") : record.documentName || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.documentId}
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

export default ComplianceDocumentViewModal;
