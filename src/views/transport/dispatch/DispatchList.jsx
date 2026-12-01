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
  SendOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import DispatchModal from "./DispatchModal";
import DispatchViewModal from "./DispatchViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    orderNumber: "SO-2026-1101",
    orderDate: "2026-11-28",
    customer: "Reliance Retail Ltd",
    materialDescription: "Corrugated boxes 5 ply - 18x12x10",
    quantity: 4500,
    unit: "PCS",
    weightKg: 6800,
    destination: "Reliance DC, Gurugram",
    deliverySchedule: "2026-12-01",
    vehicleNumber: "HR26 CD 5678",
    driverName: "Mohan Lal",
    transporter: "Gati Roadways",
    plannedDispatchTime: "2026-12-01 12:00",
    actualDispatchTime: "",
    invoiceNumber: "INV-7781",
    challanNumber: "DC-5521",
    ewayBillNumber: "EWB-301245678901",
    verifiedBy: "Amit Kumar",
    releasedBy: "",
    status: "Pending",
    dispatchId: "DSP-0001",
    invoiceFile: "",
    challanFile: "",
    ewayBillFile: "",
  },
  {
    id: 2,
    orderNumber: "SO-2026-1098",
    orderDate: "2026-11-26",
    customer: "Hindustan Unilever",
    materialDescription: "Printed cartons",
    quantity: 8000,
    unit: "PCS",
    weightKg: 9500,
    destination: "HUL Plant, Haridwar",
    deliverySchedule: "2026-11-30",
    vehicleNumber: "UP16 AB 1234",
    driverName: "Ramesh Yadav",
    transporter: "Shree Ram Transport",
    plannedDispatchTime: "2026-11-29 07:00",
    actualDispatchTime: "2026-11-29 07:40",
    invoiceNumber: "INV-7765",
    challanNumber: "DC-5510",
    ewayBillNumber: "EWB-301245670011",
    verifiedBy: "Amit Kumar",
    releasedBy: "Rahul Sharma",
    status: "Completed",
    dispatchId: "DSP-0002",
    invoiceFile: "",
    challanFile: "",
    ewayBillFile: "",
  },
  {
    id: 3,
    orderNumber: "SO-2026-1104",
    orderDate: "2026-11-30",
    customer: "ITC Ltd",
    materialDescription: "Mono cartons",
    quantity: 12000,
    unit: "PCS",
    weightKg: 5200,
    destination: "ITC Warehouse, Saharanpur",
    deliverySchedule: "2026-12-03",
    vehicleNumber: "DL01 EF 9012",
    driverName: "Sanjay Kumar",
    transporter: "VRL Logistics",
    plannedDispatchTime: "2026-12-02 06:00",
    actualDispatchTime: "2026-12-02 06:20",
    invoiceNumber: "INV-7790",
    challanNumber: "DC-5530",
    ewayBillNumber: "EWB-301245679922",
    verifiedBy: "Amit Kumar",
    releasedBy: "Rahul Sharma",
    status: "Released",
    dispatchId: "DSP-0003",
    invoiceFile: "",
    challanFile: "",
    ewayBillFile: "",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Pending": "bg-amber-100 text-amber-700",
  "Released": "bg-green-100 text-green-700",
  "Completed": "bg-green-100 text-green-700",
  "Cancelled": "bg-red-100 text-red-700",
};

const DispatchList = () => {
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
  const [selectedDispatch, setSelectedDispatch] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchDispatchs = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.dispatchId, item.orderNumber, item.customer, item.destination, item.vehicleNumber, item.plannedDispatchTime]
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
    fetchDispatchs();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedDispatch(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedDispatch(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedDispatch(record);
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
          dispatchId: `DSP-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedDispatch?.id
            ? {
                ...item,
                ...values,
                dispatchId: item.dispatchId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Dispatch",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.orderNumber}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Dispatch deleted successfully!");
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
      title: "DISPATCH ID",
      dataIndex: "dispatchId",
      key: "dispatchId",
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
      title: "ORDER NUMBER",
      dataIndex: "orderNumber",
      key: "orderNumber",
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
      title: "CUSTOMER",
      dataIndex: "customer",
      key: "customer",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "DESTINATION",
      dataIndex: "destination",
      key: "destination",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "VEHICLE",
      dataIndex: "vehicleNumber",
      key: "vehicleNumber",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "PLANNED DISPATCH TIME",
      dataIndex: "plannedDispatchTime",
      key: "plannedDispatchTime",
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
          <Tooltip title="View Dispatch">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Dispatch">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Dispatch">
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
    "Dispatch ID": item.dispatchId,
    "Order Number": item.orderNumber,
    "Order Date": item.orderDate,
    "Customer": item.customer,
    "Material Description": item.materialDescription,
    "Quantity": item.quantity,
    "Unit": item.unit,
    "Weight (KG)": item.weightKg,
    "Destination": item.destination,
    "Delivery Schedule": item.deliverySchedule,
    "Vehicle": item.vehicleNumber,
    "Driver": item.driverName,
    "Transporter": item.transporter,
    "Planned Dispatch Time": item.plannedDispatchTime,
    "Actual Dispatch Time": item.actualDispatchTime,
    "Invoice Number": item.invoiceNumber,
    "Invoice": item.invoiceFile,
    "Delivery Challan Number": item.challanNumber,
    "Delivery Challan": item.challanFile,
    "E-Way Bill Number": item.ewayBillNumber,
    "E-Way Bill": item.ewayBillFile,
    "Dispatch Verified By": item.verifiedBy,
    "Release Authorised By": item.releasedBy,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <SendOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Order & Dispatch
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Dispatch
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
                  <Option value="Pending">Pending</Option>
                  <Option value="Released">Released</Option>
                  <Option value="Completed">Completed</Option>
                  <Option value="Cancelled">Cancelled</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Order Number..."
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
                    fetchDispatchs();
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
                onClick={() => handleExport("excel", exportData, "Order_Dispatch")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Order_Dispatch")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Order_Dispatch")}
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
      <DispatchModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        dispatchData={selectedDispatch}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <DispatchViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedDispatch}
      />
    </div>
  );
};

export default DispatchList;
