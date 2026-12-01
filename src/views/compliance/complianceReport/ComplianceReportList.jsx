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
  FileSearchOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import ComplianceReportModal from "./ComplianceReportModal";
import ComplianceReportViewModal from "./ComplianceReportViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    documentId: "CDOC-0004",
    documentName: "PUC HR26 CD 5678",
    category: "PUC",
    relatedRecord: "HR26 CD 5678",
    facility: "Amber Packages - Unit 1",
    department: "Transport",
    expiryDate: "2026-11-28",
    daysRemaining: -3,
    responsibleEmployee: "Rahul Sharma",
    currentReminder: "Overdue - Daily",
    lastReminderSent: "2026-12-01 09:00",
    renewalStage: "Renewal Pending",
    expiryWindow: "Expired",
  },
  {
    id: 2,
    documentId: "CDOC-0001",
    documentName: "Vehicle Insurance UP16 AB 1234",
    category: "Vehicle Insurance",
    relatedRecord: "UP16 AB 1234",
    facility: "Amber Packages - Unit 1",
    department: "Transport",
    expiryDate: "2026-12-20",
    daysRemaining: 19,
    responsibleEmployee: "Rahul Sharma",
    currentReminder: "Every 2 Days",
    lastReminderSent: "2026-11-30 09:00",
    renewalStage: "Renewal Pending",
    expiryWindow: "Within 30 Days",
  },
  {
    id: 3,
    documentId: "CDOC-0003",
    documentName: "Factory Licence",
    category: "Factory Licence",
    relatedRecord: "Amber Packages India Pvt. Ltd.",
    facility: "Amber Packages - Unit 1",
    department: "Management",
    expiryDate: "2026-12-31",
    daysRemaining: 30,
    responsibleEmployee: "Neha Singh",
    currentReminder: "Every 2 Days",
    lastReminderSent: "2026-11-30 09:00",
    renewalStage: "Inspection",
    expiryWindow: "Within 30 Days",
  },
  {
    id: 4,
    documentId: "CDOC-0005",
    documentName: "Fitness Certificate DL01 EF 9012",
    category: "Fitness Certificate",
    relatedRecord: "DL01 EF 9012",
    facility: "Amber Packages - Unit 1",
    department: "Transport",
    expiryDate: "2026-12-06",
    daysRemaining: 5,
    responsibleEmployee: "Rahul Sharma",
    currentReminder: "Twice Daily",
    lastReminderSent: "2026-12-01 14:00",
    renewalStage: "Application Submitted",
    expiryWindow: "Within 7 Days",
  },
  {
    id: 5,
    documentId: "CDOC-0006",
    documentName: "Boiler Inspection Certificate",
    category: "Machinery Inspection Certificate",
    relatedRecord: "Boiler (BLR-01)",
    facility: "Amber Packages - Unit 1",
    department: "Maintenance",
    expiryDate: "2027-02-15",
    daysRemaining: 76,
    responsibleEmployee: "Karan Mehta",
    currentReminder: "None",
    lastReminderSent: "",
    renewalStage: "-",
    expiryWindow: "Within 90 Days",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Expired": "bg-red-100 text-red-700",
  "Within 7 Days": "bg-amber-100 text-amber-700",
  "Within 15 Days": "bg-amber-100 text-amber-700",
  "Within 30 Days": "bg-amber-100 text-amber-700",
  "Within 60 Days": "bg-amber-100 text-amber-700",
  "Within 90 Days": "bg-amber-100 text-amber-700",
};

const ComplianceReportList = () => {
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
  const [selectedComplianceReport, setSelectedComplianceReport] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchComplianceReports = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.expiryWindow !== status) return false;
      if (!searchText) return true;
      return [item.documentId, item.documentName, item.relatedRecord, item.expiryDate, item.responsibleEmployee, item.renewalStage]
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
    fetchComplianceReports();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedComplianceReport(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedComplianceReport(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedComplianceReport(record);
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
          item.id === selectedComplianceReport?.id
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
      title: "Delete Document",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.documentId}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Document deleted successfully!");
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
      title: "DOCUMENT ID",
      dataIndex: "documentId",
      key: "documentId",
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
      title: "DOCUMENT NAME",
      dataIndex: "documentName",
      key: "documentName",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "RELATED RECORD",
      dataIndex: "relatedRecord",
      key: "relatedRecord",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "EXPIRY DATE",
      dataIndex: "expiryDate",
      key: "expiryDate",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "DAYS REMAINING",
      dataIndex: "daysRemaining",
      key: "daysRemaining",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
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
      title: "RENEWAL STAGE",
      dataIndex: "renewalStage",
      key: "renewalStage",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "EXPIRY WINDOW",
      dataIndex: "expiryWindow",
      key: "expiryWindow",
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
          <Tooltip title="View Document">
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
    "Document ID": item.documentId,
    "Document Name": item.documentName,
    "Category": item.category,
    "Related Record": item.relatedRecord,
    "Facility": item.facility,
    "Department": item.department,
    "Expiry Date": item.expiryDate,
    "Days Remaining": item.daysRemaining,
    "Responsible Employee": item.responsibleEmployee,
    "Current Reminder Frequency": item.currentReminder,
    "Last Reminder Sent": item.lastReminderSent,
    "Renewal Stage": item.renewalStage,
    "Expiry Window": item.expiryWindow,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <FileSearchOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Compliance Expiry Report
            </span>
          </div>


        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  EXPIRY WINDOW
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Expired">Expired</Option>
                  <Option value="Within 7 Days">Within 7 Days</Option>
                  <Option value="Within 15 Days">Within 15 Days</Option>
                  <Option value="Within 30 Days">Within 30 Days</Option>
                  <Option value="Within 60 Days">Within 60 Days</Option>
                  <Option value="Within 90 Days">Within 90 Days</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Document ID..."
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
                    fetchComplianceReports();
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
                onClick={() => handleExport("excel", exportData, "Compliance_Expiry_Report")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Compliance_Expiry_Report")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Compliance_Expiry_Report")}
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
      <ComplianceReportModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        documentData={selectedComplianceReport}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <ComplianceReportViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedComplianceReport}
      />
    </div>
  );
};

export default ComplianceReportList;
