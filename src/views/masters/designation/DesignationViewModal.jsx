import React from "react";
import { Modal, Descriptions, Button } from "antd";
import { IdcardOutlined } from "@ant-design/icons";

const DESC_STYLES = {
  label: { width: 180, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

const show = (val) =>
  val === undefined || val === null || val === ""
    ? <span style={{ color: "#9ca3af" }}>—</span>
    : String(val);

const DesignationViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  const isActive = record.status === "ACTIVE";

  const items = [
    { key: "designationId",   label: "Designation ID",   children: show(record.designationId) },
    { key: "designationName", label: "Designation Name", children: show(record.designationName) },
    { key: "designationCode", label: "Designation Code", children: show(record.designationCode) },
    {
      key: "department",
      label: "Department",
      children: record.department
        ? `${record.department.departmentName} (${record.department.departmentCode})`
        : "—",
    },
    {
      key: "status",
      label: "Status",
      children: (
        <span className={`inline-flex min-w-[80px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {isActive ? "Active" : "Inactive"}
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
    {
      key: "updatedAt",
      label: "Updated At",
      children: record.updatedAt
        ? new Date(record.updatedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
        : "—",
    },
  ];

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={700}
      centered
      destroyOnHidden
      footer={[<Button key="close" type="primary" onClick={onClose}>Close</Button>]}
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "70vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      {/* Header */}
      <div className="mb-4 mt-2 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-100 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fdf6e7] text-2xl text-[#c89a3d]">
            <IdcardOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Designation Details</div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">{record.designationName || "—"}</div>
            <div className="text-[13px] text-slate-400">
              {record.designationId} · {record.department?.departmentName || ""}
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

      {/* Details */}
      <Descriptions
        title={<span className="text-[13px] font-bold text-gray-800">Designation Information</span>}
        bordered
        size="small"
        column={{ xs: 1, sm: 1, md: 2, lg: 2 }}
        items={items}
        styles={DESC_STYLES}
      />
    </Modal>
  );
};

export default DesignationViewModal;
