import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  RiseOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "On Track": "bg-green-100 text-green-700",
  "Needs Attention": "bg-red-100 text-red-700",
  "Critical": "bg-red-100 text-red-700",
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

const PerformanceReportViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "employeeName", label: "Employee Name", children: show(record.employeeName) },
    { key: "department", label: "Department", children: renderSelect(record.department) },
    { key: "assignedTasks", label: "Assigned Tasks", children: show(record.assignedTasks) },
    { key: "completedTasks", label: "Completed Tasks", children: show(record.completedTasks) },
    { key: "onTimeRate", label: "On-Time Completion (%)", children: show(record.onTimeRate) },
    { key: "pendingTasks", label: "Pending Tasks", children: show(record.pendingTasks) },
    { key: "overdueTasks", label: "Overdue Tasks", children: show(record.overdueTasks) },
    { key: "repeatedDelays", label: "Repeated Delays", children: show(record.repeatedDelays) },
    { key: "lastVerification", label: "Last Verification", children: show(record.lastVerification) },
    { key: "reviewRemarks", label: "Human Review Remarks", children: show(record.reviewRemarks), span: "filled" },
  ];

  const statusValue = record.performanceStatus;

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
            <RiseOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Employee Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.employeeName) ? record.employeeName.join(", ") : record.employeeName || "—"}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
            Performance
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

export default PerformanceReportViewModal;
