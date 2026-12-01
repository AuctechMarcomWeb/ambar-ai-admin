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
  BellOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import NotificationRuleModal from "./NotificationRuleModal";
import NotificationRuleViewModal from "./NotificationRuleViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    ruleName: "Loading Delay Alert",
    eventType: "Loading Delay",
    module: "Dispatch",
    priority: "High",
    responsibleEmployee: "Amit Kumar",
    reportingSenior: "Rahul Sharma",
    directorRecipients: ["Rajesh Agarwal"],
    notificationChannels: ["Push","Email"],
    escalationInterval: 30,
    maximumRetry: 3,
    ruleId: "NTF-0001",
    reminderFrequency: "Once",
    workingHoursRule: "24x7",
    timeZone: "Asia/Kolkata (IST)",
    status: "Active",
  },
  {
    id: 2,
    ruleName: "Vehicle Document Expiry",
    eventType: "Document Expiry",
    module: "Compliance",
    priority: "Medium",
    responsibleEmployee: "Rahul Sharma",
    reportingSenior: "Vikas Gupta",
    directorRecipients: [],
    notificationChannels: ["Email"],
    escalationInterval: 1440,
    maximumRetry: 5,
    ruleId: "NTF-0002",
    reminderFrequency: "Hourly",
    workingHoursRule: "Office Hours (9AM - 6PM)",
    timeZone: "Asia/Dubai (GST)",
    status: "Active",
  },
  {
    id: 3,
    ruleName: "Critical Approval Pending",
    eventType: "Approval Pending",
    module: "Purchase",
    priority: "Critical",
    responsibleEmployee: "Neha Singh",
    reportingSenior: "Vikas Gupta",
    directorRecipients: ["Rajesh Agarwal","Manoj Jain"],
    notificationChannels: ["Push","Email","WhatsApp"],
    escalationInterval: 60,
    maximumRetry: 3,
    ruleId: "NTF-0003",
    reminderFrequency: "Daily",
    workingHoursRule: "Shift Hours",
    timeZone: "UTC",
    status: "Inactive",
  },
];

const NotificationRuleList = () => {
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
  const [selectedNotificationRule, setSelectedNotificationRule] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchNotificationRules = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.ruleId, item.ruleName, item.eventType, item.priority, item.responsibleEmployee, item.notificationChannels]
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
    fetchNotificationRules();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedNotificationRule(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedNotificationRule(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedNotificationRule(record);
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
          ruleId: `NTF-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedNotificationRule?.id
            ? { ...item, ...values, ruleId: item.ruleId }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Notification Rule",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.ruleName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Notification Rule deleted successfully!");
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
      title: "RULE ID",
      dataIndex: "ruleId",
      key: "ruleId",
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
      title: "RULE NAME",
      dataIndex: "ruleName",
      key: "ruleName",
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
      title: "NOTIFICATION CHANNELS",
      dataIndex: "notificationChannels",
      key: "notificationChannels",
      width: 180,
      ellipsis: true,
      render: (value) => {
        const text = Array.isArray(value) && value.length ? value.join(", ") : "—";
        return (
          <Tooltip title={text}>
            <span>{text}</span>
          </Tooltip>
        );
      },
    },

    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 150,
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
      width: 140,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View Notification Rule">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Notification Rule">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Notification Rule">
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
    "Event Type": item.eventType,
    "Module": item.module,
    "Priority": item.priority,
    "Responsible Employee": item.responsibleEmployee,
    "Reporting Senior": item.reportingSenior,
    "Director Recipients": (item.directorRecipients || []).join(", "),
    "Notification Channels": (item.notificationChannels || []).join(", "),
    "Reminder Frequency": item.reminderFrequency,
    "Escalation Interval (Minutes)": item.escalationInterval,
    "Maximum Retry": item.maximumRetry,
    "Working Hours Rule": item.workingHoursRule,
    "Time Zone": item.timeZone,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <BellOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Notification Recipient & Escalation Rules Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Notification Rule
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
                    fetchNotificationRules();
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
                onClick={() => handleExport("excel", exportData, "Notification_Recipient_Escalation_Rules_Master")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Notification_Recipient_Escalation_Rules_Master")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Notification_Recipient_Escalation_Rules_Master")}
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
      <NotificationRuleModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        notificationRuleData={selectedNotificationRule}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <NotificationRuleViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedNotificationRule}
      />
    </div>
  );
};

export default NotificationRuleList;
