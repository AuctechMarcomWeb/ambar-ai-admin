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
  AlertOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import AlertCenterModal from "./AlertCenterModal";
import AlertCenterViewModal from "./AlertCenterViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    eventType: "Loading / Unloading Delay",
    module: "Dispatch",
    priority: "High",
    referenceRecord: "LU-0002",
    description: "Loading started 50 min late at Bay 2 (forklift breakdown)",
    raisedAt: "2026-12-01 10:05",
    responsibleEmployee: "Amit Kumar",
    reportingSenior: "Rahul Sharma",
    directorsNotified: [],
    assignedTo: "Amit Kumar",
    escalationLevel: "Level 1 - Reporting Senior",
    acknowledgedAt: "2026-12-01 10:12",
    alertStatus: "Acknowledged",
    alertId: "ALT-0001",
    resolvedAt: "2026-11-21 11:30",
    resolutionAction: "Sample resolution action 1",
    verifiedBy: "Rahul Sharma",
  },
  {
    id: 2,
    eventType: "Missing POD",
    module: "Transport",
    priority: "Medium",
    referenceRecord: "TRIP-0004",
    description: "Signed POD not uploaded 72 hours after delivery",
    raisedAt: "2026-11-30 12:10",
    responsibleEmployee: "Amit Kumar",
    reportingSenior: "Rahul Sharma",
    directorsNotified: [],
    assignedTo: "Amit Kumar",
    escalationLevel: "Level 0 - Employee",
    alertStatus: "Assigned",
    alertId: "ALT-0002",
    acknowledgedAt: "2026-11-22 12:30",
    resolvedAt: "2026-11-22 12:30",
    resolutionAction: "Sample resolution action 2",
    verifiedBy: "Neha Singh",
  },
  {
    id: 3,
    eventType: "Document Expiring / Expired",
    module: "Compliance",
    priority: "Critical",
    referenceRecord: "CDOC-0004",
    description: "PUC of HR26 CD 5678 expired on 2026-11-28",
    raisedAt: "2026-11-28 09:00",
    responsibleEmployee: "Rahul Sharma",
    reportingSenior: "Manoj Jain",
    directorsNotified: ["Rajesh Agarwal","Sunita Agarwal","Manoj Jain"],
    assignedTo: "Rahul Sharma",
    escalationLevel: "Level 3 - Director",
    alertStatus: "Escalated",
    alertId: "ALT-0003",
    acknowledgedAt: "2026-11-23 13:30",
    resolvedAt: "2026-11-23 13:30",
    resolutionAction: "Sample resolution action 3",
    verifiedBy: "Rajesh Agarwal",
  },
  {
    id: 4,
    eventType: "Delivery Delay",
    module: "Transport",
    priority: "High",
    referenceRecord: "TRIP-0003",
    description: "Trip to Lucknow delayed by more than 24 hours",
    raisedAt: "2026-11-29 12:00",
    responsibleEmployee: "Rahul Sharma",
    reportingSenior: "Manoj Jain",
    directorsNotified: ["Rajesh Agarwal"],
    assignedTo: "Amit Kumar",
    escalationLevel: "Level 2 - HOD",
    alertStatus: "Open",
    alertId: "ALT-0004",
    acknowledgedAt: "2026-11-24 14:30",
    resolvedAt: "2026-11-24 14:30",
    resolutionAction: "Sample resolution action 4",
    verifiedBy: "Sunita Agarwal",
  },
  {
    id: 5,
    eventType: "Pending Expense Approval",
    module: "Expense",
    priority: "Low",
    referenceRecord: "TEX-0002",
    description: "Toll expense pending approval for 2 days",
    raisedAt: "2026-11-30 18:00",
    responsibleEmployee: "Rahul Sharma",
    reportingSenior: "Rajesh Agarwal",
    directorsNotified: [],
    assignedTo: "Rahul Sharma",
    escalationLevel: "Level 0 - Employee",
    acknowledgedAt: "2026-11-30 18:30",
    resolvedAt: "2026-12-01 09:15",
    resolutionAction: "Expense approved",
    verifiedBy: "Rajesh Agarwal",
    alertStatus: "Resolved",
    alertId: "ALT-0005",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Open": "bg-amber-100 text-amber-700",
  "Acknowledged": "bg-amber-100 text-amber-700",
  "Assigned": "bg-amber-100 text-amber-700",
  "Escalated": "bg-red-100 text-red-700",
  "Resolved": "bg-green-100 text-green-700",
};

const AlertCenterList = () => {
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
  const [selectedAlertCenter, setSelectedAlertCenter] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchAlertCenters = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.alertStatus !== status) return false;
      if (!searchText) return true;
      return [item.alertId, item.eventType, item.priority, item.referenceRecord, item.responsibleEmployee, item.escalationLevel, item.raisedAt]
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
    fetchAlertCenters();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedAlertCenter(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedAlertCenter(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedAlertCenter(record);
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
          alertId: `ALT-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedAlertCenter?.id
            ? {
                ...item,
                ...values,
                alertId: item.alertId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Alert",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.eventType}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Alert deleted successfully!");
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
      title: "ALERT ID",
      dataIndex: "alertId",
      key: "alertId",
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
      title: "EVENT TYPE",
      dataIndex: "eventType",
      key: "eventType",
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
      title: "PRIORITY",
      dataIndex: "priority",
      key: "priority",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "REFERENCE RECORD",
      dataIndex: "referenceRecord",
      key: "referenceRecord",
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
      title: "ESCALATION LEVEL",
      dataIndex: "escalationLevel",
      key: "escalationLevel",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "RAISED AT",
      dataIndex: "raisedAt",
      key: "raisedAt",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "ALERT STATUS",
      dataIndex: "alertStatus",
      key: "alertStatus",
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
          <Tooltip title="View Alert">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Alert">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Alert">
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
    "Alert ID": item.alertId,
    "Event Type": item.eventType,
    "Module": item.module,
    "Priority": item.priority,
    "Reference Record": item.referenceRecord,
    "Description": item.description,
    "Raised At": item.raisedAt,
    "Responsible Employee": item.responsibleEmployee,
    "Reporting Senior": item.reportingSenior,
    "Directors Notified": (item.directorsNotified || []).join(", "),
    "Assigned For Action": item.assignedTo,
    "Escalation Level": item.escalationLevel,
    "Acknowledged At": item.acknowledgedAt,
    "Resolved At": item.resolvedAt,
    "Resolution Action": item.resolutionAction,
    "Resolution Verified By": item.verifiedBy,
    "Alert Status": item.alertStatus,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <AlertOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Alert Center
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Acknowledged does not close the issue
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Alert
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  ALERT STATUS
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Open">Open</Option>
                  <Option value="Acknowledged">Acknowledged</Option>
                  <Option value="Assigned">Assigned</Option>
                  <Option value="Escalated">Escalated</Option>
                  <Option value="Resolved">Resolved</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Event Type..."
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
                    fetchAlertCenters();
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
                onClick={() => handleExport("excel", exportData, "Alert_Center")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Alert_Center")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Alert_Center")}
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
      <AlertCenterModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        alertData={selectedAlertCenter}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <AlertCenterViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedAlertCenter}
      />
    </div>
  );
};

export default AlertCenterList;
