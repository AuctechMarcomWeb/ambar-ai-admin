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
  SafetyCertificateOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import ComplianceDocumentModal from "./ComplianceDocumentModal";
import ComplianceDocumentViewModal from "./ComplianceDocumentViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    category: "Vehicle Insurance",
    documentName: "Vehicle Insurance UP16 AB 1234",
    documentNumber: "POL-ICICI-778812",
    issuingAuthority: "ICICI Lombard",
    issueDate: "2025-12-20",
    expiryDate: "2026-12-20",
    remainingValidity: 19,
    relatedTo: "Vehicle",
    relatedRecord: "UP16 AB 1234",
    responsibleEmployee: "Rahul Sharma",
    reportingSenior: "Manoj Jain",
    designatedDirectors: ["Rajesh Agarwal","Sunita Agarwal","Manoj Jain"],
    status: "Expiring Soon",
    documentId: "CDOC-0001",
    certificate: "",
    supportingDocs: "",
  },
  {
    id: 2,
    category: "Fire NOC",
    documentName: "Fire NOC Unit 1",
    documentNumber: "FIRE/NOIDA/2024/1123",
    issuingAuthority: "UP Fire Services",
    issueDate: "2024-03-15",
    expiryDate: "2027-03-14",
    remainingValidity: 103,
    relatedTo: "Facility",
    relatedRecord: "Amber Packages - Unit 1",
    responsibleEmployee: "Neha Singh",
    reportingSenior: "Rajesh Agarwal",
    designatedDirectors: ["Rajesh Agarwal","Sunita Agarwal","Manoj Jain"],
    status: "Valid",
    documentId: "CDOC-0002",
    certificate: "",
    supportingDocs: "",
  },
  {
    id: 3,
    category: "Factory Licence",
    documentName: "Factory Licence",
    documentNumber: "FL/UP/GB/5521",
    issuingAuthority: "Directorate of Factories UP",
    issueDate: "2025-12-01",
    expiryDate: "2026-12-31",
    remainingValidity: 30,
    relatedTo: "Company",
    relatedRecord: "Amber Packages India Pvt. Ltd.",
    responsibleEmployee: "Neha Singh",
    reportingSenior: "Rajesh Agarwal",
    designatedDirectors: ["Rajesh Agarwal","Sunita Agarwal","Manoj Jain"],
    status: "Renewal In Progress",
    documentId: "CDOC-0003",
    certificate: "",
    supportingDocs: "",
  },
  {
    id: 4,
    category: "PUC",
    documentName: "PUC HR26 CD 5678",
    documentNumber: "PUC-HR-998812",
    issuingAuthority: "Authorised PUC Centre",
    issueDate: "2026-05-28",
    expiryDate: "2026-11-28",
    remainingValidity: -3,
    relatedTo: "Vehicle",
    relatedRecord: "HR26 CD 5678",
    responsibleEmployee: "Rahul Sharma",
    reportingSenior: "Manoj Jain",
    designatedDirectors: ["Rajesh Agarwal","Sunita Agarwal","Manoj Jain"],
    status: "Expired",
    documentId: "CDOC-0004",
    certificate: "",
    supportingDocs: "",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Valid": "bg-green-100 text-green-700",
  "Expiring Soon": "bg-amber-100 text-amber-700",
  "Expired": "bg-red-100 text-red-700",
  "Renewal In Progress": "bg-amber-100 text-amber-700",
};

// Days remaining from today ("YYYY-MM-DD")
const daysFromToday = (date) => {
  if (!date) return "";
  const today = new Date(new Date().toDateString());
  return Math.ceil((new Date(date) - today) / 86400000);
};

const ComplianceDocumentList = () => {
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
  const [selectedComplianceDocument, setSelectedComplianceDocument] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchComplianceDocuments = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.documentId, item.documentName, item.category, item.relatedRecord, item.expiryDate, item.remainingValidity, item.responsibleEmployee]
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
    fetchComplianceDocuments();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedComplianceDocument(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedComplianceDocument(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedComplianceDocument(record);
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
          documentId: `CDOC-${String(nextId).padStart(4, "0")}`,
          remainingValidity: daysFromToday(values.expiryDate),
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedComplianceDocument?.id
            ? {
                ...item,
                ...values,
                documentId: item.documentId,
                remainingValidity: daysFromToday(values.expiryDate),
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
      content: `Are you sure you want to delete "${record.documentName}"?`,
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
      title: "CATEGORY",
      dataIndex: "category",
      key: "category",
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
      title: "EXPIRY / DUE DATE",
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
      title: "REMAINING VALIDITY (DAYS)",
      dataIndex: "remainingValidity",
      key: "remainingValidity",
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
          <Tooltip title="View Document">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Document">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Document">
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
    "Document ID": item.documentId,
    "Category": item.category,
    "Document Name": item.documentName,
    "Document Number": item.documentNumber,
    "Issuing Authority": item.issuingAuthority,
    "Issue Date": item.issueDate,
    "Expiry / Due Date": item.expiryDate,
    "Remaining Validity (Days)": item.remainingValidity,
    "Related To": item.relatedTo,
    "Related Record": item.relatedRecord,
    "Responsible Employee": item.responsibleEmployee,
    "Reporting Senior": item.reportingSenior,
    "Designated Directors": (item.designatedDirectors || []).join(", "),
    "Certificate": item.certificate,
    "Supporting Attachments": item.supportingDocs,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <SafetyCertificateOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Compliance Documents
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Document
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
                  <Option value="Valid">Valid</Option>
                  <Option value="Expiring Soon">Expiring Soon</Option>
                  <Option value="Expired">Expired</Option>
                  <Option value="Renewal In Progress">Renewal In Progress</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Document Name..."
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
                    fetchComplianceDocuments();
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
                onClick={() => handleExport("excel", exportData, "Compliance_Documents")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Compliance_Documents")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Compliance_Documents")}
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
      <ComplianceDocumentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        documentData={selectedComplianceDocument}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <ComplianceDocumentViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedComplianceDocument}
      />
    </div>
  );
};

export default ComplianceDocumentList;
