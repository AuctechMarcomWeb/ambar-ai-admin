import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  CheckSquareOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Pending": "bg-amber-100 text-amber-700",
  "In Progress": "bg-amber-100 text-amber-700",
  "On Hold": "bg-amber-100 text-amber-700",
  "Submitted": "bg-amber-100 text-amber-700",
  "Closed": "bg-green-100 text-green-700",
  "Reopened": "bg-amber-100 text-amber-700",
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

const TaskViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "title", label: "Task Title", children: show(record.title) },
    { key: "instructions", label: "Instructions", children: show(record.instructions), span: "filled" },
    { key: "priority", label: "Priority", children: renderSelect(record.priority) },
    { key: "deadline", label: "Deadline", children: show(record.deadline) },
    { key: "assignedTo", label: "Assigned To", children: renderSelect(record.assignedTo) },
    { key: "assignedBy", label: "Assigned By", children: renderSelect(record.assignedBy) },
    { key: "department", label: "Department", children: renderSelect(record.department) },
    { key: "expectedDeliverables", label: "Expected Deliverables", children: show(record.expectedDeliverables), span: "filled" },
    { key: "linkedModule", label: "Linked Module", children: renderSelect(record.linkedModule) },
    { key: "linkedRecord", label: "Linked Record ID", children: show(record.linkedRecord) },
    { key: "attachments", label: "Attachments", children: renderFiles(record.attachments), span: "filled" },
    { key: "progressUpdate", label: "Latest Progress Update", children: show(record.progressUpdate), span: "filled" },
    { key: "completionEvidence", label: "Completion Evidence", children: renderFiles(record.completionEvidence) },
    { key: "verifiedBy", label: "Verified By (Senior)", children: renderSelect(record.verifiedBy) },
    { key: "verificationRemarks", label: "Verification Remarks", children: show(record.verificationRemarks), span: "filled" },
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
            <CheckSquareOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Task Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.title) ? record.title.join(", ") : record.title || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.taskId}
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

export default TaskViewModal;
