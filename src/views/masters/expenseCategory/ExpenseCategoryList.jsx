import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Input,
  Select,
  Modal,
  message,
  Pagination,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  DollarOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import ExpenseCategoryModal from "./ExpenseCategoryModal";
import ExpenseCategoryViewModal from "./ExpenseCategoryViewModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, postRequest, patchRequest, deleteRequest } from "../../../Helpers";

const { Option} = Select;
const { confirm } = Modal;

const ExpenseCategoryList = () => {
  // ========== STATE ==========
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  // Filters
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [expenseType, setExpenseType] = useState("All");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedExpenseCategory, setSelectedExpenseCategory] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH FROM API ==========
  const fetchExpenseCategories = async () => {
    setLoading(true);
    try {
      let url = `expense-categories?page=${page}&limit=${pageSize}&isPagination=true`;
      
      if (status !== "All") url += `&status=${status.toUpperCase()}`;
      if (search.trim()) url += `&search=${encodeURIComponent(search.trim())}`;
      if (expenseType !== "All") url += `&expenseType=${expenseType.toUpperCase()}`;

      const response = await getRequest(url);

      
      if (response?.data?.data?.length > 0) {
        setData(response.data.data || []);
        setTotalRecords(response.data.data.pagination?.total || 0);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      message.error(error.response?.data?.message || "Failed to fetch expense categories");
    } finally {
      setLoading(false);
    }
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchExpenseCategories();
  }, [status, expenseType, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedExpenseCategory(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedExpenseCategory(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedExpenseCategory(record);
    setModalVisible(true);
  };

  const handleSave = async (values, mode, id) => {
    try {
      if (mode === "add") {
        await postRequest({
          url: "expense-categories",
          cred: values,
        });
        message.success("Expense category created successfully!");
      } else {
        await patchRequest({
          url: `expense-categories/${id}`,
          cred: values,
        });
        message.success("Expense category updated successfully!");
      }
      
      fetchExpenseCategories();
      setModalVisible(false);
    } catch (error) {
      console.error("Save error:", error);
      message.error(error.response?.data?.message || "Operation failed");
      throw error;
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Expense Category",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.categoryName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await deleteRequest(`/expense-categories/${record.id}`);
          message.success("Expense category deleted successfully!");
          fetchExpenseCategories();
        } catch (error) {
          message.error(error.response?.data?.message || "Delete failed");
        }
      },
    });
  };

  const handleReset = () => {
    setStatus("All");
    setExpenseType("All");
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

  const handleApplyFilters = () => {
    setPage(1);
    fetchExpenseCategories();
  };

  // ========== COLUMNS ==========
  const columns = [
    {
      title: "Sr.No.",
      key: "index",
      align: "center",
      responsive: ["lg", "xl"],
      render: (_, __, index) => (
        <Tooltip title={`Row ${index + 1}`}>
          <span>{(page - 1) * pageSize + index + 1}</span>
        </Tooltip>
      ),
    },

    {
      title: "CATEGORY ID",
      dataIndex: "categoryId",
      key: "categoryId",
      render: (text) => (
        <Tooltip title={text}>
          <span
            className="font-semibold text-gray-900 cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            {text || "—"}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "CATEGORY NAME",
      dataIndex: "categoryName",
      key: "categoryName",
      render: (text) => (
        <Tooltip title={text}>
          <span
            className="font-semibold text-gray-900 cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            {text || "—"}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "CATEGORY CODE",
      dataIndex: "categoryCode",
      key: "categoryCode",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "EXPENSE TYPE",
      dataIndex: "expenseType",
      key: "expenseType",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "APPROVAL REQUIRED",
      dataIndex: "approvalRequired",
      key: "approvalRequired",
      align: "center",
      render: (value) => (
        <Tooltip title={value ? "Yes" : "No"}>
          <span className={value ? "text-green-600 font-semibold" : "text-gray-500"}>
            {value ? "Yes" : "No"}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (value) => (
        <Tooltip title={value}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              value === "ACTIVE" || value === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {value === "ACTIVE" ? "Active" : value === "INACTIVE" ? "Inactive" : value}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "ACTION",
      key: "actions",
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View Expense Category">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Expense Category">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Expense Category">
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  // ========== EXPORT DATA ==========
  const exportData = data.map((item) => ({
    "Category ID": item.categoryId,
    "Category Name": item.categoryName,
    "Category Code": item.categoryCode,
    "Expense Type": item.expenseType,
    "Description": item.description || "—",
    "Approval Required": item.approvalRequired ? "Yes" : "No",
    "Status": item.status === "ACTIVE" ? "Active" : "Inactive",
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <DollarOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Expense Category Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Expense Category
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
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  EXPENSE TYPE
                </span>
                <Select
                  value={expenseType}
                  onChange={setExpenseType}
                  size="middle"
                  className="w-full sm:!w-[200px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Transport">Transport</Option>
                  <Option value="Maintenance">Maintenance</Option>
                  <Option value="Administrative">Administrative</Option>
                  <Option value="Operational">Operational</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Category Name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onPressEnter={handleApplyFilters}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[230px]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="primary"
                  icon={<FilterOutlined />}
                  onClick={handleApplyFilters}
                  size="middle"
                  className="!rounded-md !font-semibold"
                >
                  Apply
                </Button>
                <Button
                  icon={<UndoOutlined />}
                  onClick={handleReset}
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
                onClick={() => handleExport("excel", exportData, "Expense_Category_Master")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Expense_Category_Master")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Expense_Category_Master")}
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
              dataSource={data}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: "max-content" }}
              size="small"
              responsive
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
              showTotal={(total) => `Total ${total} records`}
              pageSizeOptions={["5", "10", "20", "50", "100", "500", "1000"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* ========== MODAL ========== */}
      <ExpenseCategoryModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        expenseCategoryData={selectedExpenseCategory}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <ExpenseCategoryViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedExpenseCategory}
      />
    </div>
  );
};

export default ExpenseCategoryList;
