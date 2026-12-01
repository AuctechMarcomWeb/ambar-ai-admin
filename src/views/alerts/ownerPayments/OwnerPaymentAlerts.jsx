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
  DollarOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  FilterOutlined,
  UndoOutlined,
  HomeOutlined,
  UserOutlined,
  ReloadOutlined,
  ClockCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { Wallet } from "lucide-react";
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

const formatCurrency = (amount) => {
  return `AED ${Number(amount || 0).toLocaleString()}`;
};

const renderTextCell = (text) => (
  <Tooltip title={text || "—"}>
    <span className="truncate block">{text || "—"}</span>
  </Tooltip>
);

const renderDateCell = (text) => renderTextCell(formatDate(text));

const OwnerPaymentAlerts = () => {
  // ---------- State ----------
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [daysFilter, setDaysFilter] = useState("All");
  const [dateRange, setDateRange] = useState([null, null]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const { user } = useContext(AppContext);

  // ---------- Fetch Alerts ----------
  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const alertsResponse = await getRequest(
        "dashboard/owner-payment-alerts?daysAhead=7"
      );

      if (alertsResponse?.data?.success) {
        const apiData = Array.isArray(alertsResponse.data.data?.alerts)
          ? alertsResponse.data.data.alerts
          : [];

        const transformedData = apiData.map((item) => ({
          id: `${item.ownerId}-${item.installmentNo}`,
          ownerName: item.ownerName || "—",
          campName: item.campName || "—",
          installmentNo: item.installmentNo,
          dueDate: item.dueDate,
          daysUntilDue: item.daysUntilDue,
          balanceAmount: item.balanceAmount || 0,
          ownerId: item.ownerId,
        }));

        setAlerts(transformedData);
        setTotalRecords(transformedData.length);
      } else {
        message.error(
          alertsResponse?.data?.message ||
            "Failed to fetch owner payment alerts"
        );
      }

      // Fetch summary
      const summaryResponse = await getRequest("dashboard/owner-month-summary");
      if (summaryResponse?.data?.success) {
        setSummary(summaryResponse.data.data);
      }
    } catch (error) {
      console.error("Error fetching owner payment alerts:", error);
      message.error(
        error?.response?.data?.message || "Failed to fetch owner payment alerts"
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
          alert.ownerName?.toLowerCase().includes(term) ||
          alert.campName?.toLowerCase().includes(term) ||
          String(alert.installmentNo)?.includes(term)
      );
    }

    // Status filter
    if (statusFilter !== "All") {
      filtered = filtered.filter((alert) => {
        if (statusFilter === "Due Today") return alert.daysUntilDue === 0;
        if (statusFilter === "Upcoming") return alert.daysUntilDue > 0;
        return true;
      });
    }

    // Days filter
    if (daysFilter !== "All") {
      const days = parseInt(daysFilter);
      filtered = filtered.filter((alert) => alert.daysUntilDue <= days);
    }

    // Date range filter
    if (dateRange[0] && dateRange[1]) {
      const startDate = dayjs(dateRange[0]).startOf("day");
      const endDate = dayjs(dateRange[1]).endOf("day");
      filtered = filtered.filter((alert) => {
        const dueDate = dayjs(alert.dueDate);
        return dueDate.isBetween(startDate, endDate, null, "[]");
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
    setDaysFilter("All");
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

  const getStatusText = (daysUntilDue) => {
    if (daysUntilDue === 0) return "Due Today";
    if (daysUntilDue === 1) return "Due Tomorrow";
    return `Due in ${daysUntilDue} days`;
  };

  // ---------- Stats ----------
  const totalAlerts = alerts.length;
  const dueTodayAlerts = alerts.filter((item) => item.daysUntilDue === 0).length;
  const upcomingAlerts = alerts.filter(
    (item) => item.daysUntilDue > 0 && item.daysUntilDue <= 2
  ).length;
  const scheduledAlerts = alerts.filter(
    (item) => item.daysUntilDue > 2
  ).length;

  const stats = [
    {
      title: "TOTAL ALERTS",
      value: totalAlerts,
      icon: <Wallet />,
      textColor: "text-[#C74634]",
      iconBg: "bg-[#FEF2F0]",
      topBorder: "before:bg-[#C74634]",
    },
    {
      title: "DUE TODAY",
      value: dueTodayAlerts,
      icon: <WarningOutlined />,
      textColor: "text-[#DC2626]",
      iconBg: "bg-[#FEE2E2]",
      topBorder: "before:bg-[#DC2626]",
    },
    {
      title: "UPCOMING (≤2 DAYS)",
      value: upcomingAlerts,
      icon: <ClockCircleOutlined />,
      textColor: "text-[#EA580C]",
      iconBg: "bg-[#FFF7ED]",
      topBorder: "before:bg-[#EA580C]",
    },
    {
      title: "SCHEDULED",
      value: scheduledAlerts,
      icon: <DollarOutlined />,
      textColor: "text-[#2B6D8F]",
      iconBg: "bg-[#EAF5FD]",
      topBorder: "before:bg-[#2B6D8F]",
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
      title: "OWNER NAME",
      dataIndex: "ownerName",
      key: "ownerName",
      width: 200,
      render: (text) => (
        <Tooltip title={text}>
          <div className="flex items-center gap-2">
            <UserOutlined className="text-blue-500" />
            <span className="font-semibold truncate block">{text || "—"}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "CAMP NAME",
      dataIndex: "campName",
      key: "campName",
      width: 180,
      render: (text) => (
        <Tooltip title={text}>
          <div className="flex items-center gap-2">
            <HomeOutlined className="text-purple-500" />
            <span className="truncate block">{text || "—"}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "INSTALLMENT NO",
      dataIndex: "installmentNo",
      key: "installmentNo",
      width: 140,
      align: "center",
      render: (text) => (
        <Tooltip title={`Installment #${text}`}>
          <span className="font-mono text-sm font-semibold text-blue-600">
            #{text || "—"}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "DUE DATE",
      dataIndex: "dueDate",
      key: "dueDate",
      width: 130,
      render: renderDateCell,
    },
    {
      title: "DAYS UNTIL DUE",
      dataIndex: "daysUntilDue",
      key: "daysUntilDue",
      width: 150,
      align: "center",
      render: (text) => {
        let colors;
        if (text === 0) {
          colors = { bg: "bg-red-100", text: "text-red-700" };
        } else if (text <= 2) {
          colors = { bg: "bg-orange-100", text: "text-orange-700" };
        } else {
          colors = { bg: "bg-blue-100", text: "text-blue-700" };
        }

        return (
          <Tooltip title={getStatusText(text)}>
            <span
              className={`inline-flex min-w-[120px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
            >
              {getStatusText(text)}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: "BALANCE AMOUNT",
      dataIndex: "balanceAmount",
      key: "balanceAmount",
      width: 150,
      align: "right",
      render: (text) => (
        <Tooltip title={formatCurrency(text)}>
          <span className="font-semibold text-blue-600">
            {formatCurrency(text)}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "daysUntilDue",
      key: "status",
      width: 120,
      align: "center",
      render: (text) => {
        let colors;
        let displayText;

        if (text === 0) {
          colors = { bg: "bg-red-100", text: "text-red-700" };
          displayText = "Due Today";
        } else if (text <= 2) {
          colors = { bg: "bg-orange-100", text: "text-orange-700" };
          displayText = "Upcoming";
        } else {
          colors = { bg: "bg-blue-100", text: "text-blue-700" };
          displayText = "Scheduled";
        }

        return (
          <Tooltip title={displayText}>
            <span
              className={`inline-flex min-w-[90px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
            >
              {displayText}
            </span>
          </Tooltip>
        );
      },
    },
  ];

  // ---------- Export Data ----------
  const exportData = filteredData.map((item, index) => ({
    "Sr No": index + 1,
    "Owner Name": item.ownerName,
    "Camp Name": item.campName,
    "Installment No": item.installmentNo,
    "Due Date": formatDate(item.dueDate),
    "Days Until Due": item.daysUntilDue,
    "Balance Amount": item.balanceAmount,
  }));

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Summary Cards */}
    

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
            <Wallet className="h-5 w-5 text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Owner Payment Alerts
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
                  <Option value="Due Today">Due Today</Option>
                  <Option value="Upcoming">Upcoming</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  DAYS FILTER
                </span>
                <Select
                  value={daysFilter}
                  onChange={setDaysFilter}
                  size="middle"
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All Days</Option>
                  <Option value="2">Within 2 days</Option>
                  <Option value="7">Within 7 days</Option>
                  <Option value="14">Within 14 days</Option>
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
                  placeholder="Search alerts..."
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
                  handleExport("excel", exportData, "Owner_Payment_Alerts")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() =>
                  handleExport("csv", exportData, "Owner_Payment_Alerts")
                }
                className="!rounded-md !border-0 !bg-[#0ea5e9] !font-semibold !text-white hover:!bg-[#0284c7]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport("print", exportData, "Owner_Payment_Alerts")
                }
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

export default OwnerPaymentAlerts;
