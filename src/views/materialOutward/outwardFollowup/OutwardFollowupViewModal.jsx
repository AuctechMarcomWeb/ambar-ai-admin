import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  CommentOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "At Vendor": "bg-amber-100 text-amber-700",
  "Under Repair": "bg-amber-100 text-amber-700",
  "Ready for Dispatch": "bg-amber-100 text-amber-700",
  "Delayed": "bg-red-100 text-red-700",
  "Partially Returned": "bg-amber-100 text-amber-700",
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

const OutwardFollowupViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "outwardRef", label: "Outward Tracking ID", children: renderSelect(record.outwardRef) },
    { key: "followUpDate", label: "Follow-up Date", children: show(record.followUpDate) },
    { key: "vendorUpdate", label: "Vendor Update", children: show(record.vendorUpdate), span: "filled" },
    { key: "followUpComments", label: "Follow-up Comments", children: show(record.followUpComments), span: "filled" },
    { key: "revisedReturnDate", label: "Revised Return Date", children: show(record.revisedReturnDate) },
    { key: "revisionReason", label: "Revised Date Reason", children: show(record.revisionReason), span: "filled" },
    { key: "returnedSoFar", label: "Quantity Returned So Far", children: show(record.returnedSoFar) },
    { key: "outstandingQuantity", label: "Outstanding Quantity", children: show(record.outstandingQuantity) },
    { key: "followedUpBy", label: "Followed Up By", children: renderSelect(record.followedUpBy), span: "filled" },
  ];

  const statusValue = record.currentStatus;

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
            <CommentOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Follow-up Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.outwardRef) ? record.outwardRef.join(", ") : record.outwardRef || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.followupId}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
            Current Status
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

export default OutwardFollowupViewModal;
