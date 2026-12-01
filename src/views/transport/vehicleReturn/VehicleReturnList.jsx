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
  RollbackOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import VehicleReturnModal from "./VehicleReturnModal";
import VehicleReturnViewModal from "./VehicleReturnViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    tripRef: "TRIP-0001",
    vehicleNumber: "UP16 AB 1234",
    driverName: "Ramesh Yadav",
    expectedReturnTime: "2026-11-30 10:00",
    actualReturnTime: "2026-11-30 12:30",
    returnDelay: "2h 30m",
    odometerReading: 45210,
    returnRemarks: "Returned with empty pallets",
    verifiedBy: "Rahul Sharma",
    availableForNextTrip: "Yes",
    status: "Verified",
    returnId: "VR-0001",
    exceptions: "Sample exceptions 1",
  },
  {
    id: 2,
    tripRef: "TRIP-0003",
    vehicleNumber: "MH12 GH 3456",
    driverName: "Pappu Singh",
    expectedReturnTime: "2026-11-30 20:00",
    actualReturnTime: "",
    returnDelay: "",
    odometerReading: 0,
    returnRemarks: "",
    exceptions: "Trip delayed - vehicle still on route",
    verifiedBy: "",
    availableForNextTrip: "No",
    status: "Overdue",
    returnId: "VR-0002",
  },
  {
    id: 3,
    tripRef: "TRIP-0002",
    vehicleNumber: "DL01 EF 9012",
    driverName: "Sanjay Kumar",
    expectedReturnTime: "2026-12-03 08:00",
    actualReturnTime: "",
    returnDelay: "",
    odometerReading: 0,
    returnRemarks: "",
    verifiedBy: "",
    availableForNextTrip: "No",
    status: "Expected",
    returnId: "VR-0003",
    exceptions: "Sample exceptions 3",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Expected": "bg-amber-100 text-amber-700",
  "Returned": "bg-green-100 text-green-700",
  "Overdue": "bg-red-100 text-red-700",
  "Verified": "bg-green-100 text-green-700",
};

// "YYYY-MM-DD HH:mm" -> "Xh Ym" difference
const calcDuration = (from, to) => {
  if (!from || !to) return "";
  const minutes = Math.round(
    (new Date(to.replace(" ", "T")) - new Date(from.replace(" ", "T"))) / 60000,
  );
  if (Number.isNaN(minutes) || minutes < 0) return "";
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

const VehicleReturnList = () => {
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
  const [selectedVehicleReturn, setSelectedVehicleReturn] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchVehicleReturns = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.returnId, item.tripRef, item.vehicleNumber, item.expectedReturnTime, item.actualReturnTime, item.returnDelay]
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
    fetchVehicleReturns();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedVehicleReturn(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedVehicleReturn(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedVehicleReturn(record);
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
          returnId: `VR-${String(nextId).padStart(4, "0")}`,
          returnDelay: calcDuration(values.expectedReturnTime, values.actualReturnTime),
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedVehicleReturn?.id
            ? {
                ...item,
                ...values,
                returnId: item.returnId,
                returnDelay: calcDuration(values.expectedReturnTime, values.actualReturnTime),
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Vehicle Return",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.tripRef}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Vehicle Return deleted successfully!");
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
      title: "RETURN ID",
      dataIndex: "returnId",
      key: "returnId",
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
      title: "TRIP ID",
      dataIndex: "tripRef",
      key: "tripRef",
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
      title: "EXPECTED RETURN DATE & TIME",
      dataIndex: "expectedReturnTime",
      key: "expectedReturnTime",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "ACTUAL RETURN DATE & TIME",
      dataIndex: "actualReturnTime",
      key: "actualReturnTime",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "RETURN DELAY",
      dataIndex: "returnDelay",
      key: "returnDelay",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "RETURN STATUS",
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
          <Tooltip title="View Vehicle Return">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Vehicle Return">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Vehicle Return">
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
    "Return ID": item.returnId,
    "Trip ID": item.tripRef,
    "Vehicle": item.vehicleNumber,
    "Driver": item.driverName,
    "Expected Return Date & Time": item.expectedReturnTime,
    "Actual Return Date & Time": item.actualReturnTime,
    "Return Delay": item.returnDelay,
    "Odometer Reading (KM)": item.odometerReading,
    "Return Remarks": item.returnRemarks,
    "Exceptions": item.exceptions,
    "Return Verified By": item.verifiedBy,
    "Available for Next Trip": item.availableForNextTrip,
    "Return Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <RollbackOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Vehicle Return
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Vehicle Return
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  RETURN STATUS
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Expected">Expected</Option>
                  <Option value="Returned">Returned</Option>
                  <Option value="Overdue">Overdue</Option>
                  <Option value="Verified">Verified</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Trip ID..."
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
                    fetchVehicleReturns();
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
                onClick={() => handleExport("excel", exportData, "Vehicle_Return")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Vehicle_Return")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Vehicle_Return")}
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
      <VehicleReturnModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        vehicleReturnData={selectedVehicleReturn}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <VehicleReturnViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedVehicleReturn}
      />
    </div>
  );
};

export default VehicleReturnList;
