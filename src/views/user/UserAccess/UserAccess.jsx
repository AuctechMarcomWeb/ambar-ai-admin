import React, { useState, useEffect } from "react";
import {
  Card,
  Table,
  Tag,
  Button,
  Input,
  Select,
  Pagination,
  Space,
  Switch,
  Tooltip,
  message,
  Badge,
  Grid,
  Typography,
} from "antd";
import {
  UndoOutlined,
  SearchOutlined,
  EditOutlined,
  LockOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { Users, UserCheck, UserX, Shield, List, RotateCcw } from "lucide-react";
import ResetPasswordModal from "./ResetPasswordModal";
import EditUserModal from "./EditUserModal";
import {
  DUMMY_USERS,
  ROLE_OPTIONS,
  DESIGNATION_OPTIONS,
  DEPARTMENT_OPTIONS,
} from "../userDummyData";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { useBreakpoint } = Grid;
const { Text } = Typography;

// ---------- Constants ----------

const LOGIN_ACCESS_OPTIONS = ["All", "Enabled", "Disabled"];
const STATUS_OPTIONS = ["All", "Active", "Inactive"];

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

// Dummy users -> UserAccess shape (loginAccess as boolean)
const mapDummyUser = (user) => ({
  ...user,
  loginAccess: user.loginAccess === "Enabled",
});

const UserAccess = () => {
  // ---------- State ----------
  const [users, setUsers] = useState(() => DUMMY_USERS.map(mapDummyUser));
  const [loading] = useState(false);
  const [saving, setSaving] = useState(false);
  const roles = ROLE_OPTIONS.map((name) => ({ id: name, roleName: name }));
  const [role, setRole] = useState("All Roles");
  const designations = DESIGNATION_OPTIONS.map((name) => ({ id: name, name }));
  const designationLoading = false;
  // Filters
  const [filterRole, setFilterRole] = useState("All");
  const [filterDesignation, setFilterDesignation] = useState("All");
  const [filterDepartment, setFilterDepartment] = useState("All");
  const [filterLoginAccess, setFilterLoginAccess] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchText, setSearchText] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal states
  const [resetPwdModalVisible, setResetPwdModalVisible] = useState(false);
  const [selectedUserForReset, setSelectedUserForReset] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState(null);

  // Responsive breakpoints
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const isTablet = !screens.lg && screens.md;

  const handleRoleChange = (value) => {
    setRole(value);
    setFilterRole(value === "All Roles" ? "All" : value);
    setPage(1);
  };

  const handleDesignationChange = (value) => {
    setFilterDesignation(value);
    setPage(1);
  };

  const handleDepartmentChange = (value) => {
    setFilterDepartment(value);
    setPage(1);
  };

  // ---------- Handlers ----------
  const handleResetPassword = (user) => {
    setSelectedUserForReset(user);
    setResetPwdModalVisible(true);
  };

  const handleEditUser = (user) => {
    setSelectedUserForEdit(user);
    setEditModalVisible(true);
  };

  // ---------- Save (dummy, no API) ----------
  const handleSavePassword = (newPassword) => {
    if (!selectedUserForReset) return;

    setSaving(true);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === selectedUserForReset.id ? { ...u, password: newPassword } : u,
      ),
    );
    message.success("Password reset successfully");
    setResetPwdModalVisible(false);
    setSaving(false);
  };

  const handleSaveUser = (values) => {
    if (!selectedUserForEdit) return;

    setSaving(true);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === selectedUserForEdit.id
          ? {
              ...u,
              fullName: values.fullName,
              username: values.username || u.username,
              password: values.password || u.password,
              email: values.email,
              contact: values.contact || "",
              role: values.role,
              designation: values.designation,
              department: values.department,
              facility: values.facility,
              reportingSenior: values.reportingSenior || "",
              approvalAuthority: values.approvalAuthority,
              recordVisibility: values.recordVisibility,
              source: values.source || u.source,
              loginAccess: !!values.loginAccess,
              status: values.status || "Active",
            }
          : u,
      ),
    );
    message.success("User updated successfully");
    setEditModalVisible(false);
    setSaving(false);
  };

  const toggleLoginAccess = (userId, checked) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, loginAccess: checked } : u)),
    );
    message.success("Login access updated successfully.");
  };

  const resetFilters = () => {
    setFilterRole("All");
    setRole("All Roles");
    setFilterDesignation("All");
    setFilterDepartment("All");
    setFilterLoginAccess("All");
    setFilterStatus("All");
    setSearchText("");
    setPage(1);
    message.success("Filters reset successfully!");
  };

  // ---------- Stats ----------
  const filteredUsers = users.filter((item) => {
    const roleMatch =
      filterRole === "All" ||
      normalizeText(item.role) === normalizeText(filterRole);
    const designationMatch =
      filterDesignation === "All" ||
      normalizeText(item.designation) === normalizeText(filterDesignation);
    const departmentMatch =
      filterDepartment === "All" ||
      normalizeText(item.department) === normalizeText(filterDepartment);
    const loginAccessMatch =
      filterLoginAccess === "All" ||
      (filterLoginAccess === "Enabled" ? item.loginAccess : !item.loginAccess);
    const statusMatch =
      filterStatus === "All" ||
      normalizeText(item.status) === normalizeText(filterStatus);
    const searchValue = normalizeText(searchText);
    const searchMatch =
      !searchValue ||
      normalizeText(item.fullName).includes(searchValue) ||
      normalizeText(item.username).includes(searchValue) ||
      normalizeText(item.userId).includes(searchValue) ||
      normalizeText(item.contact).includes(searchValue) ||
      normalizeText(item.email).includes(searchValue);

    return (
      roleMatch &&
      designationMatch &&
      departmentMatch &&
      loginAccessMatch &&
      statusMatch &&
      searchMatch
    );
  });
  const visibleUserCount = filteredUsers.length;
  const pagedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === "Active").length;
  const inactiveUsers = users.filter((u) => u.status === "Inactive").length;
  const enabledLogin = users.filter((u) => u.loginAccess === true).length;

  // ---------- Table Columns ----------
  // ---------- Table Columns ----------

  const columns = [
    {
      title: "Sr No",
      key: "index",
      align: "center",
      render: (_, __, index) => (
        <Tooltip title={`Row ${index + 1}`}>
          <span>{(page - 1) * pageSize + index + 1}</span>
        </Tooltip>
      ),
      responsive: ["md", "lg", "xl"],
    },

    {
      title: "Full Name",
      dataIndex: "fullName",
      key: "fullName",
      fixed: isMobile ? false : "left",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
    },

    {
      title: "USERID",
      dataIndex: "username",
      key: "username",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
    },

    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      align: "center",
      render: (role) => (
        <Tooltip title={`Role: ${role}`}>
          <Tag
            color="blue"
            style={{
              borderRadius: "12px",
              fontWeight: 600,
            }}
          >
            {role}
          </Tag>
        </Tooltip>
      ),
      responsive: ["sm", "md", "lg", "xl"],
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
      title: "Department",
      dataIndex: "department",
      key: "department",
      align: "center",
      responsive: ["md", "lg", "xl"],
    },

    {
      title: "Facility",
      dataIndex: "facility",
      key: "facility",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "-"}</span>
        </Tooltip>
      ),
      responsive: ["lg", "xl"],
    },

    {
      title: "Reporting Senior",
      dataIndex: "reportingSenior",
      key: "reportingSenior",
      render: (text) => text || "-",
      responsive: ["lg", "xl"],
    },


    {
      title: "Mobile (OTP Login)",
      dataIndex: "contact",
      key: "contact",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
      responsive: ["md", "lg", "xl"],
    },

    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
      responsive: ["lg", "xl"],
    },

    {
      title: "Login Access",
      dataIndex: "loginAccess",
      key: "loginAccess",
      align: "center",
      render: (checked, record) => (
        <Tooltip
          title={checked ? "Click to Disable Login" : "Click to Enable Login"}
        >
          <Switch
            checked={checked}
            onChange={(val) => toggleLoginAccess(record.id, val)}
            checkedChildren="Enabled"
            unCheckedChildren="Disabled"
            loading={loading}
          />
        </Tooltip>
      ),
    },

    {
      title: "Last Login",
      dataIndex: "lastLogin",
      key: "lastLogin",
      align: "center",
      render: (text) => text || "Never",
      responsive: ["md", "lg", "xl"],
    },

    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (status) => (
        <Tooltip title={status}>
          <Tag
            color={status === "Active" ? "green" : "default"}
            style={{
              borderRadius: "12px",
              fontWeight: 600,
            }}
          >
            {status}
          </Tag>
        </Tooltip>
      ),
    },

    {
      title: "Actions",
      key: "actions",
      align: "center",
      fixed: isMobile ? false : "right",
      render: (_, record) => (
        <Space size="small" wrap={isMobile}>
          <Tooltip title="Reset Password">
            <Button
              size="small"
              icon={<LockOutlined />}
              style={{
                background: "#faad14",
                color: "#fff",
                borderColor: "#faad14",
              }}
              onClick={() => handleResetPassword(record)}
              disabled={record.id === 1}
            />
          </Tooltip>

          <Tooltip title="Edit User">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEditUser(record)}
              disabled={record.id === 1}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];;
  // ---------- Export Data ----------
  const exportData = filteredUsers.map((item) => ({
    User_ID: item.userId,
    Full_Name: item.fullName,
    Role: item.role,
    Designation: item.designation,
    Department: item.department,
    Facility: item.facility,
    Reporting_Senior: item.reportingSenior,
    Approval_Authority: item.approvalAuthority,
    Record_Visibility: item.recordVisibility,
    Username: item.username,
    Contact: item.contact,
    Email: item.email,
    Login_Access: item.loginAccess ? "Enabled" : "Disabled",
    Status: item.status,
    Last_Login: item.lastLogin || "Never",
  }));

  // ---------- Render ----------
  return (
    <div
      style={{
        padding: isMobile ? "12px" : "24px",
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
          marginBottom: isMobile ? 12 : 20,
        }}
      >
        <Shield size={isMobile ? 24 : 32} color="#1a1f36" />
        <h1
          style={{
            fontSize: isMobile ? 18 : 24,
            fontWeight: 700,
            color: "#1a1f36",
            margin: 0,
          }}
        >
          User Access Management
        </h1>
      </div>

      {/* Filter Section */}
      <Card
        style={{
          borderRadius: "12px",
          marginBottom: isMobile ? 12 : 16,
          border: "1px solid #f0f0f0",
          boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        }}
        bodyStyle={{ padding: isMobile ? "12px 16px" : "16px 20px" }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: isMobile ? 10 : 16,
            alignItems: "flex-end",
          }}
        >
          {/* Role */}
          <div style={{ flex: isMobile ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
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

          {/* Department */}
          <div style={{ flex: isMobile ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: 4,
              }}
            >
              Department
            </div>
            <Select
              showSearch
              value={filterDepartment}
              onChange={handleDepartmentChange}
              optionFilterProp="children"
              style={{ width: isMobile ? "100%" : 170 }}
            >
              <Option value="All">All Departments</Option>
              {DEPARTMENT_OPTIONS.map((item) => (
                <Option key={item} value={item}>
                  {item}
                </Option>
              ))}
            </Select>
          </div>

          {/* Designation */}
          <div style={{ flex: isMobile ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: 4,
              }}
            >
              Designation
            </div>
            <Select
              showSearch
              value={filterDesignation}
              onChange={handleDesignationChange}
              loading={designationLoading}
              optionFilterProp="children"
              style={{ width: isMobile ? "100%" : 170 }}
            >
              <Option value="All">All Designations</Option>
              {designations.map((item) => (
                <Option key={item.id} value={item.name}>
                  {item.name}
                </Option>
              ))}
            </Select>
          </div>

          {/* Login Access */}
          <div style={{ flex: isMobile ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: 4,
              }}
            >
              Login Access
            </div>
            <Select
              value={filterLoginAccess}
              onChange={setFilterLoginAccess}
              style={{ width: isMobile ? "100%" : 150 }}
            >
              {LOGIN_ACCESS_OPTIONS.map((opt) => (
                <Option key={opt} value={opt}>
                  {opt}
                </Option>
              ))}
            </Select>
          </div>

          {/* Status */}
          <div style={{ flex: isMobile ? "1 1 100%" : "0 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: 4,
              }}
            >
              Status
            </div>
            <Select
              value={filterStatus}
              onChange={setFilterStatus}
              style={{ width: isMobile ? "100%" : 150 }}
            >
              {STATUS_OPTIONS.map((opt) => (
                <Option key={opt} value={opt}>
                  {opt}
                </Option>
              ))}
            </Select>
          </div>

          {/* Search */}
          <div style={{ flex: isMobile ? "1 1 100%" : "1 1 auto" }}>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#9ca3af",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: 4,
              }}
            >
              Search
            </div>
            <Input
              placeholder="Search users..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: isMobile ? "100%" : 220 }}
              allowClear
              prefix={
                <SearchOutlined style={{ color: "#9ca3af", fontSize: 14 }} />
              }
            />
          </div>

          {/* Buttons */}
          <div
            style={{
              flex: isMobile ? "1 1 100%" : "0 1 auto",
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <Button
              onClick={resetFilters}
              icon={<RotateCcw size={16} />}
              style={{ flex: isMobile ? 1 : "auto" }}
            >
              Reset
            </Button>
            {/* 
            <Button
              type="primary"
              icon={<PlusOutlined style={{ fontSize: 16 }} />}
              onClick={() => {}}
              style={{
                flex: isMobile ? 1 : "auto",
                display: "flex",
                alignItems: "center",
                background: "#C74634",
                borderColor: "#C74634",
              }}
            >
              Add User
            </Button> */}
          </div>
        </div>
      </Card>

      {/* Table Section */}
      <Card
        style={{
          borderRadius: "12px",
          border: "1px solid #f0f0f0",
          overflow: "hidden",
        }}
        bodyStyle={{
          padding: isMobile ? "8px 12px" : "16px 20px",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: isMobile ? "flex-start" : "center",
            gap: isMobile ? 12 : 0,
            marginBottom: 16,
          }}
        >
          {/* Title */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <List size={20} color="#C59A32" />

            <h2
              style={{
                fontSize: isMobile ? 13 : 14,
                fontWeight: 700,
                color: "#1a1f36",
                margin: 0,
              }}
            >
              All Users
              {/* ({visibleUserCount}) */}
            </h2>
          </div>

          {/* Export Buttons */}
          <Space
            size="small"
            wrap={!screens.md}
            style={{
              width: isMobile ? "100%" : "auto",
            }}
          >
            <Button
              icon={<FileExcelOutlined />}
              style={{
                backgroundColor: "#16a34a",
                color: "#fff",
                borderColor: "#16a34a",
                display: "flex",
                alignItems: "center",
                flex: isMobile ? 1 : "auto",
              }}
              onClick={() => handleExport("excel", exportData, "User_Access")}
            >
              Excel
            </Button>

            <Button
              icon={<FileTextOutlined />}
              style={{
                backgroundColor: "#06b6d4",
                color: "#fff",
                borderColor: "#06b6d4",
                display: "flex",
                alignItems: "center",
                flex: isMobile ? 1 : "auto",
              }}
              onClick={() => handleExport("csv", exportData, "User_Access")}
            >
              CSV
            </Button>

            <Button
              icon={<PrinterOutlined />}
              style={{
                backgroundColor: "#6b7280",
                color: "#fff",
                borderColor: "#6b7280",
                display: "flex",
                alignItems: "center",
                flex: isMobile ? 1 : "auto",
              }}
              onClick={() => handleExport("print", exportData, "User_Access")}
            >
              Print
            </Button>
          </Space>
        </div>

        {/* Table */}
        {/* <Table
          columns={columns}
          dataSource={filteredUsers}
          rowKey="id"
          loading={loading}
          bordered
          size={isMobile ? "small" : "middle"}
          scroll={{
            x: isMobile ? 800 : 1200,
          }}
          pagination={{
            current: page,
            pageSize,
            total: visibleUserCount,
            showSizeChanger: screens.sm,
            pageSizeOptions: ["10", "20", "50", "100", "1000", "10000"],
            size: isMobile ? "small" : "default",
            simple: isMobile,
            showTotal: (total, range) =>
              isMobile
                ? `${range[0]}-${range[1]}`
                : `${range[0]}-${range[1]} of ${total} users`,
            onChange: (p, size) => {
              setPage(p);
              setPageSize(size);
            },
          }}
        /> */}
        <div className="rounded-lg border border-gray-100">
          <div className="custom-table-scrollbar w-full overflow-x-auto">
            <Table
              columns={columns}
              dataSource={pagedUsers}
              rowKey="id"
              loading={loading}
              bordered
              size={isMobile ? "small" : "middle"}
              pagination={false}
            />
          </div>
          
          {/* Pagination - Outside scroll area */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-white px-3 py-3">
            <span className="text-sm text-gray-500">
              {isMobile 
                ? `${((page - 1) * pageSize) + 1}-${Math.min(page * pageSize, visibleUserCount)}`
                : `Showing ${((page - 1) * pageSize) + 1} to ${Math.min(page * pageSize, visibleUserCount)} of ${visibleUserCount} users`
              }
            </span>
            <Pagination
              current={page}
              pageSize={pageSize}
              total={visibleUserCount}
              showSizeChanger={screens.sm}
              pageSizeOptions={["10", "20", "50", "100", "1000", "10000"]}
              size={isMobile ? "small" : "default"}
              simple={isMobile}
              onChange={(p, size) => {
                setPage(p);
                setPageSize(size);
              }}
              showTotal={(total, range) =>
                isMobile ? null : `${range[0]}-${range[1]} of ${total} items`
              }
            />
          </div>
        </div>
      </Card>

      {/* ---------- Modals ---------- */}
      <ResetPasswordModal
        visible={resetPwdModalVisible}
        onCancel={() => setResetPwdModalVisible(false)}
        onSave={handleSavePassword}
        user={selectedUserForReset}
        loading={saving}
      />

      <EditUserModal
        visible={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        onSave={handleSaveUser}
        user={selectedUserForEdit}
        roles={ROLE_OPTIONS}
        loading={saving}
      />
    </div>
  );
};

export default UserAccess;
