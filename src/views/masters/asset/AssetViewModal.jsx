import React from "react";
import { Modal, Descriptions, Button } from "antd";
import { SettingOutlined } from "@ant-design/icons";

const DESC_STYLES = {
  label: { width: 200, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

const show = (val) =>
  val === undefined || val === null || val === ""
    ? <span style={{ color: "#9ca3af" }}>—</span>
    : String(val);

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "—";
const fmtAmt  = (v) => v !== null && v !== undefined ? `₹ ${Number(v).toLocaleString("en-IN")}` : "—";

const STATUS_MAP = {
  ACTIVE:            { label: "Active",            cls: "bg-green-100 text-green-700" },
  UNDER_MAINTENANCE: { label: "Under Maintenance", cls: "bg-amber-100 text-amber-700" },
  INACTIVE:          { label: "Inactive",          cls: "bg-red-100 text-red-700" },
};

const AssetViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  const statusInfo = STATUS_MAP[record.status] || { label: record.status, cls: "bg-gray-100 text-gray-700" };

  const items = [
    { key: "assetId",    label: "Asset ID",    children: show(record.assetId) },
    { key: "assetName",  label: "Asset Name",  children: show(record.assetName) },
    { key: "assetCode",  label: "Asset Code",  children: show(record.assetCode) },
    { key: "category",   label: "Category",    children: record.assetCategory?.categoryName || "—" },
    { key: "facility",   label: "Facility",    children: record.facility?.locationName || "—" },
    { key: "department", label: "Department",  children: record.department?.departmentName || "—" },
    { key: "serial",     label: "Serial No.",  children: show(record.serialNumber) },
    { key: "mfr",        label: "Manufacturer",children: show(record.manufacturer) },
    { key: "model",      label: "Model No.",   children: show(record.modelNumber) },
    { key: "purchDate",  label: "Purchase Date",  children: fmtDate(record.purchaseDate) },
    { key: "purchVal",   label: "Purchase Value", children: fmtAmt(record.purchaseValue) },
    { key: "warranty",   label: "Warranty Expiry",children: fmtDate(record.warrantyExpiry) },
    { key: "location",   label: "Physical Location", children: show(record.location) },
    { key: "lastMaint",  label: "Last Maintenance",  children: fmtDate(record.lastMaintenanceDate) },
    { key: "nextMaint",  label: "Next Maintenance",  children: fmtDate(record.nextMaintenanceDate) },
    {
      key: "status",
      label: "Status",
      children: (
        <span className={`inline-flex min-w-[100px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${statusInfo.cls}`}>
          {statusInfo.label}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Created At",
      children: record.createdAt
        ? new Date(record.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
        : "—",
    },
  ];

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={900}
      centered
      destroyOnHidden
      footer={[<Button key="close" type="primary" onClick={onClose}>Close</Button>]}
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "80vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      {/* Header */}
      <div className="mb-4 mt-2 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-100 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fdf6e7] text-2xl text-[#c89a3d]">
            <SettingOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Asset Details</div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">{record.assetName || "—"}</div>
            <div className="text-[13px] text-slate-400">
              {record.assetId} · {record.assetCode} · {record.assetCategory?.categoryName || ""}
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Status</div>
          <span className={`inline-flex min-w-[110px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${statusInfo.cls}`}>
            {statusInfo.label}
          </span>
        </div>
      </div>

      <Descriptions
        title={<span className="text-[13px] font-bold text-gray-800">Asset Information</span>}
        bordered
        size="small"
        column={{ xs: 1, sm: 1, md: 2, lg: 2 }}
        items={items}
        styles={DESC_STYLES}
      />
    </Modal>
  );
};

export default AssetViewModal;
