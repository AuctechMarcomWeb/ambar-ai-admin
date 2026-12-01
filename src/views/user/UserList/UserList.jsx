import React, { useState, useEffect } from "react";
import {
  Table,
  Card,
  Button,
  Select,
  Input,
  Space,
  Tag,
  Tooltip,
  Modal,
  message,
  Grid,
  Pagination,
} from "antd";
import {
  Users,
  UserCheck,
  UserX,
  Shield,
  List,
  RotateCcw,
  FileSpreadsheet,
  FileText,
  Printer,
  Edit,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  LogIn,
} from "lucide-react";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { handleExport } from "../../../Utils/exportUtils";
import ResetPasswordModal from "./ResetPasswordModal";
import UserFormModal from "./EditUserModal";
import DisableUserModal from "./DisableUserModal";
import {
  DUMMY_USERS,
  ROLE_OPTIONS,
  DESIGNATION_OPTIONS,
  DEPARTMENT_OPTIONS,
} from "../userDummyData";

const { Option } = Select;
const { useBreakpoint } = Grid;

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

// ============================================
// MAIN COMPONENT
// ============================================
const UserList = () => {
  // ========== STATE ==========
  const [users, setUsers] = useState(DUMMY_USERS);
  const [loading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const roles = ROLE_OPTIONS.map((name) => ({ id: name, roleName: name }));
  const [role, setRole] = useState("All Roles");
  const designations = DESIGNATION_OPTIONS.map((name) => ({ id: name, name }));
  const designationLoading = false;
  const [designation, setDesignation] = useState("All Designations");
  const [department, setDepartment] = useState("All Departments");
  // Filters
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [cards, setCards] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    rolesAssigned: 0,
  });
  // Password visibility
  const [showPassword, setShowPassword] = useState({});

  // Modal visibility
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [disableModalVisible, setDisableModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // ========== RESPONSIVE BREAKPOINTS ==========
  const screens = useBreakpoint();

  // ========== CARDS (from dummy data) ==========
  useEffect(() => {
    setCards({
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === "Active").length,
      inactiveUsers: users.filter((u) => u.status !== "Active").length,
      rolesAssigned: new Set(users.map((u) => u.role)).size,
    });
  }, [users]);

  // ========== FILTERS ==========
  const filteredUsers = users.filter((item) => {
    const loginAccessMatch = item.loginAccess === "Enabled";
    const roleMatch =
      role === "All Roles" || normalizeText(item.role) === normalizeText(role);
    const statusMatch = status === "All" || normalizeText(item.status) === normalizeText(status);
    const designationMatch =
      designation === "All Designations" ||
      normalizeText(item.designation) === normalizeText(designation);
    const departmentMatch =
      department === "All Departments" ||
      normalizeText(item.department) === normalizeText(department);
    const searchText = search.trim().toLowerCase();
    const searchMatch =
      !searchText ||
      item.fullName.toLowerCase().includes(searchText) ||
      item.username.toLowerCase().includes(searchText) ||
      item.userId.toLowerCase().includes(searchText) ||
      item.contact.toLowerCase().includes(searchText) ||
      item.email.toLowerCase().includes(searchText);

    return (
      loginAccessMatch &&
      roleMatch &&
      designationMatch &&
      departmentMatch &&
      statusMatch &&
      searchMatch
    );
  });

  const handleReset = () => {
    setRole("All Roles");
    setDesignation("All Designations");
    setDepartment("All Departments");
    setStatus("All");
    setSearch("");
    setPage(1);
    message.success("Filters reset successfully!");
  };

  // ========== STATS ==========

  // ========== HANDLERS ==========
  const handleEdit = (record) => {
    setSelectedUser(record);
    setEditModalVisible(true);
  };

  const handleResetPassword = (record) => {
    setSelectedUser(record);
    setResetModalVisible(true);
  };

  const handleDisable = (record) => {
    setSelectedUser(record);
    setDisableModalVisible(true);
  };

  const handleAdd = () => {
    setAddModalVisible(true);
  };

  // Dummy mode - login as user is disabled (no API)
  const handleUserLogin = (record) => {
    message.info(`Login as ${record.fullName} (dummy mode - API not connected)`);
  };
  const togglePasswordVisibility = (userId) => {
    setShowPassword((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  // ========== SAVE CALLBACK (dummy, local state) ==========
  const handleRefresh = (savedUser) => {
    if (!savedUser) return;
    setUsers((prev) => {
      const exists = prev.some((u) => u.id === savedUser.id);
      return exists
        ? prev.map((u) => (u.id === savedUser.id ? { ...u, ...savedUser } : u))
        : [savedUser, ...prev];
    });
  };

  const handleDepartmentChange = (value) => {
    setDepartment(value);
    setPage(1);
  };

  const handleRoleChange = (value) => {
    setRole(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleDesignationChange = (value) => {
    setDesignation(value);
    setPage(1);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  // ========== TABLE COLUMNS ==========
  const columns = [
    {
      title: "Sr. No.",
      key: "id",
      align: "center",
      render: (_, __, index) =>
        (page - 1) * pageSize + index + 1,
    },

    {
      title: "FULL NAME",
      dataIndex: "fullName",
      key: "fullName",
    },

    {
      title: "USERID",
      dataIndex: "username",
      key: "username",
    },

    {
      title: "PASSWORD",
      dataIndex: "password",
      key: "password",
      align: "center",
      render: (text, record) => (
        <div className="flex items-center justify-center gap-2">
          <span>
            {showPassword[record.id] ? text : "••••••••"}
          </span>

          <Button
            type="text"
            size="small"
            icon={
              showPassword[record.id] ? (
                <EyeOff size={16} />
              ) : (
                <Eye size={16} />
              )
            }
            onClick={() => togglePasswordVisibility(record.id)}
          />
        </div>
      ),
    },

    {
      title: "ROLE",
      dataIndex: "role",
      key: "role",
      align: "center",
      render: (role) => (
        <Tag className="!rounded-full" color="blue">
          {role}
        </Tag>
      ),
    },


{
  title: "DESIGNATION",
  dataIndex: "designation",
  key: "designation",
  align: "center",
  render: (_, record) => {
    const value = String(
      record.designation || record.role || ""
    ).trim();

    return value || "-";
  },
},

    {
      title: "DEPARTMENT",
      dataIndex: "department",
      key: "department",
      align: "center",
    },

    {
      title: "FACILITY",
      dataIndex: "facility",
      key: "facility",
    },

    {
      title: "REPORTING SENIOR",
      dataIndex: "reportingSenior",
      key: "reportingSenior",
      render: (value) => value || "-",
    },

    {
      title: "MOBILE (OTP LOGIN)",
      dataIndex: "contact",
      key: "contact",
      align: "center",
    },

    {
      title: "EMAIL",
      dataIndex: "email",
      key: "email",
    },

    {
      title: "LOGIN ACCESS",
      dataIndex: "loginAccess",
      key: "loginAccess",
    },

    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (status) => (
        <Tag  className="!rounded-full" color={status === "Active" ? "green" : "default"} >
          {status}
        </Tag>
      ),
    },

    {
      title: "ACTION",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Login">
            <Button
              type="primary"
              size="small"
              icon={<LogIn size={14} />}
              onClick={() => handleUserLogin(record)}
              disabled={record.loginAccess !== "Enabled"}
            />
          </Tooltip>

          <Tooltip title="Edit User">
            <Button
              type="primary"
              size="small"
              icon={<Edit size={14} />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Reset Password">
            <Button
              size="small"
              icon={<KeyRound size={14} />}
              style={{
                backgroundColor: "#faad14",
                color: "#fff",
                borderColor: "#faad14",
              }}
              onClick={() => handleResetPassword(record)}
            />
          </Tooltip>

          <Tooltip
            title={
              record.loginAccess === "Enabled"
                ? "Disable User"
                : "Enable User"
            }
          >
            <Button
              danger
              size="small"
              icon={<Lock size={14} />}
              onClick={() => handleDisable(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];
  const exportData = filteredUsers.map((item) => ({
    User_ID: item.userId,
    Full_Name: item.fullName,
    Role: item.role,
    Designation: item.designation,
    Department: item.department,
    Company: item.company,
    Facility: item.facility,
    Reporting_Senior: item.reportingSenior,
    Approval_Authority: item.approvalAuthority,
    Record_Visibility: item.recordVisibility,
    Operational_Responsibilities: item.operationalResponsibilities,
    Source: item.source,
    Mobile: item.contact,
    Email: item.email,
    Username: item.username,
    Login_Access: item.loginAccess,
    Status: item.status,
    Last_Login: item.lastLogin,
  }));

  // ========== RENDER ==========
  return (
    <div
      style={{
        padding: screens.xs ? "12px" : screens.sm ? "16px" : "24px",
        background: "#f5f6fa",
        minHeight: "100vh",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: screens.xs ? 12 : 20,
        }}
      >
        <Users size={screens.xs ? 24 : 32} color="#1a1f36" />
        <h1
          style={{
            fontSize: screens.xs ? 18 : screens.sm ? 20 : 24,
            fontWeight: 700,
            color: "#1a1f36",
            margin: 0,
          }}
        >
          User List
        </h1>
      </div>

      {/* KPI Cards - Responsive Grid */}
      {/* <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
     
        <Card
          style={{
            borderTop: "5px solid #C74634",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
          bodyStyle={{ padding: "16px 20px" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[22px] lg:text-[28px] font-bold text-[#C74634]">
                {cards.totalUsers}
              </div>
              <div className="text-[10px] lg:text-[11px] font-bold text-gray-400 uppercase tracking-wide mt-1">
                TOTAL USERS
              </div>
            </div>

            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-[#FEF2F0] flex items-center justify-center">
              <Users size={24} color="#C74634" />
            </div>
          </div>
        </Card>


        <Card
          style={{
            borderTop: "5px solid #2E8B57",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
          bodyStyle={{ padding: "16px 20px" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[22px] lg:text-[28px] font-bold text-[#2E8B57]">
                {cards.activeUsers}
              </div>
              <div className="text-[10px] lg:text-[11px] font-bold text-gray-400 uppercase tracking-wide mt-1">
                ACTIVE USERS
              </div>
            </div>

            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-[#EAF7EF] flex items-center justify-center">
              <UserCheck size={24} color="#2E8B57" />
            </div>
          </div>
        </Card>

    
        <Card
          style={{
            borderTop: "5px solid #C59A32",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
          bodyStyle={{ padding: "16px 20px" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[22px] lg:text-[28px] font-bold text-[#C59A32]">
                {cards.inactiveUsers}
              </div>
              <div className="text-[10px] lg:text-[11px] font-bold text-gray-400 uppercase tracking-wide mt-1">
                INACTIVE USERS
              </div>
            </div>

            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-[#FCF3E7] flex items-center justify-center">
              <UserX size={24} color="#C59A32" />
            </div>
          </div>
        </Card>


        <Card
          style={{
            borderTop: "5px solid #2B6D8F",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
          bodyStyle={{ padding: "16px 20px" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[22px] lg:text-[28px] font-bold text-[#2B6D8F]">
                {cards.rolesAssigned}
              </div>
              <div className="text-[10px] lg:text-[11px] font-bold text-gray-400 uppercase tracking-wide mt-1">
                ROLES ASSIGNED
              </div>
            </div>

            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-[#EAF5FD] flex items-center justify-center">
              <Shield size={24} color="#2B6D8F" />
            </div>
          </div>
        </Card>
      </div> */}
      {/* Filters - Responsive */}
      <Card
        style={{
          borderRadius: "12px",
          marginBottom: screens.xs ? 12 : 16,
          border: "1px solid #f0f0f0",
        }}
        bodyStyle={{ padding: screens.xs ? "12px 16px" : "16px 20px" }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: screens.xs ? 10 : 16,
            alignItems: "flex-end",
          }}
        >
          <div style={{ flex: screens.xs ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              Role
            </div>
            <Select
              value={role}
              onChange={handleRoleChange}
              style={{ width: screens.xs ? "100%" : 150 }}
            >
              <Option value="All Roles">All Roles</Option>

              {roles.map((item) => (
                <Option key={item.id} value={item.roleName}>
                  {item.roleName}
                </Option>
              ))}
            </Select>
          </div>

          <div style={{ flex: screens.xs ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              Department
            </div>
            <Select
              showSearch
              value={department}
              onChange={handleDepartmentChange}
              optionFilterProp="children"
              style={{ width: screens.xs ? "100%" : 170 }}
            >
              <Option value="All Departments">All Departments</Option>
              {DEPARTMENT_OPTIONS.map((item) => (
                <Option key={item} value={item}>
                  {item}
                </Option>
              ))}
            </Select>
          </div>

          <div style={{ flex: screens.xs ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              Designation
            </div>
            <Select
              showSearch
              value={designation}
              onChange={handleDesignationChange}
              loading={designationLoading}
              optionFilterProp="children"
              style={{ width: screens.xs ? "100%" : 170 }}
            >
              <Option value="All Designations">All Designations</Option>
              {designations.map((item) => (
                <Option key={item.id} value={item.name}>
                  {item.name}
                </Option>
              ))}
            </Select>
          </div>

          <div style={{ flex: screens.xs ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              Status
            </div>
            <Select
              value={status}
              onChange={handleStatusChange}
              style={{ width: screens.xs ? "100%" : 150 }}
            >
              <Option value="All">All</Option>
              <Option value="Active">Active</Option>
              <Option value="Inactive">Inactive</Option>
            </Select>
          </div>

          <div style={{ flex: screens.xs ? "1 1 100%" : "1 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              Search
            </div>
            <Input
              placeholder="Search users..."
              value={search}
              onChange={handleSearchChange}
              style={{ width: screens.xs ? "100%" : 220 }}
              allowClear
              prefix={
                <SearchOutlined style={{ color: "#9ca3af", fontSize: 14 }} />
              }
            />
          </div>

          <div
            style={{
              flex: screens.xs ? "1 1 100%" : "0 1 auto",
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <Button
              onClick={handleReset}
              icon={<RotateCcw size={16} />}
              style={{ flex: screens.xs ? 1 : "auto" }}
            >
              Reset
            </Button>

            {/* <Button
              type="primary"
              icon={<PlusOutlined style={{ fontSize: 16 }} />}
              onClick={handleAdd}
              style={{
                flex: screens.xs ? 1 : "auto",
                display: "flex",
                alignItems: "center",
              }}
            >
              Add User
            </Button> */}
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card
        style={{
          borderRadius: "12px",
          border: "1px solid #f0f0f0",
          overflow: "hidden",
        }}
        bodyStyle={{ padding: screens.xs ? "8px 12px" : "16px 20px" }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: screens.xs ? "column" : "row",
            justifyContent: "space-between",
            alignItems: screens.xs ? "flex-start" : "center",
            gap: screens.xs ? 12 : 0,
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <List size={20} color="#C59A32" />
            <h2
              style={{
                fontSize: screens.xs ? 13 : 14,
                fontWeight: 700,
                color: "#1a1f36",
                margin: 0,
              }}
            >
              All Users
              {/* ({filteredUsers.length}) */}
            </h2>
          </div>

          <Space
            size="small"
            wrap={!screens.md}
            style={{ width: screens.xs ? "100%" : "auto" }}
          >
            <Button
              icon={<FileSpreadsheet size={15} />}
              style={{
                backgroundColor: "#16a34a",
                color: "#fff",
                borderColor: "#16a34a",
                display: "flex",
                alignItems: "center",
                flex: screens.xs ? 1 : "auto",
              }}
              onClick={() => handleExport("excel", exportData, "User_List")}
            >
              Excel
            </Button>
            <Button
              icon={<FileText size={15} />}
              style={{
                backgroundColor: "#06b6d4",
                color: "#fff",
                borderColor: "#06b6d4",
                display: "flex",
                alignItems: "center",
                flex: screens.xs ? 1 : "auto",
              }}
              onClick={() => handleExport("csv", exportData, "User_List")}
            >
              CSV
            </Button>
            <Button
              icon={<Printer size={15} />}
              style={{
                backgroundColor: "#6b7280",
                color: "#fff",
                borderColor: "#6b7280",
                display: "flex",
                alignItems: "center",
                flex: screens.xs ? 1 : "auto",
              }}
              onClick={() => handleExport("print", exportData, "User_List")}
            >
              Print
            </Button>
          </Space>
        </div>

        <div className="rounded-lg border border-gray-100">
          <div className="custom-table-scrollbar w-full overflow-x-auto">
            <Table
              columns={columns}
              dataSource={filteredUsers}
              rowKey="id"
              loading={loading}
              pagination={false}
              bordered
              size="middle"
            />
          </div>

          {/* Pagination - Outside scroll area */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-white px-3 py-3">
            <span className="text-sm text-gray-500">
              Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, filteredUsers.length)} of {filteredUsers.length} users
            </span>
            <Pagination
              current={page}
              pageSize={pageSize}
              total={filteredUsers.length}
              showSizeChanger
              pageSizeOptions={["5", "10", "20", "50", "100", "500"]}
              size="small"
              onChange={(p, size) => {
                setPage(p);
                setPageSize(size);
              }}
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
            />
          </div>
        </div>
      </Card>

      {/* ========== MODALS ========== */}
      <UserFormModal
        open={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        user={selectedUser}
        onSuccess={handleRefresh}
        mode="edit"
      />

      <UserFormModal
        open={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        user={null}
        onSuccess={handleRefresh}
        mode="add"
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
