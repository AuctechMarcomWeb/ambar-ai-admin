import React from "react";
import { Modal, Descriptions, Button, Divider } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { authorItems } from "../../../utils/authors";

const DESC_STYLES = {
  label: { width: 200, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

const show = (val) =>
  val === undefined || val === null || val === ""
    ? <span style={{ color: "#9ca3af" }}>—</span>
    : String(val);

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "—";

const DriverViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  const isActive = record.status === "ACTIVE";

  const basicItems = [
    { key: "userId",   label: "Driver ID",     children: show(record.userId) },
    { key: "name",     label: "Driver Name",   children: show(record.name) },
    { key: "phone",    label: "Mobile Number", children: show(record.phone) },
    { key: "email",    label: "Email",         children: show(record.email) },
    { key: "gender",   label: "Gender",        children: show(record.gender) },
    {
      key: "status", label: "Status",
      children: (
        <span className={`inline-flex min-w-[80px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "createdAt", label: "Created At",
      children: record.createdAt ? new Date(record.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "—",
    },
    ...authorItems(record),
  ];

  const identificationItems = [
    { key: "identificationDetails",  label: "Identification Details", children: show(record.identificationDetails) },
    { key: "drivingLicenceNumber",   label: "Driving Licence No.",    children: show(record.drivingLicenceNumber) },
    { key: "licenceExpiryDate",      label: "Licence Expiry Date",    children: fmtDate(record.licenceExpiryDate) },
  ];

  const assignmentItems = [
    { key: "transporter",    label: "Transporter",      children: show(record.transporter) },
    { key: "assignedVehicle",label: "Assigned Vehicle", children: show(record.assignedVehicle) },
  ];

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onClose}
      width={760}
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
            <UserOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Driver Details</div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">{record.name || "—"}</div>
            <div className="text-[13px] text-slate-400">
              {record.userId} · {record.phone}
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

      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Basic Details</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={basicItems} styles={DESC_STYLES} />
      <Divider style={{ margin: "12px 0 8px" }} />
      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Identification Details</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={identificationItems} styles={DESC_STYLES} />
      <Divider style={{ margin: "12px 0 8px" }} />
      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Assignment</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={assignmentItems} styles={DESC_STYLES} />

      {record.driverDocuments && (
        <>
          <Divider style={{ margin: "12px 0 8px" }} />
          <div className="rounded-lg bg-slate-50 px-4 py-3">
            <div className="text-[11px] font-bold uppercase text-slate-500 mb-1">Driver Documents</div>
            <div className="text-sm text-gray-700">{record.driverDocuments}</div>
          </div>
        </>
      )}
    </Modal>
  );
};

export default DriverViewModal;
