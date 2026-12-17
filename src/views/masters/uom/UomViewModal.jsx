import React from "react";
import { Modal, Descriptions, Button } from "antd";

const DESC_STYLES = {
  label: { width: 160, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

const show = (val) =>
  val === undefined || val === null || val === ""
    ? <span style={{ color: "#9ca3af" }}>—</span>
    : String(val);

const UomViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;
  const isActive = record.status === "ACTIVE";

  const items = [
    { key: "unitId",       label: "Unit ID",      children: show(record.unitId) },
    { key: "unitName",     label: "Unit Name",    children: show(record.unitName) },
    { key: "unitSymbol",   label: "Unit Symbol",  children: <span style={{ fontWeight: 700, fontSize: 16, color: "#2563eb" }}>{record.unitSymbol}</span> },
    { key: "unitCategory", label: "Category",     children: show(record.unitCategory) },
    {
      key: "status", label: "Status",
      children: <span className={`inline-flex min-w-[80px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{isActive ? "Active" : "Inactive"}</span>,
    },
    { key: "description", label: "Description", children: show(record.description), span: 2 },
    {
      key: "createdAt", label: "Created At",
      children: record.createdAt ? new Date(record.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "—",
    },
  ];

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={600}
      centered
      destroyOnHidden
      footer={[<Button key="close" type="primary" onClick={onClose}>Close</Button>]}
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "60vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <div className="mb-4 mt-2 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-100 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fdf6e7] text-2xl">⚖</div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Unit Details</div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">{record.unitName}</div>
            <div className="text-[15px] font-bold text-blue-600">{record.unitSymbol} {record.unitCategory ? `· ${record.unitCategory}` : ""}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Status</div>
          <span className={`inline-flex min-w-[90px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
            {isActive ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <Descriptions bordered size="small" column={{ xs: 1, sm: 2 }} items={items} styles={DESC_STYLES} />
    </Modal>
  );
};

export default UomViewModal;
