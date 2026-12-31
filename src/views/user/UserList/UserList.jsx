import React, { useState, useEffect, useCallback } from "react";
import {
  Table, Card, Button, Select, Input, Space, Tag,
  Tooltip, Modal, message, Grid, Pagination,
} from "antd";
import {
  Users, List, RotateCcw, FileSpreadsheet, FileText,
  Printer, Edit, KeyRound, Lock, Eye, EyeOff,
} from "lucide-react";
import { SearchOutlined } from "@ant-design/icons";
import { handleExport } from "../../../Utils/exportUtils";
import ResetPasswordModal from "./ResetPasswordModal";
import UserFormModal from "./EditUserModal";
import DisableUserModal from "./DisableUserModal";
import { getRequest, postRequest, patchRequest } from "../../../Helpers";
import { authorColumn } from "../../../Utils/authorColumn";
import { authorExport } from "../../../Utils/authors";

const { Option } = Select;
const { useBreakpoint } = Grid;

// Role → display label
const ROLE_LABEL = {
  SUPERADMIN: "Super Admin", ADMIN: "Admin", HOD: "HOD",
  DIRECTOR: "Director", TRANSPORT_MANAGER: "Transport Manager",
  DISPATCH: "Dispatch", GATE: "Gate", LOADING: "Loading",
  ACCOUNT: "Account",
  EMPLOYEE: "Employee", DRIVER_TRANSPORTER: "Driver/Transporter",
  FLEET_CONTROLLER: "Fleet Controller",
};

const ROLE_COLOR = {
  SUPERADMIN: "purple", ADMIN: "blue", HOD: "cyan",
  DIRECTOR: "gold", TRANSPORT_MANAGER: "geekblue",
  DISPATCH: "orange", GATE: "lime", LOADING: "green",
  ACCOUNT: "magenta",
  EMPLOYEE: "default", DRIVER_TRANSPORTER: "volcano",
  FLEET_CONTROLLER: "blue",
};

const ALL_ROLES = Object.keys(ROLE_LABEL); // SUPERADMIN, ADMIN, HOD, DIRECTOR, TRANSPORT_MANAGER, DISPATCH, GATE, LOADING, ACCOUNT, EMPLOYEE, DRIVER_TRANSPORTER

const UserList = () => {
  const screens = useBreakpoint();

  // ── Data
  const [users, setUsers]             = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  // ── Filters
  const [roleFilter, setRoleFilter]         = useState("All Roles");
  const [deptFilter, setDeptFilter]         = useState("All Departments");
  const [desigFilter, setDesigFilter]       = useState("All Designations");
  const [statusFilter, setStatusFilter]     = useState("All");
  const [search, setSearch]                 = useState("");
  const [appliedSearch, setAppliedSearch]   = useState("");

  // ── Pagination
  const [page, setPage]       = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // ── Password visibility
  const [showPassword, setShowPassword] = useState({});

  // ── Modals
  const [selectedUser, setSelectedUser]           = useState(null);
  const [editModalVisible, setEditModalVisible]   = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [disableModalVisible, setDisableModalVisible] = useState(false);

  // ── Load dropdowns once
  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [dRes, dsRes] = await Promise.all([
          getRequest("departments?isPagination=false&status=ACTIVE"),
          getRequest("designations?isPagination=false&status=ACTIVE"),
        ]);
        setDepartments(dRes?.data?.data || []);
        setDesignations(dsRes?.data?.data || []);
      } catch { /* silent */ }
    };
    loadDropdowns();
  }, []);

  // ── Fetch users from backend
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("limit", pageSize);

      // Role filter — backend accepts comma-separated
      if (roleFilter !== "All Roles")  params.set("role", roleFilter);
      if (statusFilter !== "All")      params.set("status", statusFilter);
      if (appliedSearch)               params.set("search", appliedSearch);

      const res = await getRequest(`users?${params.toString()}`);
      const data = res?.data?.data || [];
      setUsers(data);
      setTotalRecords(res?.data?.pagination?.totalRecords || 0);
    } catch (err) {
      message.error(err?.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, roleFilter, statusFilter, appliedSearch]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Client-side filter for dept/desig (not supported in backend users API directly)
  const filteredUsers = users.filter((u) => {
    const deptMatch  = deptFilter  === "All Departments"  || u.departmentId  === deptFilter;
    const desigMatch = desigFilter === "All Designations" || u.designationId === desigFilter;
    return deptMatch && desigMatch;
  });

  // ── Handlers
  const handleSearch = () => { setAppliedSearch(search); setPage(1); };
  const handleReset = () => {
    setRoleFilter("All Roles"); setDeptFilter("All Departments");
    setDesigFilter("All Designations"); setStatusFilter("All");
    setSearch(""); setAppliedSearch(""); setPage(1);
  };

  const handleEdit    = (r) => { setSelectedUser(r); setEditModalVisible(true); };
  const handleReset2  = (r) => { setSelectedUser(r); setResetModalVisible(true); };
  const handleDisable = (r) => { setSelectedUser(r); setDisableModalVisible(true); };

  const togglePassword = (id) =>
    setShowPassword((prev) => ({ ...prev, [id]: !prev[id] }));

  // After modal save — refresh list
  const handleRefresh = () => fetchUsers();

  // ── Status update (Disable/Enable)
  const handleStatusUpdate = async (userId, newStatus) => {
    try {
      await patchRequest({ url: `users/${userId}/status`, cred: { status: newStatus } });
      message.success(`User ${newStatus === "ACTIVE" ? "enabled" : "disabled"} successfully!`);
      fetchUsers();
    } catch (err) {
      message.error(err?.response?.data?.message || "Status update failed");
    }
  };

  // ── Columns
  const columns = [
    {
      title: "Sr.", key: "sr", align: "center", width: 55,
      render: (_, __, i) => (page - 1) * pageSize + i + 1,
    },
    {
      title: "EMP ID", key: "empId", width: 110,
      render: (_, r) => (
        <span className="font-semibold text-blue-700">{r.empId || r.userId}</span>
      ),
    },
    {
      title: "FULL NAME", dataIndex: "name", key: "name", width: 160,
      render: (t) => <span className="font-semibold">{t}</span>,
    },
    {
      title: "PASSWORD", dataIndex: "password", key: "password", align: "center", width: 130,
      render: (text, record) => (
        <div className="flex items-center justify-center gap-1">
          <span className="text-sm">{showPassword[record.id] ? text : "••••••••"}</span>
          <Button type="text" size="small"
            icon={showPassword[record.id] ? <EyeOff size={14} /> : <Eye size={14} />}
            onClick={() => togglePassword(record.id)}
          />
        </div>
      ),
    },
    {
      title: "ROLE", key: "roles", align: "center", width: 160,
      render: (_, r) => (r.roles || []).map((role) => (
        <Tag key={role} className="!rounded-full !mb-0.5" color={ROLE_COLOR[role] || "default"}>
          {ROLE_LABEL[role] || role}
        </Tag>
      )),
    },
    {
      title: "DESIGNATION", key: "desig", align: "center", width: 160,
      render: (_, r) => r.designation?.designationName || r.designationId || "—",
    },
    {
      title: "DEPARTMENT", key: "dept", align: "center", width: 150,
      render: (_, r) => r.department?.departmentName || r.departmentId || "—",
    },
    {
      title: "FACILITY", key: "facility", width: 150,
      render: (_, r) => r.facility?.locationName || r.facilityId || "—",
    },
    {
      title: "REPORTING SENIOR", key: "senior", width: 160,
      render: (_, r) => r.reportingSenior?.name || "—",
    },
    {
      title: "MOBILE", dataIndex: "phone", key: "phone", align: "center", width: 130,
    },
    {
      title: "EMAIL", dataIndex: "email", key: "email", width: 220,
      render: (t) => <span className="text-xs">{t}</span>,
    },
    {
      title: "STATUS", dataIndex: "status", key: "status", align: "center", width: 90,
      render: (s) => (
        <Tag className="!rounded-full" color={s === "ACTIVE" ? "green" : "default"}>
          {s === "ACTIVE" ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    // Who added / last changed the user (Fleet Controller tagged)
    authorColumn(),
    {
      title: "ACTION", key: "action", align: "center", fixed: "right", width: 110,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Edit User">
            <Button type="primary" size="small" icon={<Edit size={13} />}
              onClick={() => handleEdit(record)} />
          </Tooltip>
          <Tooltip title="Reset Password">
            <Button size="small" icon={<KeyRound size={13} />}
              style={{ backgroundColor: "#faad14", color: "#fff", borderColor: "#faad14" }}
              onClick={() => handleReset2(record)} />
          </Tooltip>
          <Tooltip title={record.status === "ACTIVE" ? "Disable User" : "Enable User"}>
            <Button danger={record.status === "ACTIVE"} size="small" icon={<Lock size={13} />}
              onClick={() => {
                const newStatus = record.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
                Modal.confirm({
                  title: `${newStatus === "INACTIVE" ? "Disable" : "Enable"} User`,
                  content: `${newStatus === "INACTIVE" ? "Disable" : "Enable"} "${record.name}"?`,
                  okType: newStatus === "INACTIVE" ? "danger" : "primary",
                  okText: newStatus === "INACTIVE" ? "Disable" : "Enable",
                  onOk: () => handleStatusUpdate(record.id, newStatus),
                });
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const exportData = filteredUsers.map((u) => ({
    "Emp ID":          u.empId || u.userId,
    "Full Name":       u.name,
    "Roles":           (u.roles || []).map((r) => ROLE_LABEL[r] || r).join(", "),
    "Designation":     u.designation?.designationName || "",
    "Department":      u.department?.departmentName || "",
    "Facility":        u.facility?.locationName || "",
    "Reporting Senior":u.reportingSenior?.name || "",
    "Mobile":          u.phone,
    "Email":           u.email,
    "Status":          u.status,
    ...authorExport(u),
  }));

  return (
    <div style={{ padding: screens.xs ? 12 : 20, background: "#f5f6fa", minHeight: "100vh" }}>

      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <Users size={28} color="#1a1f36" />
        <h1 className="text-xl font-bold text-[#1a1f36] m-0">User List</h1>
      </div>

      {/* Filters */}
      <Card className="rounded-xl mb-4 border border-gray-100"
        bodyStyle={{ padding: "14px 20px" }}>
        <div className="flex flex-wrap gap-4 items-end">

          {/* Role */}
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase text-gray-400">Role</span>
            <Select value={roleFilter} onChange={(v) => { setRoleFilter(v); setPage(1); }} style={{ width: 170 }}>
              <Option value="All Roles">All Roles</Option>
              {ALL_ROLES.map((r) => <Option key={r} value={r}>{ROLE_LABEL[r]}</Option>)}
            </Select>
          </label>

          {/* Department */}
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase text-gray-400">Department</span>
            <Select showSearch value={deptFilter} onChange={(v) => { setDeptFilter(v); setPage(1); }}
              optionFilterProp="children" style={{ width: 180 }}>
              <Option value="All Departments">All Departments</Option>
              {departments.map((d) => <Option key={d.id} value={d.id}>{d.departmentName}</Option>)}
            </Select>
          </label>

          {/* Designation */}
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase text-gray-400">Designation</span>
            <Select showSearch value={desigFilter} onChange={(v) => { setDesigFilter(v); setPage(1); }}
              optionFilterProp="children" style={{ width: 180 }}>
              <Option value="All Designations">All Designations</Option>
              {designations.map((d) => <Option key={d.id} value={d.id}>{d.designationName}</Option>)}
            </Select>
          </label>

          {/* Status */}
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase text-gray-400">Status</span>
            <Select value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} style={{ width: 130 }}>
              <Option value="All">All</Option>
              <Option value="ACTIVE">Active</Option>
              <Option value="INACTIVE">Inactive</Option>
            </Select>
          </label>

          {/* Search */}
          <label className="flex flex-col gap-1 flex-1">
            <span className="text-[10px] font-bold uppercase text-gray-400">Search</span>
            <Input placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onPressEnter={handleSearch}
              allowClear
              prefix={<SearchOutlined style={{ color: "#9ca3af" }} />}
              style={{ minWidth: 200 }}
            />
          </label>

          <div className="flex gap-2">
            <Button onClick={handleSearch} type="primary" icon={<SearchOutlined />}>Apply</Button>
            <Button onClick={handleReset} icon={<RotateCcw size={15} />}>Reset</Button>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="rounded-xl border border-gray-100" bodyStyle={{ padding: "14px 20px" }}>
        <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <List size={18} color="#C59A32" />
            <span className="text-sm font-bold text-[#1a1f36]">
              All Users &nbsp;
              <span className="font-normal text-gray-400">({totalRecords})</span>
            </span>
          </div>

          <Space size="small" wrap>
            <Button icon={<FileSpreadsheet size={14} />}
              style={{ backgroundColor: "#16a34a", color: "#fff", borderColor: "#16a34a" }}
              onClick={() => handleExport("excel", exportData, "User_List")}>Excel</Button>
            <Button icon={<FileText size={14} />}
              style={{ backgroundColor: "#06b6d4", color: "#fff", borderColor: "#06b6d4" }}
              onClick={() => handleExport("csv", exportData, "User_List")}>CSV</Button>
            <Button icon={<Printer size={14} />}
              style={{ backgroundColor: "#6b7280", color: "#fff", borderColor: "#6b7280" }}
              onClick={() => handleExport("print", exportData, "User_List")}>Print</Button>
          </Space>
        </div>

        <div className="rounded-lg border border-gray-100 overflow-x-auto">
          <Table
            columns={columns}
            dataSource={filteredUsers}
            rowKey="id"
            loading={loading}
            pagination={false}
            bordered
            size="small"
            scroll={{ x: "max-content" }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3 mt-2">
          <span className="text-sm text-gray-500">
            Total {totalRecords} users
          </span>
          <Pagination
            current={page}
            pageSize={pageSize}
            total={totalRecords}
            showSizeChanger
            pageSizeOptions={["5", "10", "20", "50", "100"]}
            size="small"
            onChange={(p, size) => { setPage(p); if (size !== pageSize) setPageSize(size); }}
            showTotal={(total, range) => `${range[0]}–${range[1]} of ${total}`}
          />
        </div>
      </Card>

      {/* Modals */}
      <UserFormModal
        open={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        user={selectedUser}
        onSuccess={handleRefresh}
        mode="edit"
      />

      <ResetPasswordModal
        open={resetModalVisible}
        onClose={() => setResetModalVisible(false)}
        user={selectedUser}
        onSuccess={handleRefresh}
      />

      <DisableUserModal
        isOpen={disableModalVisible}
        onClose={() => setDisableModalVisible(false)}
        user={selectedUser}
        onSuccess={handleRefresh}
      />
    </div>
  );
};

export default UserList;
