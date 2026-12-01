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
  EyeOutlined,
  FilterOutlined,
  RiseOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import PerformanceReportModal from "./PerformanceReportModal";
import PerformanceReportViewModal from "./PerformanceReportViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    employeeName: "Rahul Sharma",
    department: "Transport",
    assignedTasks: 24,
    completedTasks: 21,
    onTimeRate: 92,
    pendingTasks: 3,
    overdueTasks: 0,
    repeatedDelays: 0,
    lastVerification: "2026-11-29 by Rajesh Agarwal",
    reviewRemarks: "Consistent",
    performanceStatus: "On Track",
  },
  {
    id: 2,
    employeeName: "Amit Kumar",
    department: "Dispatch",
    assignedTasks: 31,
    completedTasks: 24,
    onTimeRate: 71,
    pendingTasks: 5,
    overdueTasks: 2,
    repeatedDelays: 3,
    lastVerification: "2026-11-27 by Rahul Sharma",
    reviewRemarks: "POD follow-ups getting delayed",
    performanceStatus: "Needs Attention",
  },
  {
    id: 3,
    employeeName: "Karan Mehta",
    department: "Maintenance",
    assignedTasks: 12,
    completedTasks: 6,
    onTimeRate: 48,
    pendingTasks: 3,
    overdueTasks: 3,
    repeatedDelays: 4,
    lastVerification: "2026-11-25 by Neha Singh",
    reviewRemarks: "Discuss workload in review meeting",
    performanceStatus: "Critical",
  },
  {
    id: 4,
    employeeName: "Vikas Gupta",
    department: "Dispatch",
    assignedTasks: 18,
    completedTasks: 17,
    onTimeRate: 95,
    pendingTasks: 1,
    overdueTasks: 0,
    repeatedDelays: 0,
    lastVerification: "2026-11-30 by Amit Kumar",
    reviewRemarks: "",
    performanceStatus: "On Track",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "On Track": "bg-green-100 text-green-700",
  "Needs Attention": "bg-red-100 text-red-700",
  "Critical": "bg-red-100 text-red-700",
};

const PerformanceReportList = () => {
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
  const [selectedPerformanceReport, setSelectedPerformanceReport] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchPerformanceReports = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.performanceStatus !== status) return false;
      if (!searchText) return true;
      return [item.employeeName, item.department]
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
    fetchPerformanceReports();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedPerformanceReport(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedPerformanceReport(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedPerformanceReport(record);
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
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedPerformanceReport?.id
            ? {
                ...item,
                ...values,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Employee",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.employeeName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Employee deleted successfully!");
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
      title: "EMPLOYEE NAME",
      dataIndex: "employeeName",
      key: "employeeName",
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
      title: "DEPARTMENT",
      dataIndex: "department",
      key: "department",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "ASSIGNED TASKS",
      dataIndex: "assignedTasks",
      key: "assignedTasks",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "COMPLETED TASKS",
      dataIndex: "completedTasks",
      key: "completedTasks",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "ON-TIME COMPLETION (%)",
      dataIndex: "onTimeRate",
      key: "onTimeRate",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "OVERDUE TASKS",
      dataIndex: "overdueTasks",
      key: "overdueTasks",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "PERFORMANCE",
      dataIndex: "performanceStatus",
      key: "performanceStatus",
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
      width: 80,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View Employee">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  // ========== EXPORT DATA ==========
  const exportData = allData.map((item) => ({
    "Employee Name": item.employeeName,
    "Department": item.department,
    "Assigned Tasks": item.assignedTasks,
    "Completed Tasks": item.completedTasks,
    "On-Time Completion (%)": item.onTimeRate,
    "Pending Tasks": item.pendingTasks,
    "Overdue Tasks": item.overdueTasks,
    "Repeated Delays": item.repeatedDelays,
    "Last Verification": item.lastVerification,
    "Human Review Remarks": item.reviewRemarks,
    "Performance": item.performanceStatus,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <RiseOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Employee Performance Report
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Subject to human review
            </span>
          </div>


        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  PERFORMANCE
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="On Track">On Track</Option>
                  <Option value="Needs Attention">Needs Attention</Option>
                  <Option value="Critical">Critical</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Employee Name..."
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
                    fetchPerformanceReports();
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
                onClick={() => handleExport("excel", exportData, "Employee_Performance_Report")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Employee_Performance_Report")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Employee_Performance_Report")}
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
      <PerformanceReportModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        employeeData={selectedPerformanceReport}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <PerformanceReportViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedPerformanceReport}
      />
    </div>
  );
};

export default PerformanceReportList;
