import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  NodeIndexOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Assigned": "bg-amber-100 text-amber-700",
  "In Transit": "bg-amber-100 text-amber-700",
  "Delivered": "bg-green-100 text-green-700",
  "Delayed": "bg-red-100 text-red-700",
  "Returned": "bg-green-100 text-green-700",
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

const TripViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "dispatchRef", label: "Dispatch ID", children: renderSelect(record.dispatchRef) },
    { key: "vehicleNumber", label: "Vehicle", children: renderSelect(record.vehicleNumber) },
    { key: "driverName", label: "Driver", children: renderSelect(record.driverName) },
    { key: "customer", label: "Customer", children: renderSelect(record.customer) },
    { key: "route", label: "Route", children: renderSelect(record.route) },
    { key: "departureTime", label: "Departure Time", children: show(record.departureTime) },
    { key: "expectedArrivalTime", label: "Expected Arrival Time", children: show(record.expectedArrivalTime) },
    { key: "expectedDeliveryTime", label: "Expected Delivery Time", children: show(record.expectedDeliveryTime) },
    { key: "actualArrivalTime", label: "Actual Arrival Time", children: show(record.actualArrivalTime) },
    { key: "actualDeliveryTime", label: "Actual Delivery Time", children: show(record.actualDeliveryTime) },
    { key: "lastStatusUpdate", label: "Last Status Update", children: show(record.lastStatusUpdate) },
    { key: "updateSource", label: "Update Source", children: renderSelect(record.updateSource) },
    { key: "delayReason", label: "Delay Reason", children: show(record.delayReason), span: "filled" },
    { key: "followUpNotes", label: "Follow-up Notes", children: show(record.followUpNotes), span: "filled" },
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
            <NodeIndexOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Trip Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.vehicleNumber) ? record.vehicleNumber.join(", ") : record.vehicleNumber || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.tripId}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
            Trip Status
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

export default TripViewModal;
