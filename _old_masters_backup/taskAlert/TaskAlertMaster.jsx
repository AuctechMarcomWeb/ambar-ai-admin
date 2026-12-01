import React, { useState, useEffect, useContext } from "react";
import {
  Button,
  Input,
  Table,
  Select,
  Tooltip,
  message,
  Pagination,
  Tag,
  DatePicker,
  Space,
  Modal,
  Form,
  Spin,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  UndoOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  AlertOutlined,
} from "@ant-design/icons";
import { getRequest, postRequest, putRequest, deleteRequest } from "../../../Helpers";
import { handleExport } from "../../../Utils/exportUtils";
import TaskAlertModal from "./TaskAlertModal";
import dayjs from "dayjs";
import { AppContext } from "../../../Context/AppContext";

const { Option } = Select;
const { RangePicker } = DatePicker;
const { confirm } = Modal;

const EMPTY_TEXT = "—";

const TaskAlertMaster = () => {
  const { user } = useContext(AppContext);
  const isSuperAdmin =
    String(user?.role || "").trim().toLowerCase() === "superadmin";
  const currentUserSourceId =
    user?.sourceId ?? user?.SourceId ?? user?.sourceID;
  // ========== STATE ==========
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filters
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterAssignee, setFilterAssignee] = useState(undefined);
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState([null, null]);

  // Dropdowns
  const [assignees, setAssignees] = useState([]);
  const [assigneesLoading, setAssigneesLoading] = useState(false);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedTask, setSelectedTask] = useState(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingTask, setViewingTask] = useState(null);
  const [completeModalVisible, setCompleteModalVisible] = useState(false);
  const [completingTask, setCompletingTask] = useState(null);

  // ========== FETCH ASSIGNEES ==========
  const fetchAssignees = async () => {
    try {
      setAssigneesLoading(true);
      const response = await getRequest("Users?PageSize=1000");
      if (response?.data?.success) {
        const data = Array.isArray(response.data.data) ? response.data.data : [];
        setAssignees(
          data
            .filter((item) => item.status !== "Inactive")
            .map((item) => ({
              // TaskAlert expects the linked master record ID, not the Users table ID.
              id: item.sourceId ?? item.SourceId ?? item.sourceID ?? item.id,
              name: item.name || item.username || "Unknown",
              role: item.role || "", // <-- ROLE ADD KARO
              designation: item.designation || "", // <-- DESIGNATION BHI ADD KARO
            }))
        );
      }
    } catch (error) {
      console.error("Error fetching assignees:", error);
    } finally {
      setAssigneesLoading(false);
    }
  };

  // ========== FETCH TASKS ==========
  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (filterStatus !== "all") params.append("TaskStatus", filterStatus);

      const isSuperAdmin =
        String(user?.role || "").trim().toLowerCase() === "superadmin";
      const sourceId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;

      if (isSuperAdmin) {
        if (filterAssignee) params.append("AssignPersonId", filterAssignee);
      } else if (sourceId) {
        params.append("AssignPersonId", String(sourceId));
      }
      if (search.trim()) params.append("SearchText", search.trim());
      if (dateRange[0]) params.append("DateFrom", dateRange[0].format("YYYY-MM-DD"));
      if (dateRange[1]) params.append("DateTo", dateRange[1].format("YYYY-MM-DD"));
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString ? `TaskAlert?${queryString}` : "TaskAlert";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const data = Array.isArray(response.data.data) ? response.data.data : [];
        const transformed = data.map((item) => ({
          id: item.id,
          taskDate: item.taskDate ? dayjs(item.taskDate).format("DD/MM/YYYY") : "—",
          taskTitle: item.taskTitle || "—",
          taskDescription: item.taskDescription || "—",
          taskStatus: item.taskStatus || "Pending",
          partialRemark: item.partialRemark || "—",
          assignPersonId: item.assignPersonId,
          assignPersonName: item.assignPersonName || "—",
          rawData: item,
        }));

        setTasks(transformed);
        setTotalRecords(response.data.pagination?.totalRecords || data.length);
      } else {
        message.error(response?.data?.message || "Failed to fetch tasks");
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
      message.error(error?.response?.data?.message || "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchAssignees();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [
    filterStatus,
    filterAssignee,
    search,
    dateRange,
    page,
    pageSize,
    user?.role,
    user?.sourceId,
    user?.SourceId,
    user?.sourceID,
  ]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedTask(null);
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedTask(record.rawData);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setViewingTask(record.rawData);
    setViewModalVisible(true);
  };

  const handleCompleteTask = (record) => {
    setCompletingTask(record.rawData);
    setCompleteModalVisible(true);
  };

  const handleCompleteTaskSubmit = async (values) => {
    try {
      const payload = {
        taskDate: completingTask.taskDate ? dayjs(completingTask.taskDate).toISOString() : new Date().toISOString(),
        taskTitle: completingTask.taskTitle,
        taskDescription: completingTask.taskDescription,
        taskStatus: values.taskStatus,
        assignPersonId: completingTask.assignPersonId,
        assignPersonName: completingTask.assignPersonName,
        partialRemark: values.partialRemark || "",
      };

      const response = await putRequest({
        url: `TaskAlert/${completingTask.id}`,
        cred: payload,
      });

      if (response?.data?.success) {
        message.success("Task completed successfully!");
        setCompleteModalVisible(false);
        setCompletingTask(null);
        fetchTasks();
      } else {
        message.error(response?.data?.message || "Failed to complete task");
      }
    } catch (error) {
      console.error("Error completing task:", error);
      message.error(error?.response?.data?.message || "Failed to complete task");
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Task Alert",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete task "${record.taskTitle}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`TaskAlert/${record.id}`);
          if (response?.data?.success) {
            message.success("Task deleted successfully!");
            fetchTasks();
          } else {
            message.error(response?.data?.message || "Failed to delete task");
          }
        } catch (error) {
          console.error("Error deleting task:", error);
          message.error(error?.response?.data?.message || "Failed to delete task");
        }
      },
    });
  };

  const resetFilters = () => {
    setFilterStatus("all");
    setFilterAssignee(undefined);
    setSearch("");
    setDateRange([null, null]);
    setPage(1);
    message.success("Filters reset!");
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Complete":
        return <CheckCircleOutlined style={{ color: "#16a34a" }} />;
      case "Partial":
        return <ClockCircleOutlined style={{ color: "#f59e0b" }} />;
      case "Running":
        return <AlertOutlined style={{ color: "#06b6d4" }} />;
      case "Cancel":
      default:
        return <AlertOutlined style={{ color: "#dc2626" }} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Complete":
        return "green";
      case "Partial":
        return "orange";
      case "Running":
        return "cyan";
      case "Cancel":
      default:
        return "red";
    }
  };

  // ========== TABLE COLUMNS ==========
  const columns = [
    {
      title: "Sr.No",
      key: "index",
      align: "center",
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "TASK DATE",
      dataIndex: "taskDate",
      key: "taskDate",

      render: (text) => (
        <Tooltip title={text}>
          <span className="block truncate">{text || EMPTY_TEXT}</span>
        </Tooltip>
      ),
    },
    {
      title: "TASK TITLE",
      dataIndex: "taskTitle",
      key: "taskTitle",

      render: (text) => (
        <Tooltip title={text}>
          <span className="block truncate font-semibold">{text || EMPTY_TEXT}</span>
        </Tooltip>
      ),
    },
    {
      title: "DESCRIPTION",
      dataIndex: "taskDescription",
      key: "taskDescription",
  
      render: (text) => (
        <Tooltip title={text}>
          <span className="block truncate text-sm">{text || EMPTY_TEXT}</span>
        </Tooltip>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "taskStatus",
      key: "taskStatus",

      align: "center",
      render: (status) => (
        <Tooltip title={status}>
          <Tag
            icon={getStatusIcon(status)}
            color={getStatusColor(status)}
            className="!rounded-full !font-semibold"
          >
            {status || EMPTY_TEXT}
          </Tag>
        </Tooltip>
      ),
    },
    {
      title: "ASSIGNED TO",
      dataIndex: "assignPersonName",
      key: "assignPersonName",
      render: (text) => (
        <Tooltip title={text}>
          <span className="block truncate font-medium">{text || EMPTY_TEXT}</span>
        </Tooltip>
      ),
    },
    {
      title: "REMARK",
      dataIndex: "partialRemark",
      key: "partialRemark",

      render: (text) => (
        <Tooltip title={text}>
          <span className="block truncate text-sm text-slate-600">{text || EMPTY_TEXT}</span>
        </Tooltip>
      ),
    },
    {
      title: "ACTIONS",
      key: "actions",

      align: "center",

      render: (_, record) => (
        <Space size={6}>
          <Tooltip title="View">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>
          <Tooltip title={record.taskStatus === "Complete" ? "Task already completed" : "Complete Task"}>
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => handleCompleteTask(record)}
              disabled={record.taskStatus === "Complete"}
              style={{ backgroundColor: "#16a34a" }}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Button
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // ========== EXPORT DATA ==========
  const exportData = tasks.map((item, index) => ({
    "Sr No": (page - 1) * pageSize + index + 1,
    "Task Date": item.taskDate,
    "Task Title": item.taskTitle,
    Description: item.taskDescription,
    Status: item.taskStatus,
    "Assigned To": item.assignPersonName,
    Remark: item.partialRemark,
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        {/* Header */}
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <AlertOutlined className="text-[18px] text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">Task Alert Master</span>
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
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:gap-3">
              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  Search
                </span>
                <Input
                  placeholder="Search tasks..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[200px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  Assigned To
                </span>
                <Select
                  showSearch
                  allowClear
                  value={filterAssignee}
                  onChange={setFilterAssignee}
                  loading={assigneesLoading}
                  placeholder="Select assignee"
                  optionFilterProp="label"
                  size="middle"
                  className="w-full sm:!w-[200px]"
                  options={assignees.map((a) => ({
                    value: a.id,
                    label: a.name,
                  }))}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  Date Range
                </span>
                <RangePicker
                  value={dateRange}
                  onChange={setDateRange}
                  format="DD/MM/YYYY"
                  size="middle"
                  className="!w-full sm:!w-[280px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  Status
                </span>
                <Select
                  value={filterStatus}
                  onChange={setFilterStatus}
                  size="middle"
                  className="w-full sm:!w-[130px]"
                >
                  <Option value="all">All</Option>
                  <Option value="Running">Running</Option>
                  <Option value="Complete">Complete</Option>
                  <Option value="Partial">Partial</Option>
                  <Option value="Cancel">Cancel</Option>
                </Select>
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
                onClick={() => handleExport("excel", exportData, "Task_Alerts")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() => handleExport("csv", exportData, "Task_Alerts")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Task_Alerts")}
                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white hover:!bg-gray-600"
              >
                Print
              </Button>
            </div>
          </div>

          {/* Table */}
  {/* Table */}
<div className="w-full overflow-x-auto rounded-lg border border-gray-100">
  <Table
    columns={columns}
    dataSource={tasks}
    rowKey="id"
    loading={loading}
    pagination={false}
    size="small"
    locale={{ emptyText: "No tasks found" }}
  />
</div>

          {/* Pagination */}
          <div className="mt-3 flex justify-end">
            <Pagination
              current={page}
              pageSize={pageSize}
              total={totalRecords}
              onChange={(p, s) => {
                setPage(p);
                if (s !== pageSize) setPageSize(s);
              }}
              showSizeChanger
              showTotal={(total) => `Total ${total} tasks`}
              pageSizeOptions={["5", "10", "20", "50"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* Modal */}
      <TaskAlertModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        taskData={selectedTask}
        assignees={assignees}
        currentUserRole={user?.role}
        currentUserId={isSuperAdmin ? undefined : currentUserSourceId}
        onSuccess={fetchTasks}
      />

      {/* View Modal */}
      {viewModalVisible && (
        <Modal
          title="View Task Alert"
          open={viewModalVisible}
          onCancel={() => setViewModalVisible(false)}
          footer={[
            <Button key="close" onClick={() => setViewModalVisible(false)}>
              Close
            </Button>,
          ]}
          width={600}
        >
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="font-semibold text-slate-600">Task Date:</span>
                <p className="mt-1">{viewingTask?.taskDate ? dayjs(viewingTask.taskDate).format("DD/MM/YYYY") : EMPTY_TEXT}</p>
              </div>
              <div>
                <span className="font-semibold text-slate-600">Status:</span>
                <p className="mt-1">
                  <Tag
                    color={getStatusColor(viewingTask?.taskStatus)}
                    className="!rounded-full !font-semibold"
                  >
                    {viewingTask?.taskStatus || EMPTY_TEXT}
                  </Tag>
                </p>
              </div>
            </div>

            <div>
              <span className="font-semibold text-slate-600">Task Title:</span>
              <p className="mt-1">{viewingTask?.taskTitle || EMPTY_TEXT}</p>
            </div>

            <div>
              <span className="font-semibold text-slate-600">Description:</span>
              <p className="mt-1 text-sm">{viewingTask?.taskDescription || EMPTY_TEXT}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="font-semibold text-slate-600">Assigned To:</span>
                <p className="mt-1">{viewingTask?.assignPersonName || EMPTY_TEXT}</p>
              </div>
              <div>
                <span className="font-semibold text-slate-600">Remark:</span>
                <p className="mt-1 text-sm">{viewingTask?.partialRemark || EMPTY_TEXT}</p>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Complete Task Modal */}
      {completeModalVisible && completingTask && (
        <Modal
          title="Complete Task"
          open={completeModalVisible}
          onCancel={() => setCompleteModalVisible(false)}
          footer={null}
          width={500}
          centered
          destroyOnClose
          closable={false}
        >
          {/* Task Details */}
          <div
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "12px 14px",
              marginBottom: "16px",
            }}
          >
            {/* Heading */}
            <div
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: "8px",
              }}
            >
              Task Details
            </div>

            {/* Task Title */}
            <div
              style={{
                fontSize: "15px",
                fontWeight: 600,
                color: "#1e293b",
                marginBottom: "4px",
              }}
            >
              {completingTask.taskTitle || "Untitled Task"}
            </div>

            {/* Task Description */}
            <div
              style={{
                fontSize: "13px",
                color: "#64748b",
                lineHeight: "1.5",
              }}
            >
              {completingTask.taskDescription || "No description available"}
            </div>
          </div>

          {/* Complete Task Form */}
          <CompleteTaskModalForm
            taskData={completingTask}
            onClose={() => setCompleteModalVisible(false)}
            onSubmit={handleCompleteTaskSubmit}
          />
        </Modal>
      )}
    </div>
  );
};

// ========== COMPLETE TASK MODAL FORM ==========
const CompleteTaskModalForm = ({ taskData, onClose, onSubmit }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await onSubmit(values);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spin spinning={loading}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
        initialValues={{
          taskStatus: "Complete",
          partialRemark: "",
        }}
      >
        {/* <div className="mb-3 rounded-lg bg-slate-50 p-3">
          <p className="text-sm font-semibold text-slate-700">{taskData?.taskTitle}</p>
          <p className="mt-1 text-xs text-slate-600">{taskData?.taskDescription}</p>
        </div> */}

        <Form.Item
          label={<span style={{ fontWeight: 600 }}>Status</span>}
          name="taskStatus"
          rules={[{ required: true, message: "Please select status" }]}
          style={{ marginBottom: 12 }}
        >
          <Select size="middle" placeholder="Select status">
            <Option value="Running">Running</Option>
            <Option value="Complete">Complete</Option>
            <Option value="Partial">Partial</Option>
            <Option value="Cancel">Cancel</Option>
          </Select>
        </Form.Item>

        <Form.Item
          label={<span style={{ fontWeight: 600 }}>Remarks</span>}
          name="partialRemark"
          style={{ marginBottom: 16 }}
        >
          <Input.TextArea
            placeholder="Enter remarks (optional)"
            rows={3}
            maxLength={250}
            showCount
          />
        </Form.Item>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button size="middle" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            size="middle"
            style={{ backgroundColor: "#16a34a" }}
          >
            Complete Task
          </Button>
        </div>
      </Form>
    </Spin>
  );
};

export default TaskAlertMaster;
