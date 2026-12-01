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
  LoginOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import GateEntryModal from "./GateEntryModal";
import GateEntryViewModal from "./GateEntryViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    movementType: "Incoming",
    vehicleNumber: "UP16 AB 1234",
    driverName: "Ramesh Yadav",
    partyType: "Supplier",
    partyName: "JK Paper Ltd",
    purposeOfVisit: "Material Delivery",
    materialDetails: "Kraft paper reels - 12 TON",
    arrivalTime: "2026-12-01 08:10",
    gateInTime: "2026-12-01 08:25",
    gateOutTime: "2026-12-01 11:40",
    totalTimeInside: "3h 15m",
    securityStaff: "Suresh Yadav",
    entryStatus: "Exited",
    gateEntryId: "GE-0001",
    transporter: "Shree Ram Transport",
    documents: "",
    exceptionReason: "Sample authorised exception reason 1",
  },
  {
    id: 2,
    movementType: "Outgoing",
    vehicleNumber: "HR26 CD 5678",
    driverName: "Mohan Lal",
    partyType: "Customer",
    partyName: "Reliance Retail Ltd",
    purposeOfVisit: "Dispatch",
    materialDetails: "Corrugated boxes - 4500 PCS",
    arrivalTime: "2026-12-01 09:00",
    gateInTime: "2026-12-01 09:05",
    gateOutTime: "",
    totalTimeInside: "",
    securityStaff: "Suresh Yadav",
    entryStatus: "Inside Premises",
    gateEntryId: "GE-0002",
    transporter: "Gati Roadways",
    documents: "",
    exceptionReason: "Sample authorised exception reason 2",
  },
  {
    id: 3,
    movementType: "Incoming",
    vehicleNumber: "DL01 EF 9012",
    driverName: "Sanjay Kumar",
    partyType: "Supplier",
    partyName: "Tata Steel Ltd",
    purposeOfVisit: "Material Delivery",
    materialDetails: "Steel strapping - 2 TON",
    arrivalTime: "2026-11-30 14:00",
    gateInTime: "2026-11-30 14:10",
    gateOutTime: "2026-11-30 19:45",
    totalTimeInside: "5h 35m",
    securityStaff: "Mahesh Kumar",
    exceptionReason: "Duplicate active entry allowed - previous exit not recorded",
    entryStatus: "Exception",
    gateEntryId: "GE-0003",
    transporter: "VRL Logistics",
    documents: "",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Inside Premises": "bg-amber-100 text-amber-700",
  "Exited": "bg-green-100 text-green-700",
  "Exception": "bg-red-100 text-red-700",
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

const GateEntryList = () => {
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
  const [selectedGateEntry, setSelectedGateEntry] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchGateEntrys = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.entryStatus !== status) return false;
      if (!searchText) return true;
      return [item.gateEntryId, item.vehicleNumber, item.movementType, item.driverName, item.purposeOfVisit, item.gateInTime, item.totalTimeInside]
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
    fetchGateEntrys();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedGateEntry(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedGateEntry(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedGateEntry(record);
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
          gateEntryId: `GE-${String(nextId).padStart(4, "0")}`,
          totalTimeInside: calcDuration(values.gateInTime, values.gateOutTime),
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedGateEntry?.id
            ? {
                ...item,
                ...values,
                gateEntryId: item.gateEntryId,
                totalTimeInside: calcDuration(values.gateInTime, values.gateOutTime),
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Gate Entry",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.vehicleNumber}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Gate Entry deleted successfully!");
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
      title: "GATE ENTRY ID",
      dataIndex: "gateEntryId",
      key: "gateEntryId",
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
      title: "VEHICLE NUMBER",
      dataIndex: "vehicleNumber",
      key: "vehicleNumber",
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
      title: "MOVEMENT TYPE",
      dataIndex: "movementType",
      key: "movementType",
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
      title: "PURPOSE OF VISIT",
      dataIndex: "purposeOfVisit",
      key: "purposeOfVisit",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "GATE-IN TIME",
      dataIndex: "gateInTime",
      key: "gateInTime",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "TOTAL TIME INSIDE",
      dataIndex: "totalTimeInside",
      key: "totalTimeInside",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "ENTRY STATUS",
      dataIndex: "entryStatus",
      key: "entryStatus",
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
          <Tooltip title="View Gate Entry">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Gate Entry">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Gate Entry">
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
    "Gate Entry ID": item.gateEntryId,
    "Movement Type": item.movementType,
    "Vehicle Number": item.vehicleNumber,
    "Driver": item.driverName,
    "Transporter": item.transporter,
    "Supplier / Customer": item.partyType,
    "Party Name": item.partyName,
    "Purpose of Visit": item.purposeOfVisit,
    "Material Details": item.materialDetails,
    "Arrival Time": item.arrivalTime,
    "Gate-In Time": item.gateInTime,
    "Gate-Out Time": item.gateOutTime,
    "Total Time Inside": item.totalTimeInside,
    "Gate / Security Employee": item.securityStaff,
    "Documents / Photographs": item.documents,
    "Authorised Exception Reason": item.exceptionReason,
    "Entry Status": item.entryStatus,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <LoginOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Gate Entry & Exit
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Gate Entry
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  ENTRY STATUS
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Inside Premises">Inside Premises</Option>
                  <Option value="Exited">Exited</Option>
                  <Option value="Exception">Exception</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Vehicle Number..."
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
                    fetchGateEntrys();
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
                onClick={() => handleExport("excel", exportData, "Gate_Entry_Exit")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Gate_Entry_Exit")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Gate_Entry_Exit")}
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
      <GateEntryModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        gateEntryData={selectedGateEntry}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <GateEntryViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedGateEntry}
      />
    </div>
  );
};

export default GateEntryList;
