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
  ToolOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import PurchaseRequestModal from "./PurchaseRequestModal";
import PurchaseRequestViewModal from "./PurchaseRequestViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    requestType: "Maintenance",
    linkedAsset: "Corrugation Machine (CRG-01)",
    department: "Maintenance",
    location: "Noida Factory - Unit 1",
    itemSpecification: "Roller re-grinding and bearing replacement",
    quantity: 1,
    unit: "PCS",
    urgency: "Urgent",
    reason: "Uneven flute formation",
    requiredDate: "2026-11-20",
    requestedBy: "Karan Mehta",
    approvingSenior: "Neha Singh",
    stockAvailability: "Not Available",
    technicalVerification: "Verified - roller worn out",
    assignedTo: "Karan Mehta",
    targetActionDate: "2026-11-25",
    stage: "Approved",
    requestId: "PRQ-0001",
    attachments: "",
  },
  {
    id: 2,
    requestType: "Material",
    linkedAsset: "Printing Machine (PRN-02)",
    department: "Production",
    location: "Noida Factory - Unit 1",
    itemSpecification: "Printing ink - Cyan, 20 LTR",
    quantity: 20,
    unit: "LTR",
    urgency: "Normal",
    reason: "Monthly consumption",
    requiredDate: "2026-12-10",
    requestedBy: "Pooja Mishra",
    approvingSenior: "Neha Singh",
    stockAvailability: "Partially Available",
    technicalVerification: "",
    assignedTo: "",
    targetActionDate: "",
    stage: "Stock Checked",
    requestId: "PRQ-0002",
    attachments: "",
  },
  {
    id: 3,
    requestType: "Service",
    linkedAsset: "Diesel Generator 250 KVA (DG-01)",
    department: "Maintenance",
    location: "Noida Factory - Unit 1",
    itemSpecification: "DG annual service",
    quantity: 1,
    unit: "PCS",
    urgency: "Emergency",
    reason: "DG not starting",
    requiredDate: "2026-12-01",
    requestedBy: "Karan Mehta",
    approvingSenior: "Rajesh Agarwal",
    stockAvailability: "Not Checked",
    technicalVerification: "Emergency - production impact",
    assignedTo: "Karan Mehta",
    targetActionDate: "2026-12-01",
    stage: "Emergency Approved",
    requestId: "PRQ-0003",
    attachments: "",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Raised": "bg-amber-100 text-amber-700",
  "Stock Checked": "bg-amber-100 text-amber-700",
  "Technical Verification": "bg-amber-100 text-amber-700",
  "Approved": "bg-green-100 text-green-700",
  "Rejected": "bg-red-100 text-red-700",
  "Clarification Required": "bg-amber-100 text-amber-700",
  "Emergency Approved": "bg-green-100 text-green-700",
};

const PurchaseRequestList = () => {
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
  const [selectedPurchaseRequest, setSelectedPurchaseRequest] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchPurchaseRequests = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.stage !== status) return false;
      if (!searchText) return true;
      return [item.requestId, item.requestType, item.itemSpecification, item.department, item.urgency, item.requiredDate]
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
    fetchPurchaseRequests();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedPurchaseRequest(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedPurchaseRequest(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedPurchaseRequest(record);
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
          requestId: `PRQ-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedPurchaseRequest?.id
            ? {
                ...item,
                ...values,
                requestId: item.requestId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Request",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.requestType}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Request deleted successfully!");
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
      title: "REQUEST ID",
      dataIndex: "requestId",
      key: "requestId",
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
      title: "REQUEST TYPE",
      dataIndex: "requestType",
      key: "requestType",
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
      title: "ITEM / SPECIFICATION",
      dataIndex: "itemSpecification",
      key: "itemSpecification",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "DEPARTMENT",
      dataIndex: "department",
      key: "department",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "URGENCY",
      dataIndex: "urgency",
      key: "urgency",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "REQUIRED DATE",
      dataIndex: "requiredDate",
      key: "requiredDate",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "STAGE",
      dataIndex: "stage",
      key: "stage",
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
          <Tooltip title="View Request">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Request">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Request">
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
    "Request ID": item.requestId,
    "Request Type": item.requestType,
    "Machine / Asset": item.linkedAsset,
    "Department": item.department,
    "Location": item.location,
    "Item / Specification": item.itemSpecification,
    "Quantity": item.quantity,
    "Unit": item.unit,
    "Urgency": item.urgency,
    "Reason": item.reason,
    "Required Date": item.requiredDate,
    "Photographs / Drawings / Documents": item.attachments,
    "Requested By": item.requestedBy,
    "Approving Senior": item.approvingSenior,
    "Stock Availability Check": item.stockAvailability,
    "HOD Technical Verification Remarks": item.technicalVerification,
    "Assigned To": item.assignedTo,
    "Target Action Date": item.targetActionDate,
    "Stage": item.stage,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <ToolOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Maintenance & Purchase Requests
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Request
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  STAGE
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Raised">Raised</Option>
                  <Option value="Stock Checked">Stock Checked</Option>
                  <Option value="Technical Verification">Technical Verification</Option>
                  <Option value="Approved">Approved</Option>
                  <Option value="Rejected">Rejected</Option>
                  <Option value="Clarification Required">Clarification Required</Option>
                  <Option value="Emergency Approved">Emergency Approved</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Request Type..."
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
                    fetchPurchaseRequests();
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
                onClick={() => handleExport("excel", exportData, "Maintenance_Purchase_Requests")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Maintenance_Purchase_Requests")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Maintenance_Purchase_Requests")}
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
      <PurchaseRequestModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        requestData={selectedPurchaseRequest}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <PurchaseRequestViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedPurchaseRequest}
      />
    </div>
  );
};

export default PurchaseRequestList;
