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
  CheckSquareOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import TaskModal from "./TaskModal";
import TaskViewModal from "./TaskViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    title: "Renew PUC for HR26 CD 5678",
    instructions: "Get PUC done before expiry and upload certificate",
    priority: "High",
    deadline: "2026-12-05",
    assignedTo: "Rahul Sharma",
    assignedBy: "Rajesh Agarwal",
    department: "Transport",
    expectedDeliverables: "New PUC certificate",
    linkedModule: "Compliance Renewal",
    linkedRecord: "CDOC-0004",
    progressUpdate: "Vehicle booked for PUC test on 3rd Dec",
    status: "In Progress",
    taskId: "TSK-0001",
    attachments: "",
    completionEvidence: "",
    verifiedBy: "Rahul Sharma",
    verificationRemarks: "Sample verification remarks 1",
  },
  {
    id: 2,
    title: "Follow up delayed trip TRIP-0003",
    instructions: "Coordinate with driver and customer, update ETA",
    priority: "Critical",
    deadline: "2026-12-01",
    assignedTo: "Amit Kumar",
    assignedBy: "Rahul Sharma",
    department: "Dispatch",
    expectedDeliverables: "Updated ETA and delay reason",
    linkedModule: "Vehicle Trip",
    linkedRecord: "TRIP-0003",
    progressUpdate: "",
    status: "Pending",
    taskId: "TSK-0002",
    attachments: "",
    completionEvidence: "",
    verifiedBy: "Neha Singh",
    verificationRemarks: "Sample verification remarks 2",
  },
  {
    id: 3,
    title: "Repair corrugation machine roller",
    instructions: "Coordinate with vendor for roller repair",
    priority: "Medium",
    deadline: "2026-11-25",
    assignedTo: "Karan Mehta",
    assignedBy: "Neha Singh",
    department: "Maintenance",
    expectedDeliverables: "Machine running, repair report",
    linkedModule: "Maintenance Request",
    linkedRecord: "PRQ-0001",
    progressUpdate: "Roller sent to vendor",
    verifiedBy: "Neha Singh",
    verificationRemarks: "Machine tested OK",
    status: "Closed",
    taskId: "TSK-0003",
    attachments: "",
    completionEvidence: "",
  },
  {
    id: 4,
    title: "Collect missing POD for TRIP-0004",
    instructions: "Get signed POD from Reliance DC",
    priority: "Medium",
    deadline: "2026-11-30",
    assignedTo: "Amit Kumar",
    assignedBy: "Rahul Sharma",
    department: "Dispatch",
    expectedDeliverables: "Signed POD upload",
    linkedModule: "Operational Alert",
    linkedRecord: "ALT-0002",
    progressUpdate: "Requested scan from customer",
    status: "Submitted",
    taskId: "TSK-0004",
    attachments: "",
    completionEvidence: "",
    verifiedBy: "Sunita Agarwal",
    verificationRemarks: "Sample verification remarks 4",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Pending": "bg-amber-100 text-amber-700",
  "In Progress": "bg-amber-100 text-amber-700",
  "On Hold": "bg-amber-100 text-amber-700",
  "Submitted": "bg-amber-100 text-amber-700",
  "Closed": "bg-green-100 text-green-700",
  "Reopened": "bg-amber-100 text-amber-700",
};

const TaskList = () => {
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
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchTasks = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.taskId, item.title, item.assignedTo, item.priority, item.deadline, item.linkedModule]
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
    fetchTasks();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedTask(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedTask(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedTask(record);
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
          taskId: `TSK-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedTask?.id
            ? {
                ...item,
                ...values,
                taskId: item.taskId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Task",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.title}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Task deleted successfully!");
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
      title: "TASK ID",
      dataIndex: "taskId",
      key: "taskId",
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
      title: "TASK TITLE",
      dataIndex: "title",
      key: "title",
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
      title: "ASSIGNED TO",
      dataIndex: "assignedTo",
      key: "assignedTo",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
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
      title: "DEADLINE",
      dataIndex: "deadline",
      key: "deadline",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "LINKED MODULE",
      dataIndex: "linkedModule",
      key: "linkedModule",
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
          <Tooltip title="View Task">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Task">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Task">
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
    "Task ID": item.taskId,
    "Task Title": item.title,
    "Instructions": item.instructions,
    "Priority": item.priority,
    "Deadline": item.deadline,
    "Assigned To": item.assignedTo,
    "Assigned By": item.assignedBy,
    "Department": item.department,
    "Expected Deliverables": item.expectedDeliverables,
    "Linked Module": item.linkedModule,
    "Linked Record ID": item.linkedRecord,
    "Attachments": item.attachments,
    "Latest Progress Update": item.progressUpdate,
    "Completion Evidence": item.completionEvidence,
    "Verified By (Senior)": item.verifiedBy,
    "Verification Remarks": item.verificationRemarks,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <CheckSquareOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Task Management
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Task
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
                  <Option value="Pending">Pending</Option>
                  <Option value="In Progress">In Progress</Option>
                  <Option value="On Hold">On Hold</Option>
                  <Option value="Submitted">Submitted</Option>
                  <Option value="Closed">Closed</Option>
                  <Option value="Reopened">Reopened</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Task Title..."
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
                    fetchTasks();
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
                onClick={() => handleExport("excel", exportData, "Task_Management")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Task_Management")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Task_Management")}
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
      <TaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        taskData={selectedTask}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <TaskViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedTask}
      />
    </div>
  );
};

export default TaskList;
