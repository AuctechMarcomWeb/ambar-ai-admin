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
  ExportOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import OutwardRegisterModal from "./OutwardRegisterModal";
import OutwardRegisterViewModal from "./OutwardRegisterViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    materialName: "Corrugation Roller",
    specifications: "B-flute, 1.8m",
    quantity: 1,
    serialNumber: "CRG-R-0021",
    purpose: "Repair",
    originFacility: "Noida Factory - Unit 1",
    originDepartment: "Maintenance",
    vendor: "Sharma Machine Works",
    responsibleEmployee: "Karan Mehta",
    approver: "Neha Singh",
    challanNumber: "GP-2026-0412",
    outwardDate: "2026-11-18",
    expectedReturnDate: "2026-11-24",
    estimatedCharges: 48000,
    status: "Closed",
    trackingId: "MO-0001",
    photos: "",
    supportingDocs: "",
  },
  {
    id: 2,
    materialName: "Gear Box Assembly",
    specifications: "Printing machine main drive",
    quantity: 2,
    serialNumber: "PRN-GB-11, PRN-GB-12",
    purpose: "Rework",
    originFacility: "Noida Factory - Unit 1",
    originDepartment: "Production",
    vendor: "Sharma Machine Works",
    responsibleEmployee: "Karan Mehta",
    approver: "Neha Singh",
    challanNumber: "GP-2026-0430",
    outwardDate: "2026-11-22",
    expectedReturnDate: "2026-11-29",
    estimatedCharges: 22000,
    status: "Overdue",
    trackingId: "MO-0002",
    photos: "",
    supportingDocs: "",
  },
  {
    id: 3,
    materialName: "Motor 15 HP",
    specifications: "3 phase, rewinding",
    quantity: 3,
    serialNumber: "MTR-15-01/02/03",
    purpose: "Repair",
    originFacility: "Noida Factory - Unit 1",
    originDepartment: "Maintenance",
    vendor: "Power Electricals",
    responsibleEmployee: "Karan Mehta",
    approver: "Neha Singh",
    challanNumber: "GP-2026-0441",
    outwardDate: "2026-11-25",
    expectedReturnDate: "2026-12-05",
    estimatedCharges: 18000,
    status: "Partially Returned",
    trackingId: "MO-0003",
    photos: "",
    supportingDocs: "",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "Sent": "bg-green-100 text-green-700",
  "At Vendor": "bg-amber-100 text-amber-700",
  "Partially Returned": "bg-amber-100 text-amber-700",
  "Returned": "bg-green-100 text-green-700",
  "Closed": "bg-green-100 text-green-700",
  "Overdue": "bg-red-100 text-red-700",
};

const OutwardRegisterList = () => {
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
  const [selectedOutwardRegister, setSelectedOutwardRegister] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchOutwardRegisters = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.trackingId, item.materialName, item.purpose, item.vendor, item.outwardDate, item.expectedReturnDate]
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
    fetchOutwardRegisters();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedOutwardRegister(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedOutwardRegister(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedOutwardRegister(record);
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
          trackingId: `MO-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedOutwardRegister?.id
            ? {
                ...item,
                ...values,
                trackingId: item.trackingId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Outward",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.materialName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Outward deleted successfully!");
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
      title: "TRACKING ID",
      dataIndex: "trackingId",
      key: "trackingId",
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
      title: "MATERIAL / PART NAME",
      dataIndex: "materialName",
      key: "materialName",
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
      title: "QUANTITY",
      dataIndex: "quantity",
      key: "quantity",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "PURPOSE",
      dataIndex: "purpose",
      key: "purpose",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "VENDOR / SERVICE PROVIDER",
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
      title: "OUTWARD DATE",
      dataIndex: "outwardDate",
      key: "outwardDate",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "EXPECTED RETURN DATE",
      dataIndex: "expectedReturnDate",
      key: "expectedReturnDate",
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
          <Tooltip title="View Outward">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Outward">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Outward">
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
    "Tracking ID": item.trackingId,
    "Material / Part Name": item.materialName,
    "Specifications": item.specifications,
    "Quantity": item.quantity,
    "Serial Number": item.serialNumber,
    "Photographs": item.photos,
    "Purpose": item.purpose,
    "Origin Facility": item.originFacility,
    "Origin Department": item.originDepartment,
    "Vendor / Service Provider": item.vendor,
    "Responsible Employee": item.responsibleEmployee,
    "Approver": item.approver,
    "Challan / Gate Pass No.": item.challanNumber,
    "Outward Date": item.outwardDate,
    "Expected Return Date": item.expectedReturnDate,
    "Estimated Charges": item.estimatedCharges,
    "Supporting Documents": item.supportingDocs,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <ExportOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Material Outward Register
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Outward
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
                  <Option value="Sent">Sent</Option>
                  <Option value="At Vendor">At Vendor</Option>
                  <Option value="Partially Returned">Partially Returned</Option>
                  <Option value="Returned">Returned</Option>
                  <Option value="Closed">Closed</Option>
                  <Option value="Overdue">Overdue</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Material / Part Name..."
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
                    fetchOutwardRegisters();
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
                onClick={() => handleExport("excel", exportData, "Material_Outward_Register")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Material_Outward_Register")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Material_Outward_Register")}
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
      <OutwardRegisterModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        outwardData={selectedOutwardRegister}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <OutwardRegisterViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedOutwardRegister}
      />
    </div>
  );
};

export default OutwardRegisterList;
