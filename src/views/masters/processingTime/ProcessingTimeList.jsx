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
  FieldTimeOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import ProcessingTimeModal from "./ProcessingTimeModal";
import ProcessingTimeViewModal from "./ProcessingTimeViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    ruleName: "Vehicle Waiting Time",
    module: "Transport",
    activityType: "Vehicle Waiting",
    standardDuration: 30,
    durationUnit: "Minutes",
    warningThreshold: 40,
    criticalThreshold: 60,
    ruleId: "OPT-0001",
    facility: "Noida Factory - Unit 1",
    vehicleType: "Truck",
    applicableWorkingHours: "24x7",
    effectiveFrom: "2026-02-11",
    effectiveTo: "2026-02-11",
    status: "Active",
  },
  {
    id: 2,
    ruleName: "Loading Time",
    module: "Dispatch",
    activityType: "Loading",
    standardDuration: 120,
    durationUnit: "Minutes",
    warningThreshold: 150,
    criticalThreshold: 180,
    ruleId: "OPT-0002",
    facility: "Gurugram Warehouse",
    vehicleType: "Trailer",
    applicableWorkingHours: "Office Hours (9AM - 6PM)",
    effectiveFrom: "2026-03-12",
    effectiveTo: "2026-03-12",
    status: "Active",
  },
  {
    id: 3,
    ruleName: "Unloading Time",
    module: "Dispatch",
    activityType: "Unloading",
    standardDuration: 90,
    durationUnit: "Minutes",
    warningThreshold: 110,
    criticalThreshold: 140,
    ruleId: "OPT-0003",
    facility: "Pune Factory - Unit 2",
    vehicleType: "Tempo",
    applicableWorkingHours: "Shift Hours",
    effectiveFrom: "2026-04-13",
    effectiveTo: "2026-04-13",
    status: "Inactive",
  },
  {
    id: 4,
    ruleName: "Dispatch Processing Time",
    module: "Dispatch",
    activityType: "Dispatch Processing",
    standardDuration: 45,
    durationUnit: "Minutes",
    warningThreshold: 60,
    criticalThreshold: 90,
    ruleId: "OPT-0004",
    facility: "Delhi Head Office",
    vehicleType: "Pickup",
    applicableWorkingHours: "24x7",
    effectiveFrom: "2026-05-14",
    effectiveTo: "2026-05-14",
    status: "Active",
  },
];

const ProcessingTimeList = () => {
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
  const [selectedProcessingTime, setSelectedProcessingTime] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchProcessingTimes = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [
        item.ruleId,
        item.ruleName,
        item.activityType,
        item.durationUnit,
        item.facility,
      ]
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
    fetchProcessingTimes();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedProcessingTime(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedProcessingTime(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedProcessingTime(record);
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
          ruleId: `OPT-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedProcessingTime?.id
            ? { ...item, ...values, ruleId: item.ruleId }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Processing Rule",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.ruleName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Processing Rule deleted successfully!");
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
      align: "center",
      responsive: ["lg", "xl"],
      render: (_, __, index) => (
        <Tooltip title={`Row ${index + 1}`}>
          <span>{(page - 1) * pageSize + index + 1}</span>
        </Tooltip>
      ),
    },

    {
      title: "RULE ID",
      dataIndex: "ruleId",
      key: "ruleId",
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
      title: "RULE NAME",
      dataIndex: "ruleName",
      key: "ruleName",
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
      title: "ACTIVITY TYPE",
      dataIndex: "activityType",
      key: "activityType",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "STANDARD DURATION",
      dataIndex: "standardDuration",
      key: "standardDuration",
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "DURATION UNIT",
      dataIndex: "durationUnit",
      key: "durationUnit",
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
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View Processing Rule">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Processing Rule">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Processing Rule">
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
    "Rule ID": item.ruleId,
    "Rule Name": item.ruleName,
    Module: item.module,
    "Activity Type": item.activityType,
    Facility: item.facility,
    "Vehicle Type": item.vehicleType,
    "Standard Duration": item.standardDuration,
    "Duration Unit": item.durationUnit,
    "Warning Threshold": item.warningThreshold,
    "Critical Threshold": item.criticalThreshold,
    "Applicable Working Hours": item.applicableWorkingHours,
    "Effective From": item.effectiveFrom,
    "Effective To": item.effectiveTo,
    Status: item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <FieldTimeOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Operational Processing Time Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Processing Rule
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
                  placeholder="Rule Name..."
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
                    fetchProcessingTimes();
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
                onClick={() =>
                  handleExport(
                    "excel",
                    exportData,
                    "Operational_Processing_Time_Master",
                  )
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() =>
                  handleExport(
                    "csv",
                    exportData,
                    "Operational_Processing_Time_Master",
                  )
                }
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport(
                    "print",
                    exportData,
                    "Operational_Processing_Time_Master",
                  )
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
      <ProcessingTimeModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        processingRuleData={selectedProcessingTime}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <ProcessingTimeViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedProcessingTime}
      />
    </div>
  );
};

export default ProcessingTimeList;
