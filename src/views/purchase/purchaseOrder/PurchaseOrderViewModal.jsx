import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import { ShoppingCartOutlined, PaperClipOutlined } from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Quotation Received": "bg-amber-100 text-amber-700",
  "Vendor Selected": "bg-amber-100 text-amber-700",
  "PO Approved": "bg-blue-50 text-blue-700",
  "PO Issued": "bg-green-100 text-green-700",
  "Partially Delivered": "bg-amber-100 text-amber-700",
  Delivered: "bg-green-100 text-green-700",
  Overdue: "bg-red-100 text-red-700",
};

const DESC_STYLES = {
  label: {
    width: 200,
    fontWeight: 600,
    color: "#475569",
    background: "#f8fafc",
  },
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
        <Tag
          key={name}
          icon={<PaperClipOutlined />}
          className="!mb-1 !rounded-full"
        >
          {name}
        </Tag>
      ))
  );

const renderAmount = (value) =>
  isEmpty(value) ? show(value) : `₹ ${Number(value).toLocaleString("en-IN")}`;

const PurchaseOrderViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    {
      key: "requestRef",
      label: "Request ID",
      children: renderSelect(record.requestRef),
    },
    { key: "vendor", label: "Vendor", children: renderSelect(record.vendor) },
    {
      key: "quotationNumber",
      label: "Quotation Number",
      children: show(record.quotationNumber),
    },
    {
      key: "quotationAmount",
      label: "Quotation Amount",
      children: renderAmount(record.quotationAmount),
    },
    {
      key: "quotationFile",
      label: "Quotation",
      children: renderFiles(record.quotationFile),
    },
    {
      key: "comparisonRemarks",
      label: "Selection / Comparison Remarks",
      children: show(record.comparisonRemarks),
      span: "filled",
    },
    {
      key: "purchaseApprovedBy",
      label: "Purchase Approved By",
      children: renderSelect(record.purchaseApprovedBy),
    },
    { key: "poNumber", label: "PO Number", children: show(record.poNumber) },
    { key: "poDate", label: "PO Date", children: show(record.poDate) },
    {
      key: "poAmount",
      label: "PO Amount",
      children: renderAmount(record.poAmount),
    },
    {
      key: "poAttachment",
      label: "PO Attachment",
      children: renderFiles(record.poAttachment),
    },
    {
      key: "expectedDeliveryDate",
      label: "Expected Delivery Date",
      children: show(record.expectedDeliveryDate),
    },
    {
      key: "followUpNotes",
      label: "Follow-up History",
      children: show(record.followUpNotes),
      span: "filled",
    },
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
            <ShoppingCartOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Purchase Order Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.vendor)
                ? record.vendor.join(", ")
                : record.vendor || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.poId}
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
        title={
          <span className="text-[13px] font-bold text-gray-800">
            Basic Details
          </span>
        }
        bordered
        size="small"
        column={{ xs: 1, sm: 1, md: 2, lg: 2, xl: 2, xxl: 2 }}
        items={section1Items}
        styles={DESC_STYLES}
      />
    </Modal>
  );
};

export default PurchaseOrderViewModal;
