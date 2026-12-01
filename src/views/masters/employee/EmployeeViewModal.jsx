import React from "react";
import { Modal, Descriptions, Tag, Button } from "antd";
import {
  TeamOutlined,
  PaperClipOutlined,
} from "@ant-design/icons";

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Active": "bg-green-100 text-green-700",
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

const renderFiles = (value) =>
  isEmpty(value) ? (
    <span className="text-gray-400">No file uploaded</span>
  ) : (
    String(value)
      .split(", ")
      .filter(Boolean)
      .map((name) => (
        <Tag key={name} icon={<PaperClipOutlined />} className="!mb-1 !rounded-full">
          {name}
        </Tag>
      ))
  );

const EmployeeViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;

  // Basic Details
  const section1Items = [
    { key: "employeeName", label: "Employee Name", children: show(record.employeeName) },
    { key: "profilePhoto", label: "Profile Photo", children: renderFiles(record.profilePhoto) },
    { key: "mobileNumber", label: "Mobile Number", children: show(record.mobileNumber) },
    { key: "email", label: "Email", children: show(record.email) },
    { key: "gender", label: "Gender", children: renderSelect(record.gender) },
    { key: "dateOfJoining", label: "Date of Joining", children: show(record.dateOfJoining) },
    { key: "department", label: "Department", children: renderSelect(record.department) },
    { key: "designation", label: "Designation", children: renderSelect(record.designation) },
    { key: "reportingSenior", label: "Reporting Senior", children: renderSelect(record.reportingSenior) },
    { key: "assignedRole", label: "Assigned Role", children: renderSelect(record.assignedRole) },
    { key: "facility", label: "Facility", children: renderSelect(record.facility) },
    { key: "address", label: "Address", children: show(record.address), span: "filled" },
    { key: "operationalResponsibilities", label: "Operational Responsibilities", children: show(record.operationalResponsibilities), span: "filled" },
    { key: "approvalAuthority", label: "Approval Authority", children: renderSelect(record.approvalAuthority), span: "filled" },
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
            <TeamOutlined />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
              Employee Details
            </div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">
              {Array.isArray(record.employeeName) ? record.employeeName.join(", ") : record.employeeName || "—"}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-slate-500">
              {record.employeeId}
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

export default EmployeeViewModal;
