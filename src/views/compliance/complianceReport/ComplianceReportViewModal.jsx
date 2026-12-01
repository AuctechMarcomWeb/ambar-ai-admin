import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  FileSearchOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Expired": "bg-red-100 text-red-700",
  "Within 7 Days": "bg-amber-100 text-amber-700",
  "Within 15 Days": "bg-amber-100 text-amber-700",
  "Within 30 Days": "bg-amber-100 text-amber-700",
  "Within 60 Days": "bg-amber-100 text-amber-700",
  "Within 90 Days": "bg-amber-100 text-amber-700",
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

const ComplianceReportViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "documentId", label: "Document ID", children: show(record.documentId) },
    { key: "documentName", label: "Document Name", children: show(record.documentName) },
    { key: "category", label: "Category", children: show(record.category) },
    { key: "relatedRecord", label: "Related Record", children: show(record.relatedRecord) },
    { key: "facility", label: "Facility", children: show(record.facility) },
    { key: "department", label: "Department", children: show(record.department) },
    { key: "expiryDate", label: "Expiry Date", children: show(record.expiryDate) },
    { key: "daysRemaining", label: "Days Remaining", children: show(record.daysRemaining) },
    { key: "responsibleEmployee", label: "Responsible Employee", children: show(record.responsibleEmployee) },
    { key: "currentReminder", label: "Current Reminder Frequency", children: show(record.currentReminder) },
    { key: "lastReminderSent", label: "Last Reminder Sent", children: show(record.lastReminderSent) },
    { key: "renewalStage", label: "Renewal Stage", children: show(record.renewalStage), span: "filled" },
  ];

  const statusValue = record.expiryWindow;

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
            <FileSearchOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Document Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.documentId) ? record.documentId.join(", ") : record.documentId || "—"}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
            Expiry Window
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

export default ComplianceReportViewModal;
