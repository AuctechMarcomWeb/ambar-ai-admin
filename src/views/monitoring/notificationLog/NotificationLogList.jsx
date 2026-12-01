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
  NotificationOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import NotificationLogModal from "./NotificationLogModal";
import NotificationLogViewModal from "./NotificationLogViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    logId: "NL-1001",
    alertRef: "ALT-0003",
    recipient: "Rahul Sharma",
    channel: "Push",
    message: "PUC of HR26 CD 5678 has expired",
    sentAt: "2026-11-28 09:00",
    retryCount: 0,
    errorMessage: "",
    deliveryStatus: "Delivered",
  },
  {
    id: 2,
    logId: "NL-1002",
    alertRef: "ALT-0003",
    recipient: "Rajesh Agarwal",
    channel: "Email",
    message: "Escalation: PUC of HR26 CD 5678 expired",
    sentAt: "2026-11-30 09:00",
    retryCount: 0,
    errorMessage: "",
    deliveryStatus: "Delivered",
  },
  {
    id: 3,
    logId: "NL-1003",
    alertRef: "ALT-0003",
    recipient: "Manoj Jain",
    channel: "Email",
    message: "Escalation: PUC of HR26 CD 5678 expired",
    sentAt: "2026-11-30 09:00",
    retryCount: 3,
    errorMessage: "Mailbox full",
    deliveryStatus: "Failed",
  },
  {
    id: 4,
    logId: "NL-1004",
    alertRef: "ALT-0001",
    recipient: "Amit Kumar",
    channel: "In-App",
    message: "Loading delay at Bay 2",
    sentAt: "2026-12-01 10:05",
    retryCount: 1,
    errorMessage: "Device offline",
    deliveryStatus: "Retrying",
  },
  {
    id: 5,
    logId: "NL-1005",
    alertRef: "ALT-0004",
    recipient: "Rajesh Agarwal",
    channel: "Push",
    message: "Trip TRIP-0003 delayed > 24 hours",
    sentAt: "2026-12-01 10:30",
    retryCount: 0,
    errorMessage: "",
    deliveryStatus: "Queued",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Delivered": "bg-green-100 text-green-700",
  "Failed": "bg-red-100 text-red-700",
  "Retrying": "bg-amber-100 text-amber-700",
  "Queued": "bg-amber-100 text-amber-700",
};

const NotificationLogList = () => {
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
  const [selectedNotificationLog, setSelectedNotificationLog] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchNotificationLogs = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.deliveryStatus !== status) return false;
      if (!searchText) return true;
      return [item.logId, item.alertRef, item.recipient, item.channel, item.sentAt]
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
    fetchNotificationLogs();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedNotificationLog(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedNotificationLog(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedNotificationLog(record);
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
          item.id === selectedNotificationLog?.id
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
      title: "Delete Notification",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.logId}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Notification deleted successfully!");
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
      title: "LOG ID",
      dataIndex: "logId",
      key: "logId",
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
      title: "ALERT ID",
      dataIndex: "alertRef",
      key: "alertRef",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "RECIPIENT",
      dataIndex: "recipient",
      key: "recipient",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "CHANNEL",
      dataIndex: "channel",
      key: "channel",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "SENT AT",
      dataIndex: "sentAt",
      key: "sentAt",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "RETRY COUNT",
      dataIndex: "retryCount",
      key: "retryCount",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "DELIVERY STATUS",
      dataIndex: "deliveryStatus",
      key: "deliveryStatus",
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
          <Tooltip title="View Notification">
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
    "Log ID": item.logId,
    "Alert ID": item.alertRef,
    "Recipient": item.recipient,
    "Channel": item.channel,
    "Message": item.message,
    "Sent At": item.sentAt,
    "Retry Count": item.retryCount,
    "Error Message": item.errorMessage,
    "Delivery Status": item.deliveryStatus,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <NotificationOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Notification Delivery Log
            </span>
          </div>


        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  DELIVERY STATUS
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Delivered">Delivered</Option>
                  <Option value="Failed">Failed</Option>
                  <Option value="Retrying">Retrying</Option>
                  <Option value="Queued">Queued</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Log ID..."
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
                    fetchNotificationLogs();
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
                onClick={() => handleExport("excel", exportData, "Notification_Delivery_Log")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Notification_Delivery_Log")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Notification_Delivery_Log")}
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
      <NotificationLogModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        notificationData={selectedNotificationLog}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <NotificationLogViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedNotificationLog}
      />
    </div>
  );
};

export default NotificationLogList;
