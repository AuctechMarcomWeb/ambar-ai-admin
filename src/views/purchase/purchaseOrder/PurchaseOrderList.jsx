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
  ShoppingCartOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import PurchaseOrderModal from "./PurchaseOrderModal";
import PurchaseOrderViewModal from "./PurchaseOrderViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    requestRef: "PRQ-0001",
    vendor: "Sharma Machine Works",
    quotationNumber: "Q-SMW-221",
    quotationAmount: 48000,
    comparisonRemarks: "Lowest of 3 quotes, 5 day delivery",
    purchaseApprovedBy: "Rajesh Agarwal",
    poNumber: "PO/26/1150",
    poDate: "2026-11-18",
    poAmount: 48000,
    expectedDeliveryDate: "2026-11-24",
    followUpNotes: "22-Nov: vendor confirmed dispatch",
    status: "Delivered",
    poId: "PO-0001",
    quotationFile: "",
    poAttachment: "",
  },
  {
    id: 2,
    requestRef: "PRQ-0002",
    vendor: "Om Spare Parts",
    quotationNumber: "Q-OSP-118",
    quotationAmount: 16500,
    comparisonRemarks: "",
    purchaseApprovedBy: "",
    poNumber: "",
    poDate: "",
    poAmount: 0,
    expectedDeliveryDate: "",
    followUpNotes: "",
    status: "Quotation Received",
    poId: "PO-0002",
    quotationFile: "",
    poAttachment: "",
  },
  {
    id: 3,
    requestRef: "PRQ-0003",
    vendor: "Power Electricals",
    quotationNumber: "Q-PE-907",
    quotationAmount: 32000,
    comparisonRemarks: "Emergency - single vendor",
    purchaseApprovedBy: "Rajesh Agarwal",
    poNumber: "PO/26/1171",
    poDate: "2026-11-25",
    poAmount: 32000,
    expectedDeliveryDate: "2026-11-28",
    followUpNotes: "29-Nov: technician not arrived, escalated",
    status: "Overdue",
    poId: "PO-0003",
    quotationFile: "",
    poAttachment: "",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Quotation Received": "bg-amber-100 text-amber-700",
  "Vendor Selected": "bg-amber-100 text-amber-700",
  "PO Approved": "bg-blue-50 text-blue-700",
  "PO Issued": "bg-green-100 text-green-700",
  "Partially Delivered": "bg-amber-100 text-amber-700",
  "Delivered": "bg-green-100 text-green-700",
  "Overdue": "bg-red-100 text-red-700",
};

const PurchaseOrderList = () => {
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
  const [selectedPurchaseOrder, setSelectedPurchaseOrder] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchPurchaseOrders = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.poId, item.requestRef, item.vendor, item.poNumber, item.expectedDeliveryDate]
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
    fetchPurchaseOrders();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedPurchaseOrder(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedPurchaseOrder(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedPurchaseOrder(record);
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
          poId: `PO-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedPurchaseOrder?.id
            ? {
                ...item,
                ...values,
                poId: item.poId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Purchase Order",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.requestRef}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Purchase Order deleted successfully!");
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
      title: "PO ID",
      dataIndex: "poId",
      key: "poId",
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
      title: "REQUEST ID",
      dataIndex: "requestRef",
      key: "requestRef",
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
      title: "VENDOR",
      dataIndex: "vendor",
      key: "vendor",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "PO NUMBER",
      dataIndex: "poNumber",
      key: "poNumber",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "PO AMOUNT",
      dataIndex: "poAmount",
      key: "poAmount",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "EXPECTED DELIVERY DATE",
      dataIndex: "expectedDeliveryDate",
      key: "expectedDeliveryDate",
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
          <Tooltip title="View Purchase Order">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Purchase Order">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Purchase Order">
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
    "PO ID": item.poId,
    "Request ID": item.requestRef,
    "Vendor": item.vendor,
    "Quotation Number": item.quotationNumber,
    "Quotation Amount": item.quotationAmount,
    "Quotation": item.quotationFile,
    "Selection / Comparison Remarks": item.comparisonRemarks,
    "Purchase Approved By": item.purchaseApprovedBy,
    "PO Number": item.poNumber,
    "PO Date": item.poDate,
    "PO Amount": item.poAmount,
    "PO Attachment": item.poAttachment,
    "Expected Delivery Date": item.expectedDeliveryDate,
    "Follow-up History": item.followUpNotes,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <ShoppingCartOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Quotations & Purchase Orders
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Purchase Order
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
                  <Option value="Quotation Received">Quotation Received</Option>
                  <Option value="Vendor Selected">Vendor Selected</Option>
                  <Option value="PO Approved">PO Approved</Option>
                  <Option value="PO Issued">PO Issued</Option>
                  <Option value="Partially Delivered">Partially Delivered</Option>
                  <Option value="Delivered">Delivered</Option>
                  <Option value="Overdue">Overdue</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Request ID..."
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
                    fetchPurchaseOrders();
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
                onClick={() => handleExport("excel", exportData, "Quotations_Purchase_Orders")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Quotations_Purchase_Orders")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Quotations_Purchase_Orders")}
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
      <PurchaseOrderModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        purchaseOrderData={selectedPurchaseOrder}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <PurchaseOrderViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedPurchaseOrder}
      />
    </div>
  );
};

export default PurchaseOrderList;
