import React from "react";
import { Modal, Descriptions, Button } from "antd";
import { ShopOutlined } from "@ant-design/icons";
import { authorItems } from "../../../Utils/authors";

// Travel time in hours ("4" → "4 hr"); old "04:30" → "4 hr 30 min"
const fmtTravelTime = (v) => {
  const t = String(v ?? "").trim();
  if (/^\d+$/.test(t)) return `${t} hr`;
  const m = t.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return t;
  const h = Number(m[1]), min = Number(m[2]);
  return [h ? `${h} hr` : "", min ? `${min} min` : ""].filter(Boolean).join(" ") || "0 hr";
};

const DESC_STYLES = {
  label: { width: 190, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

const show = (val) =>
  val === undefined || val === null || val === ""
    ? <span style={{ color: "#9ca3af" }}>—</span>
    : String(val);

const PartyViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  const isActive = record.status === "ACTIVE";

  const items = [
    { key: "partyCode",       label: "Party Code",       children: show(record.partyCode) },
    { key: "partyName",       label: "Party Name",       children: show(record.partyName) },
    { key: "contactPerson",   label: "Contact Person",   children: show(record.contactPerson) },
    { key: "mobileNumber",    label: "Mobile Number",    children: show(record.mobileNumber) },
    { key: "email",           label: "Email",            children: show(record.email) },
    { key: "gstNumber",       label: "GST Number",       children: show(record.gstNumber) },
    { key: "panNumber",       label: "PAN Number",       children: show(record.panNumber) },
    { key: "distance",        label: "Distance",         children: show(record.distance) },
    { key: "travelTime",      label: "Travel Time",      children: show(fmtTravelTime(record.travelTime)) },
    {
      key: "status", label: "Status",
      children: (
        <span className={`inline-flex min-w-[80px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    { key: "state",   label: "State",   children: show(record.state) },
    { key: "city",    label: "City",    children: show(record.city) },
    { key: "pincode", label: "Pincode", children: show(record.pincode) },
    { key: "billingAddress",  label: "Billing Address",  children: show(record.billingAddress),  span: 2 },
    { key: "shippingAddress", label: "Shipping Address", children: show(record.shippingAddress), span: 2 },
    {
      key: "privateVehicles", label: "Private Vehicles", span: 2,
      children: (record.privateVehicles || []).length ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {record.privateVehicles.map((v) => (
            <span key={v.id} className="rounded-md bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
              {v.registrationNumber}{v.vehicleType ? ` · ${v.vehicleType}` : ""}
            </span>
          ))}
        </div>
      ) : show(null),
    },
    {
      key: "createdAt", label: "Created At",
      children: record.createdAt ? new Date(record.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "—",
    },
    ...authorItems(record),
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
            <ShopOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Customer Details</div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">{record.partyName || "—"}</div>
            <div className="text-[13px] text-slate-400">{record.partyCode} · {record.mobileNumber}</div>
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
        title={<span className="text-[13px] font-bold text-gray-800">Customer Information</span>}
        bordered size="small"
        column={{ xs: 1, sm: 1, md: 2, lg: 2 }}
        items={items}
        styles={DESC_STYLES}
      />
    </Modal>
  );
};

export default PartyViewModal;
