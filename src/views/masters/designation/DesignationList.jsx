import React, { useState, useEffect, useCallback } from "react";
import {
  Table, Button, Input, Select, Modal, message, Pagination, Tooltip,
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  FilterOutlined, IdcardOutlined, ExclamationCircleOutlined,
  FileExcelOutlined, FilePdfOutlined, PrinterOutlined, UndoOutlined,
} from "@ant-design/icons";
import DesignationModal from "./DesignationModal";
import DesignationViewModal from "./DesignationViewModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, postRequest, patchRequest, deleteRequest } from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

const API = "designations"; // → /api/v1/designations

const DesignationList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  // Filters
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedDesignation, setSelectedDesignation] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ── Fetch designations
  const fetchDesignations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("limit", pageSize);
      params.set("isPagination", "true");
      if (appliedStatus && appliedStatus !== "All") params.set("status", appliedStatus);
      if (appliedSearch) params.set("search", appliedSearch);

      const res = await getRequest(`${API}?${params.toString()}`);
      setData(res?.data?.data || []);
      setTotalRecords(res?.data?.pagination?.totalRecords || 0);
    } catch (err) {
      message.error(err?.response?.data?.message || "Failed to fetch designations");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, appliedStatus, appliedSearch]);

  useEffect(() => { fetchDesignations(); }, [fetchDesignations]);

  // ── Filters
  const handleApply = () => {
    setAppliedStatus(statusFilter);
    setAppliedSearch(search);
    setPage(1);
  };

  const handleReset = () => {
    setStatusFilter("All");
    setSearch("");
    setAppliedStatus("");
    setAppliedSearch("");
    setPage(1);
  };

  // ── CRUD
  const handleAdd = () => { setModalMode("add"); setSelectedDesignation(null); setModalVisible(true); };
  const handleView = (r) => { setSelectedDesignation(r); setViewVisible(true); };
  const handleEdit = (r) => { setModalMode("edit"); setSelectedDesignation(r); setModalVisible(true); };

  const handleSave = async (values, mode, id) => {
    try {
      if (mode === "add") {
        await postRequest({ url: API, cred: values });
        message.success("Designation added successfully!");
      } else {
        const { updatePayload, statusPayload } = values;

        // name/code/department update
        if (Object.keys(updatePayload).length > 0) {
          await patchRequest({ url: `${API}/${id}`, cred: updatePayload });
        }
        // status alag endpoint
        if (statusPayload) {
          await patchRequest({ url: `${API}/${id}/status`, cred: { status: statusPayload } });
        }

        message.success("Designation updated successfully!");
      }
      fetchDesignations();
    } catch (err) {
      const errors = err?.response?.data?.errors;
      const msg =
        (errors?.length ? errors.map((e) => e.message).join(", ") : null) ||
        err?.response?.data?.message || "Operation failed";
      message.error(msg);
      throw err;
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Designation",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.designationName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await deleteRequest(`${API}/${record.id}`);
          message.success("Designation deleted successfully!");
          fetchDesignations();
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

  // ── Columns
  const columns = [
    {
      title: "Sr.No.", key: "index", align: "center", width: 70,
      render: (_, __, i) => (page - 1) * pageSize + i + 1,
    },
    {
      title: "DESIGNATION NAME", dataIndex: "designationName", key: "designationName",
      render: (text) => <span style={{ fontWeight: 600 }}>{text || "—"}</span>,
    },
    {
      title: "DESIGNATION CODE", dataIndex: "designationCode", key: "designationCode",
      render: (text) => <span>{text || "—"}</span>,
    },
    {
      // Backend se department object populate hokar aata hai
      title: "DEPARTMENT", key: "department",
      render: (_, record) => (
        <span>{record.department?.departmentName || "—"}</span>
      ),
    },
    {
      title: "STATUS", dataIndex: "status", key: "status", align: "center",
      render: (val) => {
        const isActive = val === "ACTIVE";
        return (
          <span className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
            {isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },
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
    "Designation ID":   item.designationId,
    "Designation Name": item.designationName,
    "Designation Code": item.designationCode,
    "Department":       item.department?.departmentName || "",
    "Status":           item.status,
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">

        {/* Header */}
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <IdcardOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">Designation Master</span>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} size="middle" className="!rounded-md !font-semibold">
            Add Designation
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">STATUS</span>
                <Select value={statusFilter} onChange={setStatusFilter} size="middle" className="w-full sm:!w-[170px]">
                  <Option value="All">All</Option>
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">SEARCH</span>
                <Input
                  placeholder="Designation Name / Code..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onPressEnter={handleApply}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[230px]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <Button type="primary" icon={<FilterOutlined />} onClick={handleApply} size="middle" className="!rounded-md !font-semibold">Apply</Button>
                <Button icon={<UndoOutlined />} onClick={handleReset} size="middle" className="!rounded-md !font-semibold">Reset</Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button icon={<FileExcelOutlined />} onClick={() => handleExport("excel", exportData, "Designation_Master")} className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white">Excel</Button>
              <Button icon={<FilePdfOutlined />} onClick={() => handleExport("csv", exportData, "Designation_Master")} className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white">CSV</Button>
              <Button icon={<PrinterOutlined />} onClick={() => handleExport("print", exportData, "Designation_Master")} className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white">Print</Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-lg border border-gray-100">
            <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} scroll={{ x: "max-content" }} size="small" />
          </div>

          {/* Pagination */}
          <div className="mt-3 flex justify-end">
            <Pagination
              current={page} pageSize={pageSize} total={totalRecords}
              onChange={handlePageChange} showSizeChanger
              showTotal={(total) => `Total ${total} records`}
              pageSizeOptions={["5", "10", "20", "50", "100"]} responsive
            />
          </div>
        </div>
      </div>

      <DesignationModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        designationData={selectedDesignation}
        onSave={handleSave}
      />

      <DesignationViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedDesignation}
      />
    </div>
  );
};

export default DesignationList;
