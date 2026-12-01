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
  SafetyCertificateOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import ComplianceCategoryModal from "./ComplianceCategoryModal";
import ComplianceCategoryViewModal from "./ComplianceCategoryViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    categoryName: "Vehicle Insurance",
    categoryCode: "VINS",
    applicableTo: "Vehicle",
    renewalRequired: "Yes",
    defaultReminderDays: 30,
    reminderFrequency: "Daily",
    categoryId: "CMP-0001",
    description: "Sample description 1",
    status: "Active",
  },
  {
    id: 2,
    categoryName: "RC",
    categoryCode: "RC",
    applicableTo: "Vehicle",
    renewalRequired: "Yes",
    defaultReminderDays: 60,
    reminderFrequency: "Weekly",
    categoryId: "CMP-0002",
    description: "Sample description 2",
    status: "Active",
  },
  {
    id: 3,
    categoryName: "Fitness Certificate",
    categoryCode: "FIT",
    applicableTo: "Vehicle",
    renewalRequired: "Yes",
    defaultReminderDays: 30,
    reminderFrequency: "Daily",
    categoryId: "CMP-0003",
    description: "Sample description 3",
    status: "Inactive",
  },
  {
    id: 4,
    categoryName: "PUC",
    categoryCode: "PUC",
    applicableTo: "Vehicle",
    renewalRequired: "Yes",
    defaultReminderDays: 15,
    reminderFrequency: "Daily",
    categoryId: "CMP-0004",
    description: "Sample description 4",
    status: "Active",
  },
  {
    id: 5,
    categoryName: "Factory Licence",
    categoryCode: "FLIC",
    applicableTo: "Facility",
    renewalRequired: "Yes",
    defaultReminderDays: 90,
    reminderFrequency: "Weekly",
    categoryId: "CMP-0005",
    description: "Sample description 5",
    status: "Active",
  },
  {
    id: 6,
    categoryName: "Fire NOC",
    categoryCode: "FNOC",
    applicableTo: "Facility",
    renewalRequired: "Yes",
    defaultReminderDays: 60,
    reminderFrequency: "Weekly",
    categoryId: "CMP-0006",
    description: "Sample description 6",
    status: "Active",
  },
  {
    id: 7,
    categoryName: "Building Certificate",
    categoryCode: "BLDC",
    applicableTo: "Facility",
    renewalRequired: "No",
    defaultReminderDays: 0,
    reminderFrequency: "Once",
    categoryId: "CMP-0007",
    description: "Sample description 7",
    status: "Active",
  },
  {
    id: 8,
    categoryName: "Machinery Inspection Certificate",
    categoryCode: "MIC",
    applicableTo: "Asset",
    renewalRequired: "Yes",
    defaultReminderDays: 30,
    reminderFrequency: "Weekly",
    categoryId: "CMP-0008",
    description: "Sample description 8",
    status: "Active",
  },
];

const ComplianceCategoryList = () => {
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
  const [selectedComplianceCategory, setSelectedComplianceCategory] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchComplianceCategorys = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.categoryId, item.categoryName, item.categoryCode, item.applicableTo]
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
    fetchComplianceCategorys();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedComplianceCategory(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedComplianceCategory(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedComplianceCategory(record);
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
          categoryId: `CMP-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedComplianceCategory?.id
            ? { ...item, ...values, categoryId: item.categoryId }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Compliance Category",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.categoryName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Compliance Category deleted successfully!");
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
      title: "CATEGORY ID",
      dataIndex: "categoryId",
      key: "categoryId",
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
      title: "CATEGORY NAME",
      dataIndex: "categoryName",
      key: "categoryName",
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
      title: "CATEGORY CODE",
      dataIndex: "categoryCode",
      key: "categoryCode",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "APPLICABLE TO",
      dataIndex: "applicableTo",
      key: "applicableTo",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "DEFAULT REMINDER DAYS",
      dataIndex: "defaultReminderDays",
      key: "defaultReminderDays",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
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
          <Tooltip title="View Compliance Category">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Compliance Category">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Compliance Category">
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
    "Category ID": item.categoryId,
    "Category Name": item.categoryName,
    "Category Code": item.categoryCode,
    "Applicable To": item.applicableTo,
    "Description": item.description,
    "Renewal Required": item.renewalRequired,
    "Default Reminder Days": item.defaultReminderDays,
    "Reminder Frequency": item.reminderFrequency,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <SafetyCertificateOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Compliance Document Category Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Compliance Category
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
                  SEARCH
                </span>
                <Input
                  placeholder="Category Name..."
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
                    fetchComplianceCategorys();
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
                onClick={() => handleExport("excel", exportData, "Compliance_Document_Category_Master")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Compliance_Document_Category_Master")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Compliance_Document_Category_Master")}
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
              scroll={{ x: 1220 }}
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
      <ComplianceCategoryModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        complianceCategoryData={selectedComplianceCategory}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <ComplianceCategoryViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedComplianceCategory}
      />
    </div>
  );
};

export default ComplianceCategoryList;
