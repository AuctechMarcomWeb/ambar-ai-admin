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
  NodeIndexOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import TripModal from "./TripModal";
import TripViewModal from "./TripViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    dispatchRef: "DSP-0002",
    vehicleNumber: "UP16 AB 1234",
    driverName: "Ramesh Yadav",
    customer: "Hindustan Unilever",
    route: "Noida to Gurugram",
    departureTime: "2026-11-29 07:40",
    expectedArrivalTime: "2026-11-29 14:00",
    expectedDeliveryTime: "2026-11-29 16:00",
    actualArrivalTime: "2026-11-29 14:20",
    actualDeliveryTime: "2026-11-29 15:30",
    lastStatusUpdate: "2026-11-29 15:30",
    updateSource: "Driver App",
    status: "Delivered",
    tripId: "TRIP-0001",
    delayReason: "Sample delay reason 1",
    followUpNotes: "Sample follow-up notes 1",
  },
  {
    id: 2,
    dispatchRef: "DSP-0003",
    vehicleNumber: "DL01 EF 9012",
    driverName: "Sanjay Kumar",
    customer: "ITC Ltd",
    route: "Noida to Jaipur",
    departureTime: "2026-12-02 06:20",
    expectedArrivalTime: "2026-12-02 13:00",
    expectedDeliveryTime: "2026-12-02 15:00",
    actualArrivalTime: "",
    actualDeliveryTime: "",
    lastStatusUpdate: "2026-12-02 10:15",
    updateSource: "Transport Manager",
    status: "In Transit",
    tripId: "TRIP-0002",
    delayReason: "Sample delay reason 2",
    followUpNotes: "Sample follow-up notes 2",
  },
  {
    id: 3,
    dispatchRef: "DSP-0004",
    vehicleNumber: "MH12 GH 3456",
    driverName: "Pappu Singh",
    customer: "Big Bazaar",
    route: "Pune to Lucknow",
    departureTime: "2026-11-28 05:00",
    expectedArrivalTime: "2026-11-29 08:00",
    expectedDeliveryTime: "2026-11-29 11:00",
    actualArrivalTime: "",
    actualDeliveryTime: "",
    lastStatusUpdate: "2026-11-29 18:00",
    updateSource: "Manual Entry",
    delayReason: "Highway blocked near Kanpur",
    followUpNotes: "Driver contacted, expected by tomorrow noon",
    status: "Delayed",
    tripId: "TRIP-0003",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Assigned": "bg-amber-100 text-amber-700",
  "In Transit": "bg-amber-100 text-amber-700",
  "Delivered": "bg-green-100 text-green-700",
  "Delayed": "bg-red-100 text-red-700",
  "Returned": "bg-green-100 text-green-700",
  "Cancelled": "bg-red-100 text-red-700",
};

const TripList = () => {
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
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchTrips = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.tripId, item.dispatchRef, item.vehicleNumber, item.driverName, item.customer, item.expectedDeliveryTime, item.lastStatusUpdate]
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
    fetchTrips();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedTrip(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedTrip(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedTrip(record);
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
          tripId: `TRIP-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedTrip?.id
            ? {
                ...item,
                ...values,
                tripId: item.tripId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Trip",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.dispatchRef}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Trip deleted successfully!");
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
      title: "TRIP ID",
      dataIndex: "tripId",
      key: "tripId",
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
      title: "DISPATCH ID",
      dataIndex: "dispatchRef",
      key: "dispatchRef",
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
      title: "DRIVER",
      dataIndex: "driverName",
      key: "driverName",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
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
      title: "EXPECTED DELIVERY TIME",
      dataIndex: "expectedDeliveryTime",
      key: "expectedDeliveryTime",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "LAST STATUS UPDATE",
      dataIndex: "lastStatusUpdate",
      key: "lastStatusUpdate",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "TRIP STATUS",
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
          <Tooltip title="View Trip">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Trip">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Trip">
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
    "Trip ID": item.tripId,
    "Dispatch ID": item.dispatchRef,
    "Vehicle": item.vehicleNumber,
    "Driver": item.driverName,
    "Customer": item.customer,
    "Route": item.route,
    "Departure Time": item.departureTime,
    "Expected Arrival Time": item.expectedArrivalTime,
    "Expected Delivery Time": item.expectedDeliveryTime,
    "Actual Arrival Time": item.actualArrivalTime,
    "Actual Delivery Time": item.actualDeliveryTime,
    "Last Status Update": item.lastStatusUpdate,
    "Update Source": item.updateSource,
    "Delay Reason": item.delayReason,
    "Follow-up Notes": item.followUpNotes,
    "Trip Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <NodeIndexOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Trip & Delivery
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Activity based status - not live GPS location
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Trip
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  TRIP STATUS
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Assigned">Assigned</Option>
                  <Option value="In Transit">In Transit</Option>
                  <Option value="Delivered">Delivered</Option>
                  <Option value="Delayed">Delayed</Option>
                  <Option value="Returned">Returned</Option>
                  <Option value="Cancelled">Cancelled</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Dispatch ID..."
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
                    fetchTrips();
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
                onClick={() => handleExport("excel", exportData, "Trip_Delivery")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Trip_Delivery")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Trip_Delivery")}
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
      <TripModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        tripData={selectedTrip}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <TripViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedTrip}
      />
    </div>
  );
};

export default TripList;
