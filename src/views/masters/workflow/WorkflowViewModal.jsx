import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  BranchesOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Active": "bg-green-100 text-green-700",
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

const WorkflowViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "workflowName", label: "Workflow Name", children: show(record.workflowName) },
    { key: "workflowCode", label: "Workflow Code", children: show(record.workflowCode) },
    { key: "module", label: "Module", children: renderSelect(record.module) },
    { key: "workflowType", label: "Workflow Type", children: renderSelect(record.workflowType) },
    { key: "department", label: "Department", children: renderSelect(record.department) },
    { key: "requesterRole", label: "Requester Role", children: renderSelect(record.requesterRole) },
    { key: "approvalLevel", label: "Approval Level", children: show(record.approvalLevel) },
    { key: "approverRole", label: "Approver Role", children: renderSelect(record.approverRole) },
    { key: "approverEmployee", label: "Approver Employee", children: renderSelect(record.approverEmployee) },
    { key: "approvalSequence", label: "Approval Sequence", children: show(record.approvalSequence) },
    { key: "slaTimeLimit", label: "SLA / Time Limit (Hours)", children: show(record.slaTimeLimit) },
    { key: "rejectionAllowed", label: "Rejection Allowed", children: renderYesNo(record.rejectionAllowed) },
    { key: "escalationRule", label: "Escalation Rule", children: renderSelect(record.escalationRule), span: "filled" },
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
            <BranchesOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Workflow Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.workflowName) ? record.workflowName.join(", ") : record.workflowName || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.workflowId}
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

export default WorkflowViewModal;
