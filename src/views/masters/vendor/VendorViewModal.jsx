import React from "react";
import { Modal, Descriptions, Button, Divider } from "antd";
import { ToolOutlined } from "@ant-design/icons";
import { authorItems } from "../../../utils/authors";

const DESC_STYLES = {
  label: { width: 180, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

const show = (val) =>
  val === undefined || val === null || val === ""
    ? <span style={{ color: "#9ca3af" }}>—</span>
    : String(val);

const VendorViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  const isActive = record.status === "ACTIVE";

  const basicItems = [
    { key: "vendorCode",      label: "Vendor Code",      children: show(record.vendorCode) },
    { key: "vendorName",      label: "Vendor Name",      children: show(record.vendorName) },
    { key: "vendorType",      label: "Vendor Type",      children: show(record.vendorType) },
    { key: "serviceCategory", label: "Service Category", children: show(record.serviceCategory) },
    { key: "contactPerson",   label: "Contact Person",   children: show(record.contactPerson) },
    { key: "mobileNumber",    label: "Mobile Number",    children: show(record.mobileNumber) },
    { key: "email",           label: "Email",            children: show(record.email) },
    { key: "gstNumber",       label: "GST Number",       children: show(record.gstNumber) },
    { key: "panNumber",       label: "PAN Number",       children: show(record.panNumber) },
    { key: "paymentTerms",    label: "Payment Terms",    children: show(record.paymentTerms) },
    {
      key: "status", label: "Status",
      children: (
        <span className={`inline-flex min-w-[80px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    { key: "address", label: "Address", children: show(record.address), span: 2 },
    ...authorItems(record),
  ];

  const bankItems = [
    { key: "bankName",      label: "Bank Name",      children: show(record.bankName) },
    { key: "accountNumber", label: "Account Number", children: show(record.accountNumber) },
    { key: "ifscCode",      label: "IFSC Code",      children: show(record.ifscCode) },
    { key: "branchName",    label: "Branch Name",    children: show(record.branchName) },
  ];

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={800}
      centered
      destroyOnHidden
      footer={[<Button key="close" type="primary" onClick={onClose}>Close</Button>]}
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "75vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      {/* Header */}
      <div className="mb-4 mt-2 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-100 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fdf6e7] text-2xl text-[#c89a3d]">
            <ToolOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Vendor Details</div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">{record.vendorName || "—"}</div>
            <div className="text-[13px] text-slate-400">
              {record.vendorCode} · {record.vendorType} {record.serviceCategory ? `· ${record.serviceCategory}` : ""}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Status</div>
          <span className={`inline-flex min-w-[90px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
            {isActive ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <Descriptions
        title={<span className="text-[13px] font-bold text-gray-800">Basic Details</span>}
        bordered size="small"
        column={{ xs: 1, sm: 1, md: 2, lg: 2 }}
        items={basicItems}
        styles={DESC_STYLES}
      />

      <Divider style={{ margin: "16px 0 8px" }} />

      <Descriptions
        title={<span className="text-[13px] font-bold text-gray-800">Bank Details</span>}
        bordered size="small"
        column={{ xs: 1, sm: 1, md: 2, lg: 2 }}
        items={bankItems}
        styles={DESC_STYLES}
      />
    </Modal>
  );
};

export default VendorViewModal;
