import React from "react";
import { Modal, Descriptions, Button, Tag } from "antd";
import { TeamOutlined } from "@ant-design/icons";
import { authorItems } from "../../../Utils/authors";

const DESC_STYLES = {
  label: { width: 200, fontWeight: 600, color: "#475569", background: "#f8fafc" },
  content: { color: "#0f172a" },
};

const ROLE_LABELS = {
  ADMIN: "Admin", HOD: "HOD", DIRECTOR: "Director",
  TRANSPORT_MANAGER: "Transport Manager", DISPATCH: "Dispatch",
  GATE: "Gate", LOADING: "Loading", EMPLOYEE: "Employee",
  ACCOUNT: "Account", FLEET_CONTROLLER: "Fleet Controller",
};

const show = (val) =>
  val === undefined || val === null || val === ""
    ? <span style={{ color: "#9ca3af" }}>—</span>
    : String(val);

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "—";

const EmployeeViewModal = ({ visible, onClose, record }) => {
  if (!record) return null;
  const isActive = record.status === "ACTIVE";

  const basicItems = [
    { key: "empId",    label: "Employee ID",    children: show(record.empId || record.userId) },
    { key: "userId",   label: "User ID",        children: show(record.userId) },
    { key: "name",     label: "Employee Name",  children: show(record.name) },
    { key: "phone",    label: "Mobile Number",  children: show(record.phone) },
    { key: "email",    label: "Email",          children: show(record.email) },
    { key: "gender",   label: "Gender",         children: show(record.gender) },
    {
      key: "roles", label: "Roles",
      children: (record.roles || []).map((r) => (
        <Tag key={r} color="blue">{ROLE_LABELS[r] || r}</Tag>
      )),
    },
    {
      key: "status", label: "Status",
      children: <span className={`inline-flex min-w-[80px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
        {isActive ? "Active" : "Inactive"}
      </span>,
    },
  ];

  const workItems = [
    { key: "dept",    label: "Department",    children: record.department?.departmentName  ? `${record.department.departmentName} (${record.department.departmentCode})` : "—" },
    { key: "desig",   label: "Designation",   children: record.designation?.designationName ? `${record.designation.designationName} (${record.designation.designationCode})` : "—" },
    { key: "senior",  label: "Reporting Senior", children: record.reportingSenior?.name || "—" },
    { key: "facility",label: "Facility",      children: record.facility?.locationName || "—" },
    { key: "doj",     label: "Date of Joining",  children: fmtDate(record.dateOfJoining) },
    { key: "createdAt",label: "Created At",   children: fmtDate(record.createdAt) },
    ...authorItems(record),
    { key: "address", label: "Address",       children: show(record.address), span: 2 },
    {
      key: "opResp", label: "Operational Responsibilities",
      children: show(record.operationalResponsibilities), span: 2,
    },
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
      styles={{ body: { maxHeight: "78vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      {/* Header */}
      <div className="mb-4 mt-2 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-100 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          {record.profilePhoto ? (
            <img src={record.profilePhoto} alt="profile" className="h-12 w-12 rounded-full object-cover border" />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fdf6e7] text-2xl text-[#c89a3d]">
              <TeamOutlined />
            </div>
          )}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">Employee Details</div>
            <div className="text-[18px] font-bold leading-tight text-gray-900">{record.name || "—"}</div>
            <div className="text-[13px] text-slate-400">
              {record.empId || record.userId} · {record.department?.departmentName || ""}
              {record.designation ? ` · ${record.designation.designationName}` : ""}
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

      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Basic Information</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={basicItems} styles={DESC_STYLES} />
      <div style={{ margin: "12px 0 8px", borderTop: "1px solid #e5e7eb" }} />
      <Descriptions title={<span className="text-[13px] font-bold text-gray-800">Work Details</span>} bordered size="small" column={{ xs: 1, sm: 1, md: 2, lg: 2 }} items={workItems} styles={DESC_STYLES} />
    </Modal>
  );
};

export default EmployeeViewModal;
