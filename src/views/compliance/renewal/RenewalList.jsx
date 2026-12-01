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
  SyncOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import RenewalModal from "./RenewalModal";
import RenewalViewModal from "./RenewalViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    documentRef: "CDOC-0003 - Factory Licence",
    currentExpiryDate: "2026-12-31",
    applicationDate: "2026-11-15",
    applicationNumber: "APP/FL/2026/8812",
    feesPaid: 25000,
    paymentDate: "2026-11-16",
    inspectionDate: "2026-12-05",
    expectedCompletionDate: "2026-12-20",
    progressRemarks: "Inspection scheduled",
    renewalStage: "Inspection",
    renewalId: "REN-0001",
    renewedCertificate: "",
    newExpiryDate: "2026-11-11",
    verifiedBy: "Rahul Sharma",
  },
  {
    id: 2,
    documentRef: "CDOC-0004 - PUC HR26 CD 5678",
    currentExpiryDate: "2026-11-28",
    applicationDate: "",
    applicationNumber: "",
    feesPaid: 0,
    paymentDate: "",
    inspectionDate: "",
    expectedCompletionDate: "2026-12-05",
    progressRemarks: "Vehicle slot booked",
    renewalStage: "Renewal Pending",
    renewalId: "REN-0002",
    renewedCertificate: "",
    newExpiryDate: "2026-10-12",
    verifiedBy: "Neha Singh",
  },
  {
    id: 3,
    documentRef: "CDOC-0001 - Vehicle Insurance UP16 AB 1234",
    currentExpiryDate: "2025-12-20",
    applicationDate: "2025-12-10",
    applicationNumber: "REN-ICICI-5512",
    feesPaid: 38500,
    paymentDate: "2025-12-11",
    inspectionDate: "",
    expectedCompletionDate: "2025-12-15",
    progressRemarks: "Policy renewed",
    newExpiryDate: "2026-12-20",
    verifiedBy: "Manoj Jain",
    renewalStage: "Renewed (Verified)",
    renewalId: "REN-0003",
    renewedCertificate: "",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Renewal Pending": "bg-amber-100 text-amber-700",
  "Application Submitted": "bg-amber-100 text-amber-700",
  "Payment Done": "bg-amber-100 text-amber-700",
  "Inspection": "bg-amber-100 text-amber-700",
  "Awaiting Approval": "bg-amber-100 text-amber-700",
  "Renewed (Verified)": "bg-green-100 text-green-700",
};

const RenewalList = () => {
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
  const [selectedRenewal, setSelectedRenewal] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchRenewals = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.renewalStage !== status) return false;
      if (!searchText) return true;
      return [item.renewalId, item.documentRef, item.currentExpiryDate, item.applicationNumber, item.expectedCompletionDate]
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
    fetchRenewals();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedRenewal(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedRenewal(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedRenewal(record);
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
          renewalId: `REN-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedRenewal?.id
            ? {
                ...item,
                ...values,
                renewalId: item.renewalId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Renewal",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.documentRef}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Renewal deleted successfully!");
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
      title: "RENEWAL ID",
      dataIndex: "renewalId",
      key: "renewalId",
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
      title: "COMPLIANCE DOCUMENT",
      dataIndex: "documentRef",
      key: "documentRef",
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
      title: "CURRENT EXPIRY DATE",
      dataIndex: "currentExpiryDate",
      key: "currentExpiryDate",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "APPLICATION NUMBER",
      dataIndex: "applicationNumber",
      key: "applicationNumber",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "EXPECTED COMPLETION DATE",
      dataIndex: "expectedCompletionDate",
      key: "expectedCompletionDate",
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
          <Tooltip title="View Renewal">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Renewal">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Renewal">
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
    "Renewal ID": item.renewalId,
    "Compliance Document": item.documentRef,
    "Current Expiry Date": item.currentExpiryDate,
    "Application Date": item.applicationDate,
    "Application Number": item.applicationNumber,
    "Fees Paid": item.feesPaid,
    "Payment Date": item.paymentDate,
    "Inspection Date": item.inspectionDate,
    "Expected Completion Date": item.expectedCompletionDate,
    "Progress Remarks": item.progressRemarks,
    "Renewed Certificate": item.renewedCertificate,
    "New Expiry Date": item.newExpiryDate,
    "Renewal Verified By": item.verifiedBy,
    "Renewal Stage": item.renewalStage,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <SyncOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Renewal Tracking
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Applied / Awaiting Approval does not mean renewed
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Renewal
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  RENEWAL STAGE
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Renewal Pending">Renewal Pending</Option>
                  <Option value="Application Submitted">Application Submitted</Option>
                  <Option value="Payment Done">Payment Done</Option>
                  <Option value="Inspection">Inspection</Option>
                  <Option value="Awaiting Approval">Awaiting Approval</Option>
                  <Option value="Renewed (Verified)">Renewed (Verified)</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Compliance Document..."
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
                    fetchRenewals();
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
                onClick={() => handleExport("excel", exportData, "Renewal_Tracking")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Renewal_Tracking")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Renewal_Tracking")}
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
              scroll={{ x: 1220 }}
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
      <RenewalModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        renewalData={selectedRenewal}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <RenewalViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedRenewal}
      />
    </div>
  );
};

export default RenewalList;
