import React, { useState, useEffect, useCallback } from "react";
import {
  Table, Button, Input, Select, Modal, message, Pagination, Tooltip,
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  FilterOutlined, ExclamationCircleOutlined,
  FileExcelOutlined, FilePdfOutlined, PrinterOutlined, UndoOutlined,
} from "@ant-design/icons";
import { ScaleIcon } from "lucide-react";
import UomModal from "./UomModal";
import UomViewModal from "./UomViewModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, postRequest, patchRequest, deleteRequest } from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;
const API = "units";

const CATEGORY_OPTIONS = [
  "Weight", "Volume", "Length", "Count", "Area", "Temperature", "Time", "Other",
];

const UomList = () => {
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
  const [selectedUnit, setSelectedUnit]   = useState(null);
  const [viewVisible, setViewVisible]     = useState(false);

  const fetchUnits = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page); params.set("limit", pageSize); params.set("isPagination", "true");
      if (appliedStatus && appliedStatus !== "All") params.set("status", appliedStatus);
      if (appliedSearch) params.set("search", appliedSearch);
      const res = await getRequest(`${API}?${params.toString()}`);
      setData(res?.data?.data || []);
      setTotalRecords(res?.data?.pagination?.totalRecords || 0);
    } catch (err) {
      message.error(err?.response?.data?.message || "Failed to fetch units");
    } finally { setLoading(false); }
  }, [page, pageSize, appliedStatus, appliedSearch]);

  useEffect(() => { fetchUnits(); }, [fetchUnits]);

  const handleApply = () => { setAppliedStatus(statusFilter); setAppliedSearch(search); setPage(1); };
  const handleReset = () => { setStatusFilter("All"); setSearch(""); setAppliedStatus(""); setAppliedSearch(""); setPage(1); };
  const handleAdd  = () => { setModalMode("add"); setSelectedUnit(null); setModalVisible(true); };
  const handleView = (r) => { setSelectedUnit(r); setViewVisible(true); };
  const handleEdit = (r) => { setModalMode("edit"); setSelectedUnit(r); setModalVisible(true); };

  const handleSave = async (values, mode, id) => {
    try {
      if (mode === "add") {
        await postRequest({ url: API, cred: values });
        message.success("Unit added successfully!");
      } else {
        const { updatePayload, statusPayload } = values;
        await patchRequest({ url: `${API}/${id}`, cred: updatePayload });
        if (statusPayload)
          await patchRequest({ url: `${API}/${id}/status`, cred: { status: statusPayload } });
        message.success("Unit updated successfully!");
      }
      fetchUnits();
    } catch (err) {
      const errors = err?.response?.data?.errors;
      message.error((errors?.length ? errors.map(e => e.message).join(", ") : null) || err?.response?.data?.message || "Operation failed");
      throw err;
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Unit",
      icon: <ExclamationCircleOutlined />,
      content: `Delete "${record.unitName} (${record.unitSymbol})"?`,
      okText: "Yes, Delete", okType: "danger", cancelText: "Cancel",
      onOk: async () => {
        try {
          await deleteRequest(`${API}/${record.id}`);
          message.success("Unit deleted!"); fetchUnits();
        } catch (err) { message.error(err?.response?.data?.message || "Delete failed"); }
      },
    });
  };

  const handlePageChange = (newPage, newPageSize) => {
    if (newPageSize !== pageSize) { setPageSize(newPageSize); setPage(1); } else setPage(newPage);
  };

  const columns = [
    { title: "Sr.No.", key: "index", align: "center", width: 70, render: (_, __, i) => (page - 1) * pageSize + i + 1 },
    { title: "UNIT ID",       dataIndex: "unitId",       key: "unitId",   render: (t) => <span style={{ fontWeight: 600 }}>{t || "—"}</span> },
    { title: "UNIT NAME",     dataIndex: "unitName",     key: "unitName", render: (t) => <span style={{ fontWeight: 600 }}>{t || "—"}</span> },
    {
      title: "UNIT SYMBOL", dataIndex: "unitSymbol", key: "unitSymbol", align: "center",
      render: (t) => <span style={{ fontWeight: 700, fontSize: 15, color: "#2563eb" }}>{t || "—"}</span>,
    },
    {
      title: "CATEGORY", dataIndex: "unitCategory", key: "unitCategory",
      render: (t) => t ? <span style={{ color: "#059669" }}>{t}</span> : "—",
    },
    {
      title: "STATUS", dataIndex: "status", key: "status", align: "center",
      render: (val) => {
        const isActive = val === "ACTIVE";
        return <span className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{isActive ? "Active" : "Inactive"}</span>;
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
    "Unit ID":      item.unitId,
    "Unit Name":    item.unitName,
    "Unit Symbol":  item.unitSymbol,
    "Category":     item.unitCategory || "",
    "Description":  item.description || "",
    "Status":       item.status,
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">

        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xl text-[#c89a3d]">⚖</span>
            <span className="text-[17px] font-bold text-gray-900">Unit of Measurement</span>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} size="middle" className="!rounded-md !font-semibold">
            + Add Unit
          </Button>
        </div>

        <div className="p-4">
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">STATUS</span>
                <Select value={statusFilter} onChange={setStatusFilter} size="middle" className="w-full sm:!w-[150px]">
                  <Option value="All">All</Option>
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">SEARCH</span>
                <Input placeholder="Name / Symbol / Category..." value={search} onChange={(e) => setSearch(e.target.value)} onPressEnter={handleApply} size="middle" allowClear className="w-full sm:!w-[220px]" />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="primary" icon={<FilterOutlined />} onClick={handleApply} size="middle" className="!rounded-md !font-semibold">Apply</Button>
                <Button icon={<UndoOutlined />} onClick={handleReset} size="middle" className="!rounded-md !font-semibold">Reset</Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button icon={<FileExcelOutlined />} onClick={() => handleExport("excel", exportData, "Unit_Master")} className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white">Excel</Button>
              <Button icon={<FilePdfOutlined />} onClick={() => handleExport("csv", exportData, "Unit_Master")} className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white">CSV</Button>
              <Button icon={<PrinterOutlined />} onClick={() => handleExport("print", exportData, "Unit_Master")} className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white">Print</Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-100">
            <Table columns={columns} dataSource={data} rowKey="id" loading={loading} pagination={false} scroll={{ x: "max-content" }} size="small" />
          </div>

          <div className="mt-3 flex justify-end">
            <Pagination current={page} pageSize={pageSize} total={totalRecords} onChange={handlePageChange} showSizeChanger showTotal={(total) => `Total ${total} records`} pageSizeOptions={["5","10","20","50","100"]} responsive />
          </div>
        </div>
      </div>

      <UomModal visible={modalVisible} onClose={() => setModalVisible(false)} mode={modalMode} unitData={selectedUnit} onSave={handleSave} />
      <UomViewModal visible={viewVisible} onClose={() => setViewVisible(false)} record={selectedUnit} />
    </div>
  );
};

export default UomList;
