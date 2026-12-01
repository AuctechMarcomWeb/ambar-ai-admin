import React, { useState, useEffect, useContext } from "react";
import {
  Table,
  Button,
  Input,
  Select,
  message,
  Pagination,
  Tooltip,
  Tag,
  DatePicker,
} from "antd";
import {
  AlertOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  FilterOutlined,
  UndoOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  UserOutlined,
  CalendarOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Bell } from "lucide-react";
import { getRequest } from "../../../Helpers";
import { AppContext } from "../../../Context/AppContext";
import { handleExport } from "../../../Utils/exportUtils";
import dayjs from "dayjs";

const { Option } = Select;
const { RangePicker } = DatePicker;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB");
};

const renderTextCell = (text) => (
  <Tooltip title={text || "—"}>
    <span className="truncate block">{text || "—"}</span>
  </Tooltip>
);

const renderDateCell = (text) => renderTextCell(formatDate(text));

const TaskAlerts = () => {
  // ---------- State ----------
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [dateRange, setDateRange] = useState([null, null]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const { user } = useContext(AppContext);

  // ---------- Fetch Alerts ----------
  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const isSuperAdmin =
        String(user?.role || "")
          .trim()
          .toLowerCase() === "superadmin";
      const sourceId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;
      const url = isSuperAdmin
        ? "TaskAlert/alerts"
        : `TaskAlert/alerts?assignPersonId=${sourceId || ""}`;

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiData = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedData = apiData.map((item) => ({
          id: item.id,
          taskTitle: item.taskTitle || "—",
          taskDescription: item.taskDescription || "—",
          assignPersonName: item.assignPersonName || "—",
          assignPersonRole: item.assignPersonRole || "—",
          taskDate: item.taskDate,
          taskStatus: item.taskStatus || "Pending",
          priority: item.priority || "Medium",
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }));

        setAlerts(transformedData);
        setTotalRecords(transformedData.length);
      } else {
        message.error(response?.data?.message || "Failed to fetch task alerts");
      }
    } catch (error) {
      console.error("Error fetching task alerts:", error);
      message.error(
        error?.response?.data?.message || "Failed to fetch task alerts"
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------- Effects ----------
  useEffect(() => {
    fetchAlerts();
  }, []);

  // ---------- Filter Logic ----------
  const getFilteredData = () => {
    let filtered = [...alerts];

    // Search filter
    if (search.trim()) {
      const term = search.toLowerCase();
      filtered = filtered.filter(
        (alert) =>
          alert.taskTitle?.toLowerCase().includes(term) ||
          alert.taskDescription?.toLowerCase().includes(term) ||
          alert.assignPersonName?.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (statusFilter !== "All") {
      filtered = filtered.filter((alert) => alert.taskStatus === statusFilter);
    }

    // Date filter
    if (dateFilter !== "All") {
      const now = dayjs();
      filtered = filtered.filter((alert) => {
        const taskDate = dayjs(alert.taskDate);
        if (dateFilter === "Today") return taskDate.isSame(now, "day");
        if (dateFilter === "Tomorrow")
          return taskDate.isSame(now.add(1, "day"), "day");
        if (dateFilter === "This Week") return taskDate.isSame(now, "week");
        if (dateFilter === "This Month") return taskDate.isSame(now, "month");
        return true;
      });
    }

    // Date range filter
    if (dateRange[0] && dateRange[1]) {
      const startDate = dayjs(dateRange[0]).startOf("day");
      const endDate = dayjs(dateRange[1]).endOf("day");
      filtered = filtered.filter((alert) => {
        const taskDate = dayjs(alert.taskDate);
        return taskDate.isBetween(startDate, endDate, null, "[]");
      });
    }

    return filtered;
  };

  const filteredData = getFilteredData();
  const paginatedData = filteredData.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  // ---------- Handlers ----------
  const resetFilters = () => {
    setStatusFilter("All");
    setDateFilter("All");
    setSearch("");
    setDateRange([null, null]);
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

  // ---------- Stats ----------
  const totalAlerts = alerts.length;
  const completedAlerts = alerts.filter(
    (item) => item.taskStatus === "Complete"
  ).length;
  const runningAlerts = alerts.filter(
    (item) => item.taskStatus === "Running"
  ).length;
  const pendingAlerts = alerts.filter(
    (item) => item.taskStatus === "Pending"
  ).length;

  const stats = [
    {
      title: "TOTAL ALERTS",
      value: totalAlerts,
      icon: <Bell />,
      textColor: "text-[#C74634]",
      iconBg: "bg-[#FEF2F0]",
      topBorder: "before:bg-[#C74634]",
    },
    {
      title: "COMPLETED",
      value: completedAlerts,
      icon: <CheckCircleOutlined />,
      textColor: "text-[#2E8B57]",
      iconBg: "bg-[#EAF7EF]",
      topBorder: "before:bg-[#2E8B57]",
    },
    {
      title: "RUNNING",
      value: runningAlerts,
      icon: <ClockCircleOutlined />,
      textColor: "text-[#2B6D8F]",
      iconBg: "bg-[#EAF5FD]",
      topBorder: "before:bg-[#2B6D8F]",
    },
    {
      title: "PENDING",
      value: pendingAlerts,
      icon: <WarningOutlined />,
      textColor: "text-[#C59A32]",
      iconBg: "bg-[#FCF3E7]",
      topBorder: "before:bg-[#C59A32]",
    },
  ];

  // ---------- Table Columns ----------
  const columns = [
    {
      title: "Sr No",
      key: "index",
      width: 70,
      align: "center",
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "TASK TITLE",
      dataIndex: "taskTitle",
      key: "taskTitle",
      width: 220,
      render: (text) => (
        <Tooltip title={text}>
          <span className="font-semibold truncate block">{text || "—"}</span>
        </Tooltip>
      ),
    },
    {
      title: "DESCRIPTION",
      dataIndex: "taskDescription",
      key: "taskDescription",
      width: 280,
      render: renderTextCell,
    },
    {
      title: "ASSIGNED TO",
      dataIndex: "assignPersonName",
      key: "assignPersonName",
      width: 180,
      render: (text, record) => (
        <Tooltip title={`${text} (${record.assignPersonRole})`}>
          <div className="flex items-center gap-2">
            <UserOutlined className="text-blue-500" />
            <span className="truncate block">{text || "—"}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "ROLE",
      dataIndex: "assignPersonRole",
      key: "assignPersonRole",
      width: 150,
      render: renderTextCell,
    },
    {
      title: "TASK DATE",
      dataIndex: "taskDate",
      key: "taskDate",
      width: 130,
      render: (text) => (
        <Tooltip title={formatDate(text)}>
          <div className="flex items-center gap-2">
            <CalendarOutlined className="text-gray-500" />
            <span>{formatDate(text)}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "PRIORITY",
      dataIndex: "priority",
      key: "priority",
      width: 110,
      align: "center",
      render: (priority) => {
        const colorMap = {
          High: { bg: "bg-red-100", text: "text-red-700" },
          Medium: { bg: "bg-orange-100", text: "text-orange-700" },
          Low: { bg: "bg-green-100", text: "text-green-700" },
        };
        const colors = colorMap[priority] || {
          bg: "bg-blue-100",
          text: "text-blue-700",
        };
        return (
          <Tooltip title={priority}>
            <span
              className={`inline-flex min-w-[70px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
            >
              {priority || "Medium"}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: "STATUS",
      dataIndex: "taskStatus",
      key: "taskStatus",
      width: 120,
      align: "center",
      render: (status) => {
        const statusMap = {
          Complete: { bg: "bg-green-100", text: "text-green-700" },
          Partial: { bg: "bg-yellow-100", text: "text-yellow-700" },
          Running: { bg: "bg-blue-100", text: "text-blue-700" },
          Cancel: { bg: "bg-red-100", text: "text-red-700" },
          Pending: { bg: "bg-gray-100", text: "text-gray-700" },
        };
        const colors = statusMap[status] || {
          bg: "bg-gray-100",
          text: "text-gray-700",
        };
        return (
          <Tooltip title={status}>
            <span
              className={`inline-flex min-w-[80px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
            >
              {status || "Pending"}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: "CREATED AT",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 130,
      render: renderDateCell,
    },
    {
      title: "UPDATED AT",
      dataIndex: "updatedAt",
      key: "updatedAt",
      width: 130,
      render: renderDateCell,
    },
  ];

  // ---------- Export Data ----------
  const exportData = filteredData.map((item, index) => ({
    "Sr No": index + 1,
    "Task Title": item.taskTitle,
    Description: item.taskDescription,
    "Assigned To": item.assignPersonName,
    Role: item.assignPersonRole,
    "Task Date": formatDate(item.taskDate),
    Priority: item.priority,
    Status: item.taskStatus,
    "Created At": formatDate(item.createdAt),
    "Updated At": formatDate(item.updatedAt),
  }));

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Stats */}
      {/* <div className="mb-3 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.title}
            className={`relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-3
      shadow-[0_10px_28px_rgba(15,23,42,0.08)]
      before:absolute before:left-0 before:top-0 before:h-[6px] before:w-full ${item.topBorder}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2
                  className={`text-[26px] font-extrabold leading-none ${item.textColor}`}
                >
                  {item.value}
                </h2>

                <p className="mt-2 text-sm font-medium uppercase tracking-[0.03em] text-slate-400">
                  {item.title}
                </p>
              </div>

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-3xl ${item.iconBg}`}
              >
                {React.cloneElement(item.icon, {
                  className: `text-[26px] ${item.textColor}`,
                })}
              </div>
            </div>
          </div>
        ))}
      </div> */}

      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Bell className="h-5 w-5 text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Task Alerts
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchAlerts}
              size="middle"
              className="!rounded-md !font-semibold"
            >
              Refresh
            </Button>
          </div>
        </div>

        <div className="p-4">
          {/* Filters */}
          {/* <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  STATUS
                </span>
                <Select
                  value={statusFilter}
                  onChange={setStatusFilter}
                  size="middle"
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Complete">Complete</Option>
                  <Option value="Partial">Partial</Option>
                  <Option value="Running">Running</Option>
                  <Option value="Cancel">Cancelled</Option>
                  <Option value="Pending">Pending</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  DATE FILTER
                </span>
                <Select
                  value={dateFilter}
                  onChange={setDateFilter}
                  size="middle"
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Today">Today</Option>
                  <Option value="Tomorrow">Tomorrow</Option>
                  <Option value="This Week">This Week</Option>
                  <Option value="This Month">This Month</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  DATE RANGE
                </span>
                <RangePicker
                  value={dateRange}
                  onChange={setDateRange}
                  size="middle"
                  format="DD/MM/YYYY"
                  className="w-full sm:!w-[260px]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Search tasks..."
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
                  onClick={() => setPage(1)}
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
                onClick={() =>
                  handleExport("excel", exportData, "Task_Alerts")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() => handleExport("csv", exportData, "Task_Alerts")}
                className="!rounded-md !border-0 !bg-[#0ea5e9] !font-semibold !text-white hover:!bg-[#0284c7]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Task_Alerts")}
                className="!rounded-md !border-0 !bg-[#8b5cf6] !font-semibold !text-white hover:!bg-[#7c3aed]"
              >
                Print
              </Button>
            </div>
          </div> */}

          {/* Table */}
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <Table
              columns={columns}
              dataSource={paginatedData}
              loading={loading}
              pagination={false}
              rowKey={(record) => record.id}
              scroll={{ x: "max-content" }}
              size="middle"
              className="custom-table"
            />
          </div>

          {/* Pagination */}
          <div className="mt-4 flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Showing {(page - 1) * pageSize + 1} to{" "}
              {Math.min(page * pageSize, filteredData.length)} of{" "}
              {filteredData.length} entries
            </div>
            <Pagination
              current={page}
              pageSize={pageSize}
              total={filteredData.length}
              onChange={handlePageChange}
              onShowSizeChange={handlePageChange}
              showSizeChanger
              showTotal={(total) => `Total ${total} alerts`}
              pageSizeOptions={["10", "20", "50", "100"]}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskAlerts;
