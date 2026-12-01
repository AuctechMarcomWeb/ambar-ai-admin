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
  ContainerOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import LoadingUnloadingModal from "./LoadingUnloadingModal";
import LoadingUnloadingViewModal from "./LoadingUnloadingViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    activityType: "Unloading",
    vehicleNumber: "UP16 AB 1234",
    gateEntryRef: "GE-0001",
    bayLocation: "Dock A",
    responsibleEmployee: "Vikas Gupta",
    team: "Team A (4 persons)",
    scheduledStartTime: "2026-12-01 08:30",
    actualStartTime: "2026-12-01 08:50",
    actualCompletionTime: "2026-12-01 10:15",
    standardTime: 90,
    waitingTime: "0h 20m",
    processingTime: "1h 25m",
    materialDescription: "Kraft paper reels",
    quantity: 12,
    unit: "TON",
    weightKg: 12000,
    verifiedBy: "Rahul Sharma",
    status: "Verified",
    recordId: "LU-0001",
    photos: "",
    delayReason: "Sample delay reason 1",
    delayDepartment: "Transport",
  },
  {
    id: 2,
    activityType: "Loading",
    vehicleNumber: "HR26 CD 5678",
    gateEntryRef: "GE-0002",
    bayLocation: "Bay 2",
    responsibleEmployee: "Amit Kumar",
    team: "Team B (6 persons)",
    scheduledStartTime: "2026-12-01 09:15",
    actualStartTime: "2026-12-01 10:05",
    actualCompletionTime: "",
    standardTime: 120,
    waitingTime: "0h 50m",
    processingTime: "",
    materialDescription: "Corrugated boxes 5 ply",
    quantity: 4500,
    unit: "PCS",
    weightKg: 6800,
    delayReason: "Forklift breakdown",
    delayDepartment: "Maintenance",
    verifiedBy: "",
    status: "Delayed",
    recordId: "LU-0002",
    photos: "",
  },
  {
    id: 3,
    activityType: "Loading",
    vehicleNumber: "MH12 GH 3456",
    gateEntryRef: "GE-0004",
    bayLocation: "Bay 1",
    responsibleEmployee: "Vikas Gupta",
    team: "Team A (4 persons)",
    scheduledStartTime: "2026-12-01 13:00",
    actualStartTime: "",
    actualCompletionTime: "",
    standardTime: 120,
    waitingTime: "",
    processingTime: "",
    materialDescription: "Printed cartons",
    quantity: 3000,
    unit: "PCS",
    weightKg: 4200,
    verifiedBy: "",
    status: "Scheduled",
    recordId: "LU-0003",
    photos: "",
    delayReason: "Sample delay reason 3",
    delayDepartment: "Finance",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Scheduled": "bg-amber-100 text-amber-700",
  "In Progress": "bg-amber-100 text-amber-700",
  "Completed": "bg-green-100 text-green-700",
  "Delayed": "bg-red-100 text-red-700",
  "Verified": "bg-green-100 text-green-700",
};

// "YYYY-MM-DD HH:mm" -> "Xh Ym" difference
const calcDuration = (from, to) => {
  if (!from || !to) return "";
  const minutes = Math.round(
    (new Date(to.replace(" ", "T")) - new Date(from.replace(" ", "T"))) / 60000,
  );
  if (Number.isNaN(minutes) || minutes < 0) return "";
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

const LoadingUnloadingList = () => {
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
  const [selectedLoadingUnloading, setSelectedLoadingUnloading] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchLoadingUnloadings = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.recordId, item.activityType, item.vehicleNumber, item.bayLocation, item.responsibleEmployee, item.waitingTime, item.processingTime]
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
    fetchLoadingUnloadings();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedLoadingUnloading(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedLoadingUnloading(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedLoadingUnloading(record);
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
          recordId: `LU-${String(nextId).padStart(4, "0")}`,
          waitingTime: calcDuration(values.scheduledStartTime, values.actualStartTime),
          processingTime: calcDuration(values.actualStartTime, values.actualCompletionTime),
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedLoadingUnloading?.id
            ? {
                ...item,
                ...values,
                recordId: item.recordId,
                waitingTime: calcDuration(values.scheduledStartTime, values.actualStartTime),
                processingTime: calcDuration(values.actualStartTime, values.actualCompletionTime),
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Loading Record",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.activityType}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Loading Record deleted successfully!");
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
      title: "RECORD ID",
      dataIndex: "recordId",
      key: "recordId",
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
      title: "ACTIVITY TYPE",
      dataIndex: "activityType",
      key: "activityType",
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
      title: "VEHICLE NUMBER",
      dataIndex: "vehicleNumber",
      key: "vehicleNumber",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "LOADING / UNLOADING LOCATION",
      dataIndex: "bayLocation",
      key: "bayLocation",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "RESPONSIBLE EMPLOYEE",
      dataIndex: "responsibleEmployee",
      key: "responsibleEmployee",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "WAITING TIME",
      dataIndex: "waitingTime",
      key: "waitingTime",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "PROCESSING TIME",
      dataIndex: "processingTime",
      key: "processingTime",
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
      width: 170,
      align: "center",
      render: (value) => (
        <Tooltip title={value}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              STATUS_COLORS[value] || "bg-gray-100 text-gray-700"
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
          <Tooltip title="View Loading Record">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Loading Record">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Loading Record">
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
    "Record ID": item.recordId,
    "Activity Type": item.activityType,
    "Vehicle Number": item.vehicleNumber,
    "Gate Entry ID": item.gateEntryRef,
    "Loading / Unloading Location": item.bayLocation,
    "Responsible Employee": item.responsibleEmployee,
    "Team": item.team,
    "Scheduled Start Time": item.scheduledStartTime,
    "Actual Start Time": item.actualStartTime,
    "Actual Completion Time": item.actualCompletionTime,
    "Standard Processing Time (Minutes)": item.standardTime,
    "Waiting Time": item.waitingTime,
    "Processing Time": item.processingTime,
    "Material Description": item.materialDescription,
    "Quantity": item.quantity,
    "Unit": item.unit,
    "Weight (KG)": item.weightKg,
    "Photographs / Documents": item.photos,
    "Delay Reason": item.delayReason,
    "Delay Responsible Department": item.delayDepartment,
    "Completion Verified By": item.verifiedBy,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <ContainerOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Loading & Unloading
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Loading Record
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
                  <Option value="Scheduled">Scheduled</Option>
                  <Option value="In Progress">In Progress</Option>
                  <Option value="Completed">Completed</Option>
                  <Option value="Delayed">Delayed</Option>
                  <Option value="Verified">Verified</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Activity Type..."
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
                    fetchLoadingUnloadings();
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
                onClick={() => handleExport("excel", exportData, "Loading_Unloading")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Loading_Unloading")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Loading_Unloading")}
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
              scroll={{ x: 1560 }}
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
      <LoadingUnloadingModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        loadingRecordData={selectedLoadingUnloading}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <LoadingUnloadingViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedLoadingUnloading}
      />
    </div>
  );
};

export default LoadingUnloadingList;
