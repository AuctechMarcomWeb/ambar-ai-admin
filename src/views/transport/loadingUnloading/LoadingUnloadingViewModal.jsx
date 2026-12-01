import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  ContainerOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Scheduled": "bg-amber-100 text-amber-700",
  "In Progress": "bg-amber-100 text-amber-700",
  "Completed": "bg-green-100 text-green-700",
  "Delayed": "bg-red-100 text-red-700",
  "Verified": "bg-green-100 text-green-700",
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

const LoadingUnloadingViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "activityType", label: "Activity Type", children: renderSelect(record.activityType) },
    { key: "vehicleNumber", label: "Vehicle Number", children: renderSelect(record.vehicleNumber) },
    { key: "gateEntryRef", label: "Gate Entry ID", children: show(record.gateEntryRef) },
    { key: "bayLocation", label: "Loading / Unloading Location", children: renderSelect(record.bayLocation) },
    { key: "responsibleEmployee", label: "Responsible Employee", children: renderSelect(record.responsibleEmployee) },
    { key: "team", label: "Team", children: show(record.team) },
    { key: "scheduledStartTime", label: "Scheduled Start Time", children: show(record.scheduledStartTime) },
    { key: "actualStartTime", label: "Actual Start Time", children: show(record.actualStartTime) },
    { key: "actualCompletionTime", label: "Actual Completion Time", children: show(record.actualCompletionTime) },
    { key: "standardTime", label: "Standard Processing Time (Minutes)", children: show(record.standardTime) },
    { key: "waitingTime", label: "Waiting Time", children: show(record.waitingTime) },
    { key: "processingTime", label: "Processing Time", children: show(record.processingTime) },
    { key: "materialDescription", label: "Material Description", children: show(record.materialDescription), span: "filled" },
    { key: "quantity", label: "Quantity", children: show(record.quantity) },
    { key: "unit", label: "Unit", children: renderSelect(record.unit) },
    { key: "weightKg", label: "Weight (KG)", children: show(record.weightKg) },
    { key: "photos", label: "Photographs / Documents", children: renderFiles(record.photos), span: "filled" },
    { key: "delayReason", label: "Delay Reason", children: show(record.delayReason), span: "filled" },
    { key: "delayDepartment", label: "Delay Responsible Department", children: renderSelect(record.delayDepartment) },
    { key: "verifiedBy", label: "Completion Verified By", children: renderSelect(record.verifiedBy), span: "filled" },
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
            <ContainerOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Loading Record Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.activityType) ? record.activityType.join(", ") : record.activityType || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.recordId}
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

export default LoadingUnloadingViewModal;
