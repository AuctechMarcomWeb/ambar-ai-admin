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
  SettingOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import AssetModal from "./AssetModal";
import AssetViewModal from "./AssetViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    assetName: "CNC Machine",
    assetCode: "CNC-01",
    assetCategory: "Machinery",
    assetType: "Production",
    serialNumber: "CNC2023X01",
    manufacturer: "Haas",
    modelNumber: "VF-2",
    purchaseValue: 1500000,
    location: "Shop Floor A",
    assetId: "AST-0001",
    purchaseDate: "2026-02-11",
    warrantyExpiry: "2026-02-11",
    department: "Transport",
    facility: "Noida Factory - Unit 1",
    responsibleEmployee: "Rahul Sharma",
    maintenanceFrequency: "Weekly",
    lastMaintenanceDate: "2026-02-11",
    nextMaintenanceDate: "2026-02-11",
    status: "Active",
  },
  {
    id: 2,
    assetName: "Diesel Generator 250 KVA",
    assetCode: "DG-01",
    assetCategory: "Machinery",
    assetType: "Utility",
    serialNumber: "DG250K778",
    manufacturer: "Cummins",
    modelNumber: "C250D5",
    purchaseValue: 1200000,
    location: "Utility Block",
    assetId: "AST-0002",
    purchaseDate: "2026-03-12",
    warrantyExpiry: "2026-03-12",
    department: "HR",
    facility: "Gurugram Warehouse",
    responsibleEmployee: "Priya Verma",
    maintenanceFrequency: "Monthly",
    lastMaintenanceDate: "2026-03-12",
    nextMaintenanceDate: "2026-03-12",
    status: "Active",
  },
  {
    id: 3,
    assetName: "Warehouse Building",
    assetCode: "BLD-WH1",
    assetCategory: "Building",
    assetType: "Support",
    serialNumber: "NA",
    manufacturer: "NA",
    modelNumber: "NA",
    purchaseValue: 25000000,
    location: "Gurugram",
    status: "Under Maintenance",
    assetId: "AST-0003",
    purchaseDate: "2026-04-13",
    warrantyExpiry: "2026-04-13",
    department: "Finance",
    facility: "Pune Factory - Unit 2",
    responsibleEmployee: "Amit Kumar",
    maintenanceFrequency: "Quarterly",
    lastMaintenanceDate: "2026-04-13",
    nextMaintenanceDate: "2026-04-13",
  },
];

const AssetList = () => {
  // ========== STATE ==========
  const [allData, setAllData] = useState(DUMMY_DATA);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  // Filters
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchAssets = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.assetId, item.assetName, item.assetCode, item.assetCategory, item.facility, item.nextMaintenanceDate]
        .join(" ")
        .toLowerCase()
        .includes(searchText);
    });

    setTotalRecords(filtered.length);
    setData(filtered.slice((page - 1) * pageSize, page * pageSize));
    setLoading(false);
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchAssets();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedAsset(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedAsset(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedAsset(record);
    setModalVisible(true);
  };

  const handleSave = (values) => {
    if (modalMode === "add") {
      const nextId = allData.length
        ? Math.max(...allData.map((item) => item.id)) + 1
        : 1;
      setAllData((prev) => [
        {
          ...values,
          id: nextId,
          assetId: `AST-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedAsset?.id
            ? { ...item, ...values, assetId: item.assetId }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Asset",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.assetName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Asset deleted successfully!");
      },
    });
  };

  const handleReset = () => {
    setStatus("All");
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

  // ========== COLUMNS ==========
  const columns = [
    {
      title: "Sr.No.",
      key: "index",
      width: 70,
      align: "center",
      responsive: ["lg", "xl"],
      render: (_, __, index) => (
        <Tooltip title={`Row ${index + 1}`}>
          <span>{(page - 1) * pageSize + index + 1}</span>
        </Tooltip>
      ),
    },

    {
      title: "ASSET ID",
      dataIndex: "assetId",
      key: "assetId",
      width: 200,
      ellipsis: true,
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
      title: "ASSET NAME",
      dataIndex: "assetName",
      key: "assetName",
      width: 200,
      ellipsis: true,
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
      title: "ASSET CODE",
      dataIndex: "assetCode",
      key: "assetCode",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "ASSET CATEGORY",
      dataIndex: "assetCategory",
      key: "assetCategory",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "FACILITY",
      dataIndex: "facility",
      key: "facility",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "NEXT MAINTENANCE DATE",
      dataIndex: "nextMaintenanceDate",
      key: "nextMaintenanceDate",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 150,
      align: "center",
      render: (value) => (
        <Tooltip title={value}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              value === "Active"
                ? "bg-green-100 text-green-700"
                : value === "Under Maintenance"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-red-100 text-red-700"
            }`}
          >
            {value}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "ACTION",
      key: "actions",
      width: 140,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View Asset">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Asset">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Asset">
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
  const exportData = allData.map((item) => ({
    "Asset ID": item.assetId,
    "Asset Name": item.assetName,
    "Asset Code": item.assetCode,
    "Asset Category": item.assetCategory,
    "Asset Type": item.assetType,
    "Serial Number": item.serialNumber,
    "Manufacturer": item.manufacturer,
    "Model Number": item.modelNumber,
    "Purchase Date": item.purchaseDate,
    "Purchase Value": item.purchaseValue,
    "Warranty Expiry": item.warrantyExpiry,
    "Department": item.department,
    "Facility": item.facility,
    "Location": item.location,
    "Responsible Employee": item.responsibleEmployee,
    "Maintenance Frequency": item.maintenanceFrequency,
    "Last Maintenance Date": item.lastMaintenanceDate,
    "Next Maintenance Date": item.nextMaintenanceDate,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <SettingOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Machinery & Asset Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Asset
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
                  <Option value="Under Maintenance">Under Maintenance</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Asset Name..."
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
                    fetchAssets();
                  }}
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
                onClick={() => handleExport("excel", exportData, "Machinery_Asset_Master")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Machinery_Asset_Master")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Machinery_Asset_Master")}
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
              scroll={{ x: 1390 }}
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
      <AssetModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        assetData={selectedAsset}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <AssetViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedAsset}
      />
    </div>
  );
};

export default AssetList;
