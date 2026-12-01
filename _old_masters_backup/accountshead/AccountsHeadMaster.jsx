import React, { useState, useEffect } from "react";
import { Table, Button, Input, Select, Modal, message, Pagination } from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FilterOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  ExclamationCircleOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import { Wallet } from "lucide-react";
import AccountHeadModal from "./AccountHeadModal";
import { handleExport } from "../../../Utils/exportUtils";
import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
} from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

// ---------- Constants ----------
const ACCOUNT_TYPES = ["Income", "Expense"];
const STATUSES = ["Active", "Inactive"];

const AccountsHeadMaster = () => {
  // ---------- State ----------
  const [heads, setHeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHead, setEditingHead] = useState(null);

  // ---------- Fetch Account Heads ----------
  const fetchAccountHeads = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterType !== "All") params.append("Type", filterType);
      if (filterStatus !== "All") params.append("Status", filterStatus);
      if (searchText.trim()) params.append("SearchText", searchText.trim());
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString
        ? `AccountsHeads?${queryString}`
        : "AccountsHeads";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiData = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedData = apiData.map((item) => ({
          id: item.id,
          code: item.code || `AH-${String(item.id).padStart(3, "0")}`,
          name: item.name || "—",
          type: item.type || "—",
          status: item.status || "Active",
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }));

        setHeads(transformedData);

        const total =
          response.data?.pagination?.totalRecords ||
          response.data?.totalRecords ||
          response.data?.totalCount ||
          response.data?.total ||
          transformedData.length;
        setTotalRecords(total);
      } else {
        message.error(
          response?.data?.message || "Failed to fetch account heads",
        );
      }
    } catch (error) {
      console.error("Error fetching account heads:", error);
      message.error(
        error?.response?.data?.message || "Failed to fetch account heads",
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------- Effects ----------
  useEffect(() => {
    fetchAccountHeads();
  }, [filterType, filterStatus, searchText, page, pageSize]);

  // ---------- CRUD Handlers ----------
  const handleAdd = () => {
    setEditingHead(null);
    setModalVisible(true);
  };

  const handleEdit = (head) => {
    setEditingHead(head);
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Account Head",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete account head "${record.name}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`AccountsHeads/${record.id}`);
          if (response?.data?.success) {
            message.success(
              `Account head "${record.name}" deleted successfully!`,
            );
            fetchAccountHeads();
          } else {
            message.error(
              response?.data?.message || "Failed to delete account head",
            );
          }
        } catch (error) {
          console.error("Error deleting account head:", error);
          message.error(
            error?.response?.data?.message || "Failed to delete account head",
          );
        }
      },
    });
  };

  const handleSave = async (values) => {
    try {
      const payload = {
        name: values.name,
        type: values.type,
        status: values.status || "Active",
      };

      let response;
      if (editingHead) {
        response = await putRequest({
          url: `AccountsHeads/${editingHead.id}`,
          cred: payload,
        });
      } else {
        response = await postRequest({
          url: "AccountsHeads",
          cred: payload,
        });
      }

      if (response?.data?.success) {
        message.success(
          editingHead
            ? "Account head updated successfully!"
            : "Account head added successfully!",
        );
        setModalVisible(false);
        fetchAccountHeads();
      } else {
        message.error(response?.data?.message || "Operation failed");
      }
    } catch (error) {
      console.error("Error saving account head:", error);
      message.error(error?.response?.data?.message || "Operation failed");
    }
  };

  const resetFilters = () => {
    setFilterType("All");
    setFilterStatus("All");
    setSearchText("");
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

  const getTypeClass = (type) => {
    const typeClassMap = {
      Asset: "bg-blue-100 text-blue-700",
      Liability: "bg-amber-100 text-amber-700",
      Income: "bg-green-100 text-green-700",
      Expense: "bg-red-100 text-red-700",
    };

    return typeClassMap[type] || "bg-gray-100 text-gray-700";
  };

  // ---------- Table Columns ----------
  const columns = [
    {
      title: "Sr No",
      key: "index",
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
      width: 70,
      align: "center",
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "CODE",
      dataIndex: "code",
      key: "code",
      width: 130,
      render: (code) => (
        <span className="font-mono text-sm font-semibold text-blue-600">
          {code}
        </span>
      ),
    },
    {
      title: "ACCOUNT HEAD",
      dataIndex: "name",
      key: "name",
      width: 220,
      render: (name) => (
        <span className="font-semibold text-gray-900">{name}</span>
      ),
    },
    {
      title: "TYPE",
      dataIndex: "type",
      key: "type",
      width: 130,
      align: "center",
      render: (type) => (
        <span
          className={`inline-flex min-w-[82px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${getTypeClass(
            type,
          )}`}
        >
          {type}
        </span>
      ),
    },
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
      title: "ACTION",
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
            title="Edit Account Head"
          />
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
            title="Delete Account Head"
          />
        </div>
      ),
    },
  ];

  // ---------- Export Data ----------
  const exportData = heads.map((item, index) => ({
    "Sr No": (page - 1) * pageSize + index + 1,
    Code: item.code,
    "Account Head": item.name,
    Type: item.type,
    Status: item.status,
  }));

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Wallet className="h-5 w-5 text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Accounts Head Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Head
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Search heads..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[230px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  TYPE
                </span>
                <Select
                  value={filterType}
                  onChange={setFilterType}
                  size="middle"
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All Types</Option>
                  {ACCOUNT_TYPES.map((type) => (
                    <Option key={type} value={type}>
                      {type}
                    </Option>
                  ))}
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  STATUS
                </span>
                <Select
                  value={filterStatus}
                  onChange={setFilterStatus}
                  size="middle"
                  className="w-full sm:!w-[140px]"
                >
                  <Option value="All">All</Option>
                  {STATUSES.map((status) => (
                    <Option key={status} value={status}>
                      {status}
                    </Option>
                  ))}
                </Select>
              </label>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="primary"
                  icon={<FilterOutlined />}
                  onClick={() => {
                    setPage(1);
                    fetchAccountHeads();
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
                onClick={() =>
                  handleExport("excel", exportData, "Account_Head_List")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() =>
                  handleExport("csv", exportData, "Account_Head_List")
                }
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport("print", exportData, "Account_Head_List")
                }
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
              dataSource={heads}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: 820 }}
              size="small"
              locale={{ emptyText: "No account heads found" }}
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
              showTotal={(total) => `Total ${total} heads`}
              pageSizeOptions={["5", "10", "20", "50"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* ---------- Modal ---------- */}
      <AccountHeadModal
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onSave={handleSave}
        editingHead={editingHead}
        accountTypes={ACCOUNT_TYPES}
        statuses={STATUSES}
        loading={loading}
      />
    </div>
  );
};

export default AccountsHeadMaster;
