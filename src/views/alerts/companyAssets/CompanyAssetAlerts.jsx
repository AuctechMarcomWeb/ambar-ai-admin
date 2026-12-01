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
  SafetyCertificateOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  FilterOutlined,
  UndoOutlined,
  ReloadOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  BankOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import { Building2 } from "lucide-react";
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

const CompanyAssetAlerts = () => {
  // ---------- State ----------
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateRange, setDateRange] = useState([null, null]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const { user } = useContext(AppContext);

  // ---------- Fetch Alerts ----------
  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const response = await getRequest(
        "dashboard/company-asset-alerts?daysAhead=30"
      );

      if (response?.data?.success) {
        const apiData = Array.isArray(response.data.data?.alerts)
          ? response.data.data.alerts
          : [];

        const transformedData = apiData.map((item) => ({
          id: `${item.assetId}-${item.documentName}`,
          documentName: item.documentName || "—",
          assetType: item.assetType || "—",
          companyName: item.companyName || "—",
          assetCode: item.assetCode || "—",
          expiryDate: item.expiryDate,
          daysRemaining: item.daysRemaining || 0,
          alertType: item.alertType || "Expiring",
          assetId: item.assetId,
        }));

        setAlerts(transformedData);
        setTotalRecords(transformedData.length);
      } else {
        message.error(
          response?.data?.message || "Failed to fetch company asset alerts"
        );
      }
    } catch (error) {
      console.error("Error fetching company asset alerts:", error);
      message.error(
        error?.response?.data?.message || "Failed to fetch company asset alerts"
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
          alert.documentName?.toLowerCase().includes(term) ||
          alert.assetType?.toLowerCase().includes(term) ||
          alert.companyName?.toLowerCase().includes(term) ||
          alert.assetCode?.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (statusFilter !== "All") {
      filtered = filtered.filter((alert) => {
        if (statusFilter === "Expired") return alert.alertType === "Expired";
        if (statusFilter === "Expiring") return alert.alertType !== "Expired";
        return true;
      });
    }

    // Date range filter
    if (dateRange[0] && dateRange[1]) {
      const startDate = dayjs(dateRange[0]).startOf("day");
      const endDate = dayjs(dateRange[1]).endOf("day");
      filtered = filtered.filter((alert) => {
        const expiryDate = dayjs(alert.expiryDate);
        return expiryDate.isBetween(startDate, endDate, null, "[]");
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

  const getStatusText = (alertType, daysRemaining) => {
    return alertType === "Expired"
      ? "Expired"
      : `Expiring in ${daysRemaining} days`;
  };

  // ---------- Stats ----------
  const totalAlerts = alerts.length;
  const expiredAlerts = alerts.filter(
    (item) => item.alertType === "Expired"
  ).length;
  const expiringSoonAlerts = alerts.filter(
    (item) => item.alertType !== "Expired"
  ).length;
  const critical = alerts.filter(
    (item) => item.daysRemaining <= 7 && item.alertType !== "Expired"
  ).length;

  const stats = [
    {
      title: "TOTAL ALERTS",
      value: totalAlerts,
      icon: <Building2 />,
      textColor: "text-[#C74634]",
      iconBg: "bg-[#FEF2F0]",
      topBorder: "before:bg-[#C74634]",
    },
    {
      title: "EXPIRED",
      value: expiredAlerts,
      icon: <WarningOutlined />,
      textColor: "text-[#DC2626]",
      iconBg: "bg-[#FEE2E2]",
      topBorder: "before:bg-[#DC2626]",
    },
    {
      title: "EXPIRING SOON",
      value: expiringSoonAlerts,
      icon: <ClockCircleOutlined />,
      textColor: "text-[#7C3AED]",
      iconBg: "bg-[#F3E8FF]",
      topBorder: "before:bg-[#7C3AED]",
    },
    {
      title: "CRITICAL (≤7 DAYS)",
      value: critical,
      icon: <SafetyCertificateOutlined />,
      textColor: "text-[#EA580C]",
      iconBg: "bg-[#FFF7ED]",
      topBorder: "before:bg-[#EA580C]",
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
      title: "DOCUMENT NAME",
      dataIndex: "documentName",
      key: "documentName",
      width: 220,
      render: (text) => (
        <Tooltip title={text}>
          <div className="flex items-center gap-2">
            <IdcardOutlined className="text-blue-500" />
            <span className="font-semibold truncate block">{text || "—"}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "ASSET TYPE",
      dataIndex: "assetType",
      key: "assetType",
      width: 150,
      render: renderTextCell,
    },
    {
      title: "COMPANY NAME",
      dataIndex: "companyName",
      key: "companyName",
      width: 200,
      render: (text) => (
        <Tooltip title={text}>
          <div className="flex items-center gap-2">
            <BankOutlined className="text-purple-500" />
            <span className="truncate block">{text || "—"}</span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "ASSET CODE",
      dataIndex: "assetCode",
      key: "assetCode",
      width: 140,
      render: (text) => (
        <Tooltip title={text}>
          <span className="font-mono text-sm font-semibold text-gray-600">
            {text || "—"}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "EXPIRY DATE",
      dataIndex: "expiryDate",
      key: "expiryDate",
      width: 130,
      render: renderDateCell,
    },
    {
      title: "DAYS REMAINING",
      dataIndex: "daysRemaining",
      key: "daysRemaining",
      width: 160,
      align: "center",
      render: (text, record) => {
        let colors;
        if (record.alertType === "Expired") {
          colors = { bg: "bg-red-100", text: "text-red-700" };
        } else if (text <= 7) {
          colors = { bg: "bg-orange-100", text: "text-orange-700" };
        } else {
          colors = { bg: "bg-purple-100", text: "text-purple-700" };
        }

        return (
          <Tooltip title={getStatusText(record.alertType, text)}>
            <span
              className={`inline-flex min-w-[130px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
            >
              {getStatusText(record.alertType, text)}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: "STATUS",
      dataIndex: "alertType",
      key: "alertType",
      width: 120,
      align: "center",
      render: (status, record) => {
        let colors;
        let displayText;

        if (status === "Expired") {
          colors = { bg: "bg-red-100", text: "text-red-700" };
          displayText = "Expired";
        } else if (record.daysRemaining <= 7) {
          colors = { bg: "bg-orange-100", text: "text-orange-700" };
          displayText = "Critical";
        } else {
          colors = { bg: "bg-yellow-100", text: "text-yellow-700" };
          displayText = "Warning";
        }

        return (
          <Tooltip title={displayText}>
            <span
              className={`inline-flex min-w-[80px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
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
    "Document Name": item.documentName,
    "Asset Type": item.assetType,
    "Company Name": item.companyName,
    "Asset Code": item.assetCode,
    "Expiry Date": formatDate(item.expiryDate),
    "Days Remaining": item.daysRemaining,
    "Alert Type": item.alertType,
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
            <Building2 className="h-5 w-5 text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Company Asset Alerts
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
                  <Option value="Expired">Expired</Option>
                  <Option value="Expiring">Expiring Soon</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  EXPIRY DATE RANGE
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
                  placeholder="Search assets..."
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
                  handleExport("excel", exportData, "Company_Asset_Alerts")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() =>
                  handleExport("csv", exportData, "Company_Asset_Alerts")
                }
                className="!rounded-md !border-0 !bg-[#0ea5e9] !font-semibold !text-white hover:!bg-[#0284c7]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport("print", exportData, "Company_Asset_Alerts")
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

export default CompanyAssetAlerts;
