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
  CarOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import VehicleModal from "./VehicleModal";
import VehicleViewModal from "./VehicleViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    vehicleId: "VEH-0001",
    registrationNumber: "UP16 AB 1234",
    vehicleType: "Truck",
    make: "Tata Motors",
    model: "Signa 3518",
    manufacturingYear: 2021,
    fuelType: "Diesel",
    bodyType: "Closed Body",
    vehicleCapacity: 10,
    capacityUnit: "TON",
    chassisNumber: "MAT466431M2K12345",
    engineNumber: "B5.9-180-78812",
    vehiclePhoto: "",
    ownershipType: "Company",
    ownerTransporter: "Shree Ram Transport",
    assignedDriver: "Ramesh Yadav",
    department: "Transport",
    facility: "Noida Factory - Unit 1",
    currentAvailability: "Available",
    odometerReading: 45210,
    lastTripRef: "TRIP-0001",
    tripsThisMonth: 9,
    lastServiceDate: "2026-10-15",
    nextServiceDue: "2027-01-15",
    gpsEnabled: "Yes",
    gpsDeviceId: "GPS-AMB-1001",
    rcNumber: "UP16AB1234-RC",
    rcExpiry: "2036-03-10",
    insurancePolicyNo: "POL-ICICI-778812",
    insuranceCompany: "ICICI Lombard",
    insuranceExpiry: "2026-12-20",
    fitnessExpiry: "2027-03-09",
    permitType: "National Permit",
    permitNumber: "NP/UP/2021/55120",
    permitExpiry: "2026-08-31",
    pucExpiry: "2027-01-05",
    complianceDocuments: "https://docs.example.com/UP16AB1234",
    documentFiles: "RC_UP16AB1234.pdf, Insurance_2026.pdf",
    remarks: "Returned with empty pallets on 30 Nov",
    operationalStatus: "Active",
  },
  {
    id: 2,
    vehicleId: "VEH-0002",
    registrationNumber: "HR26 CD 5678",
    vehicleType: "Container",
    make: "Ashok Leyland",
    model: "Ecomet 1615",
    manufacturingYear: 2020,
    fuelType: "Diesel",
    bodyType: "Container",
    vehicleCapacity: 20,
    capacityUnit: "TON",
    chassisNumber: "MB1PBEFC9LPXT5678",
    engineNumber: "H6-ALC-55210",
    vehiclePhoto: "",
    ownershipType: "Hired",
    ownerTransporter: "Gati Roadways",
    assignedDriver: "Mohan Lal",
    department: "Dispatch",
    facility: "Gurugram Warehouse",
    currentAvailability: "Loading",
    odometerReading: 128400,
    lastTripRef: "TRIP-0005",
    tripsThisMonth: 6,
    lastServiceDate: "2026-09-02",
    nextServiceDue: "2026-12-02",
    gpsEnabled: "No",
    gpsDeviceId: "",
    rcNumber: "HR26CD5678-RC",
    rcExpiry: "2035-06-18",
    insurancePolicyNo: "POL-BAJAJ-441207",
    insuranceCompany: "Bajaj Allianz",
    insuranceExpiry: "2027-02-14",
    fitnessExpiry: "2027-06-17",
    permitType: "State Permit",
    permitNumber: "SP/HR/2020/99812",
    permitExpiry: "2027-06-17",
    pucExpiry: "2026-11-28",
    complianceDocuments: "https://docs.example.com/HR26CD5678",
    documentFiles: "RC_HR26CD5678.pdf",
    remarks: "PUC expired - renewal booked for 03 Dec",
    operationalStatus: "Active",
  },
  {
    id: 3,
    vehicleId: "VEH-0003",
    registrationNumber: "DL01 EF 9012",
    vehicleType: "Tempo",
    make: "Mahindra",
    model: "Bolero Maxx Pik-Up",
    manufacturingYear: 2022,
    fuelType: "CNG",
    bodyType: "Open Body",
    vehicleCapacity: 2000,
    capacityUnit: "KG",
    chassisNumber: "MA1ZN2GHKN2A90120",
    engineNumber: "M2DICR-30019",
    vehiclePhoto: "",
    ownershipType: "Third Party",
    ownerTransporter: "VRL Logistics",
    assignedDriver: "Sanjay Kumar",
    department: "Transport",
    facility: "Pune Factory - Unit 2",
    currentAvailability: "On Trip",
    odometerReading: 38750,
    lastTripRef: "TRIP-0002",
    tripsThisMonth: 6,
    lastServiceDate: "2026-11-05",
    nextServiceDue: "2027-02-05",
    gpsEnabled: "No",
    gpsDeviceId: "",
    rcNumber: "DL01EF9012-RC",
    rcExpiry: "2037-01-20",
    insurancePolicyNo: "POL-HDFC-330918",
    insuranceCompany: "HDFC ERGO",
    insuranceExpiry: "2027-01-19",
    fitnessExpiry: "2026-12-06",
    permitType: "Local Permit",
    permitNumber: "LP/DL/2022/10021",
    permitExpiry: "2027-01-19",
    pucExpiry: "2027-04-02",
    complianceDocuments: "https://docs.example.com/DL01EF9012",
    documentFiles: "Fitness_DL01EF9012.pdf",
    remarks: "Fitness renewal application submitted",
    operationalStatus: "Active",
  },
  {
    id: 4,
    vehicleId: "VEH-0004",
    registrationNumber: "MH12 GH 3456",
    vehicleType: "Truck",
    make: "BharatBenz",
    model: "1617R",
    manufacturingYear: 2019,
    fuelType: "Diesel",
    bodyType: "Open Body",
    vehicleCapacity: 16,
    capacityUnit: "TON",
    chassisNumber: "MEC0617RCKP033456",
    engineNumber: "OM926-90022",
    vehiclePhoto: "",
    ownershipType: "Hired",
    ownerTransporter: "VRL Logistics",
    assignedDriver: "Pappu Singh",
    department: "Transport",
    facility: "Pune Factory - Unit 2",
    currentAvailability: "Under Maintenance",
    odometerReading: 212900,
    lastTripRef: "TRIP-0003",
    tripsThisMonth: 3,
    lastServiceDate: "2026-06-20",
    nextServiceDue: "2026-09-20",
    gpsEnabled: "Yes",
    gpsDeviceId: "GPS-VRL-2207",
    rcNumber: "MH12GH3456-RC",
    rcExpiry: "2034-04-11",
    insurancePolicyNo: "POL-TATA-118430",
    insuranceCompany: "Tata AIG",
    insuranceExpiry: "2027-04-10",
    fitnessExpiry: "2027-04-10",
    permitType: "National Permit",
    permitNumber: "NP/MH/2019/77412",
    permitExpiry: "2027-04-10",
    pucExpiry: "2027-02-28",
    complianceDocuments: "https://docs.example.com/MH12GH3456",
    documentFiles: "",
    remarks: "Service overdue - brake work pending",
    operationalStatus: "Under Maintenance",
  },
];

// ========== AVAILABILITY COLORS ==========
const AVAILABILITY_COLORS = {
  Available: "bg-green-100 text-green-700",
  "On Trip": "bg-blue-50 text-blue-700",
  Loading: "bg-amber-100 text-amber-700",
  Unloading: "bg-amber-100 text-amber-700",
  "Under Maintenance": "bg-orange-100 text-orange-700",
  "Not Available": "bg-red-100 text-red-700",
};

const VehicleList = () => {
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
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchVehicles = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.operationalStatus !== status) return false;
      if (!searchText) return true;
      return [item.vehicleId, item.registrationNumber, item.vehicleType, item.make, item.ownershipType, item.assignedDriver, item.currentAvailability, item.chassisNumber]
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
    fetchVehicles();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedVehicle(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedVehicle(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedVehicle(record);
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
          vehicleId: `VEH-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedVehicle?.id
            ? { ...item, ...values, vehicleId: item.vehicleId }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Vehicle",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.registrationNumber}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Vehicle deleted successfully!");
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
      align: "center",
      responsive: ["lg", "xl"],
      render: (_, __, index) => (
        <Tooltip title={`Row ${index + 1}`}>
          <span>{(page - 1) * pageSize + index + 1}</span>
        </Tooltip>
      ),
    },

    {
      title: "VEHICLE ID",
      dataIndex: "vehicleId",
      key: "vehicleId",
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
      title: "REGISTRATION NUMBER",
      dataIndex: "registrationNumber",
      key: "registrationNumber",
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
      title: "VEHICLE TYPE",
      dataIndex: "vehicleType",
      key: "vehicleType",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "OWNERSHIP TYPE",
      dataIndex: "ownershipType",
      key: "ownershipType",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "ASSIGNED DRIVER",
      dataIndex: "assignedDriver",
      key: "assignedDriver",
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "CURRENT AVAILABILITY",
      dataIndex: "currentAvailability",
      key: "currentAvailability",
      align: "center",
      render: (value) => (
        <span
          className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
            AVAILABILITY_COLORS[value] || "bg-gray-100 text-gray-700"
          }`}
        >
          {value || "—"}
        </span>
      ),
    },

    {
      title: "INSURANCE EXPIRY",
      dataIndex: "insuranceExpiry",
      key: "insuranceExpiry",
      align: "center",
      render: (value) => {
        if (!value) return "—";
        const days = Math.ceil((new Date(value) - new Date(new Date().toDateString())) / 86400000);
        return (
          <Tooltip title={days < 0 ? `Expired ${-days} days ago` : `${days} days left`}>
            <span className={days < 0 ? "font-semibold text-red-600" : days <= 30 ? "font-semibold text-amber-600" : ""}>
              {value}
            </span>
          </Tooltip>
        );
      },
    },

    {
      title: "OPERATIONAL STATUS",
      dataIndex: "operationalStatus",
      key: "operationalStatus",
      align: "center",
      render: (value) => (
        <Tooltip title={value}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              value === "Active"
                ? "bg-green-100 text-green-700"
                : value === "Under Maintenance"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-red-100 text-red-700"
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
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View Vehicle">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Vehicle">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Vehicle">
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
    "Vehicle ID": item.vehicleId,
    "Registration Number": item.registrationNumber,
    "Vehicle Type": item.vehicleType,
    "Make / Brand": item.make,
    "Model": item.model,
    "Manufacturing Year": item.manufacturingYear,
    "Fuel Type": item.fuelType,
    "Body Type": item.bodyType,
    "Vehicle Capacity": item.vehicleCapacity,
    "Capacity Unit": item.capacityUnit,
    "Chassis Number": item.chassisNumber,
    "Engine Number": item.engineNumber,
    "Ownership Type": item.ownershipType,
    "Owner / Transporter": item.ownerTransporter,
    "Assigned Driver": item.assignedDriver,
    "Department": item.department,
    "Facility": item.facility,
    "Current Availability": item.currentAvailability,
    "Odometer (KM)": item.odometerReading,
    "Last Trip ID": item.lastTripRef,
    "Trips This Month": item.tripsThisMonth,
    "Last Service Date": item.lastServiceDate,
    "Next Service Due": item.nextServiceDue,
    "GPS Enabled": item.gpsEnabled,
    "GPS Device ID": item.gpsDeviceId,
    "RC Number": item.rcNumber,
    "RC Expiry": item.rcExpiry,
    "Insurance Policy No": item.insurancePolicyNo,
    "Insurance Company": item.insuranceCompany,
    "Insurance Expiry": item.insuranceExpiry,
    "Fitness Expiry": item.fitnessExpiry,
    "Permit Type": item.permitType,
    "Permit Number": item.permitNumber,
    "Permit Expiry": item.permitExpiry,
    "PUC Expiry": item.pucExpiry,
    "Compliance Documents": item.complianceDocuments,
    "Remarks": item.remarks,
    "Operational Status": item.operationalStatus,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <CarOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Vehicle Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Vehicle
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  OPERATIONAL STATUS
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Active">Active</Option>
                  <Option value="Under Maintenance">Under Maintenance</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Registration Number..."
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
                    fetchVehicles();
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
                onClick={() => handleExport("excel", exportData, "Vehicle_Master")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Vehicle_Master")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Vehicle_Master")}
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
              scroll={{ x: "max-content" }}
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
      <VehicleModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        vehicleData={selectedVehicle}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <VehicleViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedVehicle}
      />
    </div>
  );
};

export default VehicleList;
