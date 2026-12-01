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
  getRequest,
  putRequest,
  patchRequest,
  postRequest,
} from "../../../Helpers";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { useBreakpoint } = Grid;
const { Text } = Typography;

// ---------- Constants ----------

const LOGIN_ACCESS_OPTIONS = ["All", "Enabled", "Disabled"];
const STATUS_OPTIONS = ["All", "Active", "Inactive"];

const normalizeRoleValue = (value) =>
  String(value || "")
    .trim()
    .toLowerCase() === "other accounts"
    ? "Other Person"
    : value;

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const buildUsersQuery = (params) =>
  Object.entries(params)
    .filter(([, value]) => {
      if (value === undefined || value === null) return false;
      return String(value).trim() !== "";
    })
    .map(([key, value]) => `${key}=${String(value).trim()}`)
    .join("&");

const isAdminRole = (role) =>
  ["admin", "superadmin"].includes(
    String(role || "")
      .trim()
      .toLowerCase()
      .replace(/[\s_-]/g, ""),
  );

const UserAccess = () => {
  // ---------- State ----------
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [roles, setRoles] = useState([]);
  const [role, setRole] = useState("All Roles");
  const [designations, setDesignations] = useState([]);
  const [designationLoading, setDesignationLoading] = useState(false);
  // Filters
  const [filterRole, setFilterRole] = useState("All");
  const [filterDesignation, setFilterDesignation] = useState("All");
  const [filterLoginAccess, setFilterLoginAccess] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchText, setSearchText] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Modal states
  const [resetPwdModalVisible, setResetPwdModalVisible] = useState(false);
  const [selectedUserForReset, setSelectedUserForReset] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState(null);

  // Responsive breakpoints
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const isTablet = !screens.lg && screens.md;

  const fetchRoles = async () => {
    try {
      const response = await getRequest("Roles");

      if (response?.data?.success) {
        const apiRoles = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        setRoles(apiRoles);
      }
    } catch (error) {
      console.log(error);
      message.error("Failed to fetch roles");
    }
  };

  const fetchDesignations = async () => {
    try {
      setDesignationLoading(true);
      const response = await getRequest(
        "Designations?PageNumber=1&PageSize=10",
      );
      const list = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      setDesignations(
        list
          .map((item) => ({
            id: item.id || item.name,
            name: item.name,
          }))
          .filter((item) => item.name),
      );
    } catch (error) {
      console.log(error);
      message.error("Failed to fetch designations");
    } finally {
      setDesignationLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchDesignations();
  }, []);
  const handleRoleChange = (value) => {
    setRole(value);
    setFilterRole(value === "All Roles" ? "All" : normalizeRoleValue(value));
  };

  const handleDesignationChange = (value) => {
    setFilterDesignation(value);
    setPage(1);
  };

  // ---------- Fetch Users ----------
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const queryString = buildUsersQuery({
        Role: filterRole === "All" ? "" : normalizeRoleValue(filterRole),
        Designation: filterDesignation === "All" ? "" : filterDesignation,
        SearchText: searchText,
        PageNumber: page,
        ViewStatus: true,
        PageSize: pageSize,
      });
      const url = queryString ? `Users?${queryString}` : "Users";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiUsers = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedUsers = apiUsers.map((user) => ({
          id: user.id,
          userId: user.userId || "—",
          fullName: user.name || "—",
          username: user.username || "—",
          role: normalizeRoleValue(user.role) || "—",
          designation: user.designation || normalizeRoleValue(user.role) ||  "—",
          source: user.source || "—",
          contact: user.contact || "—",
          email: user.email || "—",
          password: user.password || "********",
          loginAccess: String(user.loginAccess).toLowerCase() === "enabled",
          status: user.status || "Inactive",
          lastLogin: user.lastLogin || "Never",
          isAdmin: user.isAdmin || false,
          menuAccess: user.menuAccess || "{}",
        }));

        setUsers(transformedUsers);

        const total =
          response.data?.pagination?.totalRecords ||
          response.data?.totalRecords ||
          response.data?.totalCount ||
          response.data?.total ||
          transformedUsers.length;
        setTotalRecords(total);
      } else {
        message.error(response?.data?.message || "Failed to fetch users");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      message.error(error?.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Effects ----------
  useEffect(() => {
    fetchUsers();
  }, [filterRole, filterDesignation, searchText, page, pageSize]);

  // ---------- Handlers ----------
  const handleResetPassword = (user) => {
    setSelectedUserForReset(user);
    setResetPwdModalVisible(true);
  };

  const handleEditUser = (user) => {
    setSelectedUserForEdit(user);
    setEditModalVisible(true);
  };

  const handleSavePassword = async (newPassword) => {
    if (!selectedUserForReset) return;

    setSaving(true);
    try {
      const response = await postRequest({
        url: `Users/${selectedUserForReset.id}/reset-password`,
        cred: { newPassword },
      });

      if (response?.data?.success) {
        message.success(
          response?.data?.message || "Password reset successfully",
        );
        setResetPwdModalVisible(false);
        fetchUsers();
      } else {
        message.error(response?.data?.message || "Failed to reset password");
      }
    } catch (error) {
      console.error("Error resetting password:", error);
      message.error(
        error?.response?.data?.message || "Failed to reset password",
      );
    } finally {
      setSaving(false);
    }
  };

  // const handleSaveUser = async (values) => {
  //   if (!selectedUserForEdit) return;

  //   setSaving(true);
  //   try {
  //     const payload = {
  //       name: values.fullName,
  //       username: values.username || selectedUserForEdit.username,
  //       email: values.email,
  //       contact: values.contact || "",
  //       role: values.role,
  //       source: values.source || selectedUserForEdit.source || "Manual",
  //       sourceId: selectedUserForEdit.sourceId || 0,
  //       isAdmin: values.role === "Admin" ? true : false,
  //       loginAccess: values.loginAccess ? "enabled" : "disabled",
  //       status: values.status || "Active",
  //       menuAccess: selectedUserForEdit.menuAccess || "{}",
  //       password: selectedUserForEdit.password || "Pass@123",
  //     };

  //     const response = await putRequest({
  //       url: `Users/${selectedUserForEdit.id}`,
  //       cred: payload,
  //     });

  //     if (response?.data?.success) {
  //       message.success("User updated successfully");
  //       setEditModalVisible(false);
  //       fetchUsers();
  //     } else {
  //       message.error(response?.data?.message || "Failed to update user");
  //     }
  //   } catch (error) {
  //     console.error("Error updating user:", error);
  //     message.error(error?.response?.data?.message || "Failed to update user");
  //   } finally {
  //     setSaving(false);
  //   }
  // };

  const handleSaveUser = async (values) => {
    if (!selectedUserForEdit) return;

    setSaving(true);
    try {
      const payload = {
        name: values.fullName,
        username: values.username || selectedUserForEdit.username,
        email: values.email,
        contact: values.contact || "",
        role: values.role,
        source: values.source || selectedUserForEdit.source || "Manual",
        sourceId: selectedUserForEdit.sourceId || 0,
        isAdmin: isAdminRole(values.role),
        loginAccess: values.loginAccess ? "enabled" : "disabled",
        status: values.status || "Active",
        menuAccess: selectedUserForEdit.menuAccess || "{}",
        password: selectedUserForEdit.password || "Pass@123",
      };

      const response = await putRequest({
        url: `Users/${selectedUserForEdit.id}`,
        cred: payload,
      });

      if (response?.data?.success) {
        message.success(response.data.message);
        setEditModalVisible(false);
        fetchUsers();
      } else {
        message.error(response?.data?.message || "Failed to update user");
      }
    } catch (error) {
      console.error(error);
      message.error(error?.response?.data?.message || "Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  const toggleLoginAccess = async (userId, checked) => {
    const newAccess = checked ? "enabled" : "disabled";

    try {
      const response = await patchRequest({
        url: `Users/${userId}/login-access`,
        cred: {
          loginAccess: newAccess,
        },
      });

      if (response?.data?.success) {
        // UI update
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId
              ? {
                ...u,
                loginAccess: checked,
              }
              : u,
          ),
        );

        // Backend message show
        message.success(
          response?.data?.message || "Login access updated successfully.",
        );
      } else {
        message.error(
          response?.data?.message || "Failed to update login access.",
        );

        fetchUsers();
      }
    } catch (error) {
      console.error("Error toggling login access:", error);

      message.error(
        error?.response?.data?.message ||
        error?.response?.data?.Message ||
        "Failed to update login access.",
      );

      // rollback UI
      fetchUsers();
    }
  };

  const resetFilters = () => {
    setFilterRole("All");
    setRole("All Roles");
    setFilterDesignation("All");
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
      normalizeText(normalizeRoleValue(item.role)) ===
      normalizeText(normalizeRoleValue(filterRole));
    const designationMatch =
      filterDesignation === "All" ||
      normalizeText(item.designation) === normalizeText(filterDesignation);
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
      normalizeText(item.email).includes(searchValue);

    return (
      roleMatch &&
      designationMatch &&
      loginAccessMatch &&
      statusMatch &&
      searchMatch
    );
  });
  const hasLocalOnlyFilter =
    filterLoginAccess !== "All" || filterStatus !== "All";
  const visibleUserCount = hasLocalOnlyFilter
    ? filteredUsers.length
    : totalRecords || filteredUsers.length;
  const totalUsers = totalRecords || users.length;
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
      title: "Contact",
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
                <Option key={item.id} value={normalizeRoleValue(item.roleName)}>
                  {normalizeRoleValue(item.roleName)}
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
              dataSource={filteredUsers}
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
        roles={roles}
        loading={saving}
      />
    </div>
  );
};

export default UserAccess;
