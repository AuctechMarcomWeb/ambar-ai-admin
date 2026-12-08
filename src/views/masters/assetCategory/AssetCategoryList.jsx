import React, { useState, useEffect, useCallback } from "react";
import {
  Table, Button, Input, Select, Modal, message, Pagination, Tooltip,
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  FilterOutlined, AppstoreOutlined, ExclamationCircleOutlined,
  FileExcelOutlined, FilePdfOutlined, PrinterOutlined, UndoOutlined,
} from "@ant-design/icons";
import AssetCategoryModal from "./AssetCategoryModal";
import AssetCategoryViewModal from "./AssetCategoryViewModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, postRequest, patchRequest, deleteRequest } from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

const API = "asset-categories"; // → /api/v1/asset-categories

// maintenance (months) → readable label
const maintenanceLabel = (months) => {
  if (months === null || months === undefined) return "No";
  if (months === 0) return "No";
  if (months === 1) return "Monthly";
  if (months === 3) return "Quarterly";
  if (months === 6) return "Half Yearly";
  if (months === 12) return "Yearly";
  return `${months} months`;
};

const AssetCategoryList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  // Filters
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ── Fetch
  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("limit", pageSize);
      params.set("isPagination", "true");
      if (appliedStatus && appliedStatus !== "All") params.set("status", appliedStatus);
      if (appliedSearch) params.set("search", appliedSearch);

      const res = await getRequest(`${API}?${params.toString()}`);
      setData(res?.data?.data || []);
      setTotalRecords(res?.data?.pagination?.totalRecords || 0);
    } catch (err) {
      message.error(err?.response?.data?.message || "Failed to fetch asset categories");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, appliedStatus, appliedSearch]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  // ── Filters
  const handleApply = () => { setAppliedStatus(statusFilter); setAppliedSearch(search); setPage(1); };
  const handleReset = () => { setStatusFilter("All"); setSearch(""); setAppliedStatus(""); setAppliedSearch(""); setPage(1); };

  // ── CRUD
  const handleAdd = () => { setModalMode("add"); setSelectedCategory(null); setModalVisible(true); };
  const handleView = (r) => { setSelectedCategory(r); setViewVisible(true); };
  const handleEdit = (r) => { setModalMode("edit"); setSelectedCategory(r); setModalVisible(true); };

  const handleSave = async (values, mode, id) => {
    try {
      if (mode === "add") {
        await postRequest({ url: API, cred: values });
        message.success("Asset category added successfully!");
      } else {
        const { updatePayload, statusPayload } = values;
        if (Object.keys(updatePayload).length > 0) {
          await patchRequest({ url: `${API}/${id}`, cred: updatePayload });
        }
        if (statusPayload) {
          await patchRequest({ url: `${API}/${id}/status`, cred: { status: statusPayload } });
        }
        message.success("Asset category updated successfully!");
      }
      fetchCategories();
    } catch (err) {
      const errors = err?.response?.data?.errors;
      const msg =
        (errors?.length ? errors.map((e) => e.message).join(", ") : null) ||
        err?.response?.data?.message || "Operation failed";
      message.error(msg);
      throw err;
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Asset Category",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.categoryName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await deleteRequest(`${API}/${record.id}`);
          message.success("Asset category deleted successfully!");
          fetchCategories();
        } catch (err) {
          message.error(err?.response?.data?.message || "Delete failed");
        }
      },
    });
  };

  const handlePageChange = (newPage, newPageSize) => {
    if (newPageSize !== pageSize) { setPageSize(newPageSize); setPage(1); }
    else setPage(newPage);
  };

  // ── Columns
  const columns = [
    {
      title: "Sr.No.", key: "index", align: "center", width: 70,
      render: (_, __, i) => (page - 1) * pageSize + i + 1,
    },
    {
      title: "CATEGORY ID", dataIndex: "categoryId", key: "categoryId",
      render: (text) => <span className="text-xs text-gray-500">{text || "—"}</span>,
    },
    {
      title: "CATEGORY NAME", dataIndex: "categoryName", key: "categoryName",
      render: (text) => <span style={{ fontWeight: 600 }}>{text || "—"}</span>,
    },
    {
      title: "ASSET TYPE", dataIndex: "assetType", key: "assetType",
      render: (text) => <span>{text || "—"}</span>,
    },
    {
      title: "MAINTENANCE", dataIndex: "maintenance", key: "maintenance", align: "center",
      render: (val) => <span>{maintenanceLabel(val)}</span>,
    },
    {
      title: "DEPRECIATION %", dataIndex: "depreciation", key: "depreciation", align: "center",
      render: (val) => (
        <span>{val !== null && val !== undefined ? `${val}%` : "—"}</span>
      ),
    },
    {
      title: "DESCRIPTION", dataIndex: "description", key: "description",
      render: (text) => (
        <Tooltip title={text}>
          <span className="line-clamp-1" style={{ maxWidth: 220, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {text || "—"}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "STATUS", dataIndex: "status", key: "status", align: "center",
      render: (val) => {
        const isActive = val === "ACTIVE";
        return (
          <span className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
            {isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },
    {
      title: "ACTION", key: "actions", align: "center", fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View"><Button size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} /></Tooltip>
          <Tooltip title="Edit"><Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} /></Tooltip>
          <Tooltip title="Delete"><Button danger size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(record)} /></Tooltip>
        </div>
      ),
    },
  ];

  const exportData = data.map((item) => ({
    "Category ID":    item.categoryId,
    "Category Name":  item.categoryName,
    "Asset Type":     item.assetType,
    "Maintenance":    maintenanceLabel(item.maintenance),
    "Depreciation %": item.depreciation !== null ? `${item.depreciation}%` : "",
    "Description":    item.description || "",
    "Status":         item.status,
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">

        {/* Header */}
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <AppstoreOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">Asset Category Master</span>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} size="middle" className="!rounded-md !font-semibold">
            Add Category
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">STATUS</span>
                <Select value={statusFilter} onChange={setStatusFilter} size="middle" className="w-full sm:!w-[170px]">
                  <Option value="All">All</Option>
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">SEARCH</span>
                <Input
                  placeholder="Category Name / Type..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onPressEnter={handleApply}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[230px]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <Button type="primary" icon={<FilterOutlined />} onClick={handleApply} size="middle" className="!rounded-md !font-semibold">Apply</Button>
                <Button icon={<UndoOutlined />} onClick={handleReset} size="middle" className="!rounded-md !font-semibold">Reset</Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button icon={<FileExcelOutlined />} onClick={() => handleExport("excel", exportData, "Asset_Category_Master")} className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white">Excel</Button>
              <Button icon={<FilePdfOutlined />} onClick={() => handleExport("csv", exportData, "Asset_Category_Master")} className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white">CSV</Button>
              <Button icon={<PrinterOutlined />} onClick={() => handleExport("print", exportData, "Asset_Category_Master")} className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white">Print</Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-lg border border-gray-100">
            <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} scroll={{ x: "max-content" }} size="small" />
          </div>

          {/* Pagination */}
          <div className="mt-3 flex justify-end">
            <Pagination
              current={page} pageSize={pageSize} total={totalRecords}
              onChange={handlePageChange} showSizeChanger
              showTotal={(total) => `Total ${total} records`}
              pageSizeOptions={["5", "10", "20", "50", "100"]} responsive
            />
          </div>
        </div>
      </div>

      <AssetCategoryModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        categoryData={selectedCategory}
        onSave={handleSave}
      />

      <AssetCategoryViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedCategory}
      />
    </div>
  );
};

export default AssetCategoryList;
