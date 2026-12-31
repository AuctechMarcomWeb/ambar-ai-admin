import React, { useState, useEffect, useCallback } from "react";
import {
  Table, Button, Input, Select, Modal, message, Pagination, Tooltip,
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  FilterOutlined, CarOutlined, ExclamationCircleOutlined,
  FileExcelOutlined, FilePdfOutlined, PrinterOutlined, UndoOutlined,
} from "@ant-design/icons";
import VehicleModal from "./VehicleModal";
import VehicleViewModal from "./VehicleViewModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, postRequest, patchRequest, deleteRequest } from "../../../Helpers";
import { authorColumn } from "../../../Utils/authorColumn";
import { authorExport } from "../../../Utils/authors";

const { Option } = Select;
const { confirm } = Modal;

const API = "vehicles";

// Status badge helper
const availBadge = (val) => {
  const map = {
    AVAILABLE:         "bg-green-100 text-green-700",
    ON_TRIP:           "bg-blue-100 text-blue-700",
    LOADING:           "bg-yellow-100 text-yellow-700",
    UNLOADING:         "bg-orange-100 text-orange-700",
    UNDER_MAINTENANCE: "bg-amber-100 text-amber-700",
    NOT_AVAILABLE:     "bg-red-100 text-red-700",
  };
  const label = {
    AVAILABLE: "Available", ON_TRIP: "On Trip", LOADING: "Loading",
    UNLOADING: "Unloading", UNDER_MAINTENANCE: "Under Maintenance", NOT_AVAILABLE: "Not Available",
  };
  return <span className={`inline-flex min-w-[90px] justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${map[val] || "bg-gray-100 text-gray-700"}`}>{label[val] || val || "-"}</span>;
};

const opBadge = (val) => {
  const map = { ACTIVE: "bg-green-100 text-green-700", UNDER_MAINTENANCE: "bg-amber-100 text-amber-700", INACTIVE: "bg-red-100 text-red-700" };
  const label = { ACTIVE: "Active", UNDER_MAINTENANCE: "Under Maintenance", INACTIVE: "Inactive" };
  return <span className={`inline-flex min-w-[76px] justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${map[val] || "bg-gray-100 text-gray-700"}`}>{label[val] || val || "-"}</span>;
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN") : "-";

const VehicleList = () => {
  const [data, setData]                   = useState([]);
  const [loading, setLoading]             = useState(false);
  const [totalRecords, setTotalRecords]   = useState(0);

  const [statusFilter, setStatusFilter]   = useState("All");
  const [search, setSearch]               = useState("");
  const [appliedStatus, setAppliedStatus] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [page, setPage]       = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [modalVisible, setModalVisible]   = useState(false);
  const [modalMode, setModalMode]         = useState("add");
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [viewVisible, setViewVisible]     = useState(false);

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("limit", pageSize);
      params.set("isPagination", "true");
      if (appliedStatus && appliedStatus !== "All") params.set("operationalStatus", appliedStatus);
      if (appliedSearch) params.set("search", appliedSearch);

      const res = await getRequest(`${API}?${params.toString()}`);
      setData(res?.data?.data || []);
      setTotalRecords(res?.data?.pagination?.totalRecords || 0);
    } catch (err) {
      message.error(err?.response?.data?.message || "Failed to fetch vehicles");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, appliedStatus, appliedSearch]);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const handleApply = () => { setAppliedStatus(statusFilter); setAppliedSearch(search); setPage(1); };
  const handleReset = () => { setStatusFilter("All"); setSearch(""); setAppliedStatus(""); setAppliedSearch(""); setPage(1); };

  const handleAdd  = () => { setModalMode("add"); setSelectedVehicle(null); setModalVisible(true); };
  const handleView = (r) => { setSelectedVehicle(r); setViewVisible(true); };
  const handleEdit = (r) => { setModalMode("edit"); setSelectedVehicle(r); setModalVisible(true); };

  const handleSave = async (values, mode, id) => {
    try {
      if (mode === "add") {
        await postRequest({ url: API, cred: values });
        message.success("Vehicle added successfully!");
      } else {
        const { updatePayload, statusPayload } = values;
        await patchRequest({ url: `${API}/${id}`, cred: updatePayload });
        if (statusPayload) {
          await patchRequest({ url: `${API}/${id}/status`, cred: { operationalStatus: statusPayload } });
        }
        message.success("Vehicle updated successfully!");
      }
      fetchVehicles();
    } catch (err) {
      const errors = err?.response?.data?.errors;
      const msg = (errors?.length ? errors.map((e) => e.message).join(", ") : null) ||
        err?.response?.data?.message || "Operation failed";
      message.error(msg);
      throw err;
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Vehicle",
      icon: <ExclamationCircleOutlined />,
      content: `Delete "${record.registrationNumber}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await deleteRequest(`${API}/${record.id}`);
          message.success("Vehicle deleted!");
          fetchVehicles();
        } catch (err) {
          message.error(err?.response?.data?.message || "Delete failed");
        }
      },
    });
  };

  const handlePageChange = (newPage, newPageSize) => {
    if (newPageSize !== pageSize) { setPageSize(newPageSize); setPage(1); }
    else setPage(newPage);
  };

  const columns = [
    { title: "Sr.No.", key: "index", align: "center", width: 70, render: (_, __, i) => (page - 1) * pageSize + i + 1 },
    { title: "VEHICLE ID", dataIndex: "vehicleId", key: "vehicleId", render: (t) => <span style={{ fontWeight: 600 }}>{t || "-"}</span> },
    { title: "REGISTRATION NUMBER", dataIndex: "registrationNumber", key: "registrationNumber", render: (t) => <span style={{ fontWeight: 600 }}>{t || "-"}</span> },
    { title: "VEHICLE TYPE", dataIndex: "vehicleType", key: "vehicleType", render: (t) => <span>{t || "-"}</span> },
    { title: "OWNERSHIP TYPE", dataIndex: "ownershipType", key: "ownershipType", render: (t) => <span>{t || "-"}</span> },
    // Private vehicle: customer / supplier chosen at gate registration (or last gate entry)
    {
      title: "CUSTOMER / SUPPLIER", key: "parties",
      render: (_, r) => (!r.customer && !r.supplier ? <span>-</span> : (
        <div style={{ lineHeight: 1.4 }}>
          {r.customer ? <div><span style={{ color: "#64748b", fontSize: 12 }}>Customer: </span><span style={{ fontWeight: 600 }}>{r.customer.partyName}</span></div> : null}
          {r.supplier ? <div><span style={{ color: "#64748b", fontSize: 12 }}>Supplier: </span><span style={{ fontWeight: 600 }}>{r.supplier.vendorName}</span></div> : null}
        </div>
      )),
    },
    { title: "ASSIGNED DRIVER", dataIndex: "assignedDriver", key: "assignedDriver", render: (t) => <span>{t || "-"}</span> },
    { title: "CURRENT AVAILABILITY", dataIndex: "currentAvailability", key: "currentAvailability", align: "center", render: availBadge },
    { title: "INSURANCE EXPIRY", dataIndex: "insuranceExpiry", key: "insuranceExpiry", render: fmtDate },
    { title: "OPERATIONAL STATUS", dataIndex: "operationalStatus", key: "operationalStatus", align: "center", render: opBadge },
    // Who added / last changed it (Fleet Controller tagged)
    authorColumn(),
    {
      title: "ACTION", key: "actions", align: "center", fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View"><Button size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} /></Tooltip>
          <Tooltip title="Edit"><Button type="primary" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} /></Tooltip>
          <Tooltip title="Delete"><Button danger size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(record)} /></Tooltip>
        </div>
      ),
    },
  ];

  const exportData = data.map((item) => ({
    "Vehicle ID":          item.vehicleId,
    "Registration Number": item.registrationNumber,
    "Vehicle Type":        item.vehicleType,
    "Make":                item.make || "",
    "Model":               item.model || "",
    "Ownership Type":      item.ownershipType,
    "Customer":            item.customer?.partyName || "-",
    "Supplier":            item.supplier?.vendorName || "-",
    "Assigned Driver":     item.assignedDriver || "",
    "Availability":        item.currentAvailability,
    "Insurance Expiry":    fmtDate(item.insuranceExpiry),
    "Operational Status":  item.operationalStatus,
    ...authorExport(item),
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <CarOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">Vehicle Master</span>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} size="middle" className="!rounded-md !font-semibold">+ Add Vehicle</Button>
        </div>

        <div className="p-4">
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">OPERATIONAL STATUS</span>
                <Select value={statusFilter} onChange={setStatusFilter} size="middle" className="w-full sm:!w-[200px]">
                  <Option value="All">All</Option>
                  <Option value="ACTIVE">Active</Option>
                  <Option value="UNDER_MAINTENANCE">Under Maintenance</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">SEARCH</span>
                <Input placeholder="Registration Number..." value={search} onChange={(e) => setSearch(e.target.value)} onPressEnter={handleApply} size="middle" allowClear className="w-full sm:!w-[240px]" />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="primary" icon={<FilterOutlined />} onClick={handleApply} size="middle" className="!rounded-md !font-semibold">Apply</Button>
                <Button icon={<UndoOutlined />} onClick={handleReset} size="middle" className="!rounded-md !font-semibold">Reset</Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button icon={<FileExcelOutlined />} onClick={() => handleExport("excel", exportData, "Vehicle_Master")} className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white">Excel</Button>
              <Button icon={<FilePdfOutlined />} onClick={() => handleExport("csv", exportData, "Vehicle_Master")} className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white">CSV</Button>
              <Button icon={<PrinterOutlined />} onClick={() => handleExport("print", exportData, "Vehicle_Master")} className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white">Print</Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-100">
            <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} scroll={{ x: "max-content" }} size="small" />
          </div>

          <div className="mt-3 flex justify-end">
            <Pagination current={page} pageSize={pageSize} total={totalRecords} onChange={handlePageChange} showSizeChanger showTotal={(total) => `Total ${total} records`} pageSizeOptions={["5", "10", "20", "50", "100"]} responsive />
          </div>
        </div>
      </div>

      <VehicleModal visible={modalVisible} onClose={() => setModalVisible(false)} mode={modalMode} vehicleData={selectedVehicle} onSave={handleSave} />
      <VehicleViewModal visible={viewVisible} onClose={() => setViewVisible(false)} record={selectedVehicle} />
    </div>
  );
};

export default VehicleList;


