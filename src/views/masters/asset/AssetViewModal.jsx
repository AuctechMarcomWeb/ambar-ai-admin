import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  SettingOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Active": "bg-green-100 text-green-700",
  "Under Maintenance": "bg-amber-100 text-amber-700",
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

const renderAmount = (value) =>
  isEmpty(value) ? show(value) : `₹ ${Number(value).toLocaleString("en-IN")}`;

const AssetViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "assetName", label: "Asset Name", children: show(record.assetName) },
    { key: "assetCode", label: "Asset Code", children: show(record.assetCode) },
    { key: "assetCategory", label: "Asset Category", children: renderSelect(record.assetCategory) },
    { key: "assetType", label: "Asset Type", children: renderSelect(record.assetType) },
    { key: "serialNumber", label: "Serial Number", children: show(record.serialNumber) },
    { key: "manufacturer", label: "Manufacturer", children: show(record.manufacturer) },
    { key: "modelNumber", label: "Model Number", children: show(record.modelNumber) },
    { key: "purchaseDate", label: "Purchase Date", children: show(record.purchaseDate) },
    { key: "purchaseValue", label: "Purchase Value", children: renderAmount(record.purchaseValue) },
    { key: "warrantyExpiry", label: "Warranty Expiry", children: show(record.warrantyExpiry) },
    { key: "department", label: "Department", children: renderSelect(record.department) },
    { key: "facility", label: "Facility", children: renderSelect(record.facility) },
    { key: "location", label: "Location", children: show(record.location) },
    { key: "responsibleEmployee", label: "Responsible Employee", children: renderSelect(record.responsibleEmployee) },
    { key: "maintenanceFrequency", label: "Maintenance Frequency", children: renderSelect(record.maintenanceFrequency) },
    { key: "lastMaintenanceDate", label: "Last Maintenance Date", children: show(record.lastMaintenanceDate) },
    { key: "nextMaintenanceDate", label: "Next Maintenance Date", children: show(record.nextMaintenanceDate), span: "filled" },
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
            <SettingOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Asset Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.assetName) ? record.assetName.join(", ") : record.assetName || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.assetId}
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

export default AssetViewModal;
