import React, { useState, useEffect } from "react";
import { Table, Button, Input, Select, Modal, message, Pagination } from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserSwitchOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  SafetyCertificateFilled,
  CheckCircleFilled,
  StopOutlined,
  TeamOutlined,
  HomeFilled,
  BankFilled,
  FilterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import { Shield } from "lucide-react";
import RoleModal from "./RoleModal";
import AssignPermissionsModal from "./AssignPermissionsModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, deleteRequest } from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

const roleTagClasses = {
  slate: "bg-[#ececf2] text-[#172133]",
  blue: "bg-[#dff3fb] text-[#2b6d8f]",
  green: "bg-[#dff3db] text-[#337a40]",
  amber: "bg-[#fbf1df] text-[#84621d]",
  purple: "bg-[#eee4f5] text-[#61408d]",
  gold: "bg-[#fff4cf] text-[#8a6a00]",
};

const roleColors = {
  Admin: "slate",
  Staff: "blue",
  Partner: "green",
  Owner: "amber",
  Tenant: "purple",
  "Other Accounts": "gold",
};

const roleIcons = {
  Admin: <TeamOutlined />,
  Staff: <UserSwitchOutlined />,
  Partner: <BankFilled />,
  Owner: <HomeFilled />,
  Tenant: <TeamOutlined />,
  "Other Accounts": <BankFilled />,
};

const RoleList = () => {
  // ---------- State ----------
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedRole, setSelectedRole] = useState(null);
  const [permissionsModalVisible, setPermissionsModalVisible] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // ---------- Fetch Roles ----------
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus !== "All") params.append("Status", filterStatus);
      if (search.trim()) params.append("SearchText", search.trim());
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString ? `Roles?${queryString}` : "Roles";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiRoles = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedRoles = apiRoles.map((role, index) => ({
          key: role.id || index + 1,
          id: role.id,
          roleId: role.roleId || `RL-${String(role.id).padStart(6, "0")}`,
          code:
            role.roleName?.toUpperCase().replace(/\s/g, "_") || role.roleName,
          name: role.roleName || role.name || "—",
          users: role.usersCount || role.users || 0,
          status: role.status || "Inactive",
          color: roleColors[role.roleName] || "slate",
          icon: roleIcons[role.roleName] || <TeamOutlined />,
          description: role.description || `${role.roleName} role access`,
        }));

        setRoles(transformedRoles);

        const total =
          response.data?.pagination?.totalRecords ||
          response.data?.totalRecords ||
          response.data?.totalCount ||
          response.data?.total ||
          transformedRoles.length;
        setTotalRecords(total);
      } else {
        message.error(response?.data?.message || "Failed to fetch roles");
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
      message.error(error?.response?.data?.message || "Failed to fetch roles");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Effects ----------
  useEffect(() => {
    fetchRoles();
  }, [filterStatus, search, page, pageSize]);

  // ---------- Handlers ----------
  const handleAdd = () => {
    setModalMode("add");
    setSelectedRole(null);
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedRole(record);
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Role",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete role "${record.name}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`Roles/${record.id}`);
          if (response?.data?.success) {
            message.success(`Role "${record.name}" deleted successfully!`);
            fetchRoles();
          } else {
            message.error(response?.data?.message || "Failed to delete role");
          }
        } catch (error) {
          console.error("Error deleting role:", error);
          message.error(
            error?.response?.data?.message || "Failed to delete role",
          );
        }
      },
    });
  };

  const resetFilters = () => {
    setFilterStatus("All");
    setSearch("");
    setPage(1);
    message.success("Filters reset successfully!");
  };

  const handlePageChange = (newPage, newPageSize) => {
    setPage(newPage);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setPage(1);
    }
  };

  // ---------- Stats ----------
  const totalRoles = totalRecords || roles.length;
  const activeRoles = roles.filter((item) => item.status === "Active").length;
  const inactiveRoles = roles.filter(
    (item) => item.status === "Inactive",
  ).length;

  const stats = [
    {
      title: "TOTAL ROLES",
      value: totalRoles,
      icon: <SafetyCertificateFilled />,
      textColor: "text-[#C74634]",
      iconBg: "bg-[#FEF2F0]",
      topBorder: "before:bg-[#C74634]",
    },
    {
      title: "ACTIVE ROLES",
      value: activeRoles,
      icon: <CheckCircleFilled />,
      textColor: "text-[#2E8B57]",
      iconBg: "bg-[#EAF7EF]",
      topBorder: "before:bg-[#2E8B57]",
    },
    {
      title: "INACTIVE ROLES",
      value: inactiveRoles,
      icon: <StopOutlined />,
      textColor: "text-[#C59A32]",
      iconBg: "bg-[#FCF3E7]",
      topBorder: "before:bg-[#C59A32]",
    },
  ];

  // ---------- Table Columns ----------
  const columns = [
    {
      title: "Sr No",
      key: "index",
      width: 70,
      align: "center",
      responsive: ["md", "lg", "xl"],
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "ROLE ID",
      dataIndex: "roleId",
      key: "roleId",
      width: 140,
      responsive: ["lg", "xl"],
      render: (id) => (
        <span className="font-mono text-sm font-semibold text-blue-600">
          {id}
        </span>
      ),
    },
    {
      title: "ROLE NAME",
      dataIndex: "name",
      key: "name",
      width: 240,
      render: (name, record) => (
        <span
          className={`inline-flex items-center rounded-full px-4 py-1 text-xs font-semibold ${
            roleTagClasses[record.color]
          }`}
        >
          <span className="mr-2">{record.icon}</span>
          {name}
        </span>
      ),
    },
    // {
    //   title: "USERS",
    //   dataIndex: "users",
    //   key: "users",
    //   width: 100,
    //   align: "center",
    //   render: (users) => (
    //     <span className="inline-flex min-w-[44px] justify-center rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
    //       {users}
    //     </span>
    //   ),
    // },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 110,
      align: "center",
      render: (status) => (
        <span
          className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
            status === "Active"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {status}
        </span>
      ),
    },
    {
      title: "ACTIONS",
      key: "actions",
      width: 120,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            title="Edit Role"
          />
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
            title="Delete Role"
          />
        </div>
      ),
    },
  ];

  // ---------- Export Data ----------
  const exportData = roles.map((item) => ({
    Role_ID: item.roleId,
    Role_Name: item.name,
    Users: item.users,
    Status: item.status,
    Description: item.description,
  }));

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Stats */}
      {/* <div className="mb-3 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((item) => (
          <div
            key={item.title}
            className={`relative overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.08)]
      before:absolute before:left-0 before:top-0 before:h-[6px] before:w-full ${item.topBorder}`}
          >
            <div className="flex items-center justify-between p-3">
              <div>
                <h2 className={`text-xl font-extrabold ${item.textColor}`}>
                  {item.value}
                </h2>

                <p className="mt-2 text-sm font-medium uppercase tracking-wide text-gray-400">
                  {item.title}
                </p>
              </div>

              <div
                className={`flex h-10 w-10 items-center justify-center rounded-[24px] ${item.iconBg}`}
              >
                {React.cloneElement(item.icon, {
                  className: `text-[34px] ${item.textColor}`,
                })}
              </div>
            </div>
          </div>
        ))}
      </div> */}

      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Shield className="h-5 w-5 text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Role Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Role
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  STATUS
                </span>
                <Select
                  value={filterStatus}
                  onChange={setFilterStatus}
                  size="middle"
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Search roles..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[230px]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="primary"
                  icon={<FilterOutlined />}
                  onClick={() => {
                    setPage(1);
                    fetchRoles();
                  }}
                  size="middle"
                  className="!rounded-md !font-semibold"
                >
                  Apply
                </Button>
                <Button
                  icon={<UndoOutlined />}
                  onClick={resetFilters}
                  size="middle"
                  className="!rounded-md !font-semibold"
                >
                  Reset
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                icon={<FileExcelOutlined />}
                onClick={() => handleExport("excel", exportData, "Role_List")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() => handleExport("csv", exportData, "Role_List")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Role_List")}
                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white hover:!bg-gray-600"
              >
                Print
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-lg border border-gray-100">
            <Table
              columns={columns}
              dataSource={roles}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: 900 }}
              size="small"
              locale={{ emptyText: "No roles found" }}
            />
          </div>

          {/* Pagination */}
          <div className="mt-3 flex justify-end">
            <Pagination
              current={page}
              pageSize={pageSize}
              total={totalRecords}
              onChange={handlePageChange}
              showSizeChanger
              showTotal={(total) => `Total ${total} roles`}
              pageSizeOptions={["5", "10", "20", "50"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* ---------- Modals ---------- */}
      <RoleModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        roleData={selectedRole}
        onSuccess={fetchRoles}
      />

      <AssignPermissionsModal
        visible={permissionsModalVisible}
        onClose={() => setPermissionsModalVisible(false)}
        roleData={selectedRole}
      />
    </div>
  );
};

export default RoleList;
