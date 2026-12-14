import React, { useState, useEffect, useCallback } from "react";
import {
  Table, Button, Input, Select, Modal, message,
  Pagination, Tooltip,
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  FilterOutlined, BankOutlined, ExclamationCircleOutlined,
  FileExcelOutlined, FilePdfOutlined, PrinterOutlined, UndoOutlined,
} from "@ant-design/icons";
import CompanyModal from "./CompanyModal";
import CompanyViewModal from "./CompanyViewModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, postRequest, patchRequest, deleteRequest } from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

const API_BASE = "companies"; // â†’ http://localhost:5000/api/v1/companies

const CompanyList = () => {
  // â”€â”€ Data
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  // â”€â”€ Filters
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // â”€â”€ Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // â”€â”€ Modals
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // â”€â”€ Fetch from backend
  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("limit", pageSize);
      params.set("isPagination", "true");
      if (appliedStatus && appliedStatus !== "All") params.set("status", appliedStatus.toUpperCase());
      if (appliedSearch) params.set("search", appliedSearch);

      const res = await getRequest(`${API_BASE}?${params.toString()}`);

      const companies = res?.data?.data || [];
      const pagination = res?.data?.pagination || {};
      setData(companies);
      setTotalRecords(pagination.totalRecords || 0);
    } catch (err) {
      message.error(err?.response?.data?.message || "Failed to fetch companies");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, appliedStatus, appliedSearch]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  // â”€â”€ Apply filters
  const handleApply = () => {
    setAppliedStatus(statusFilter);
    setAppliedSearch(search);
    setPage(1);
  };

  // â”€â”€ Reset filters
  const handleReset = () => {
    setStatusFilter("All");
    setSearch("");
    setAppliedStatus("");
    setAppliedSearch("");
    setPage(1);
  };

  // â”€â”€ Add
  const handleAdd = () => {
    setModalMode("add");
    setSelectedCompany(null);
    setModalVisible(true);
  };

  // â”€â”€ View
  const handleView = (record) => {
    setSelectedCompany(record);
    setViewVisible(true);
  };

  // â”€â”€ Edit
  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedCompany(record);
    setModalVisible(true);
  };

  // â”€â”€ Create / Update (called from modal)
  const handleSave = async (values, mode, companyId) => {
    try {
      if (mode === "add") {
        await postRequest({ url: API_BASE, cred: values });
        message.success("Company added successfully!");
      } else {
        const { updatePayload, statusPayload } = values;

        await patchRequest({ url: `${API_BASE}/${companyId}`, cred: updatePayload });
        }
        if (statusPayload) {
          await patchRequest({ url: `${API_BASE}/${companyId}/status`, cred: { status: statusPayload } });
        }

        message.success("Company updated successfully!");
      }
      fetchCompanies();
    } catch (err) {
      const errors = err?.response?.data?.errors;
      const msg =
        (errors?.length ? errors.map((e) => e.message).join(", ") : null) ||
        err?.response?.data?.message ||
        "Operation failed";
      message.error(msg);
      throw err;
    }
  };

  // â”€â”€ Soft Delete
  const handleDelete = (record) => {
    confirm({
      title: "Delete Company",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.companyName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await deleteRequest(`${API_BASE}/${record.id}`);
          message.success("Company deleted successfully!");
          fetchCompanies();
        } catch (err) {
          message.error(err?.response?.data?.message || "Delete failed");
        }
      },
    });
  };

  // â”€â”€ Pagination
  const handlePageChange = (newPage, newPageSize) => {
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setPage(1);
    } else {
      setPage(newPage);
    }
  };

  // â”€â”€ Columns
  const columns = [
    {
      title: "Sr.No.",
      key: "index",
      align: "center",
      width: 70,
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "COMPANY NAME",
      dataIndex: "companyName",
      key: "companyName",
      render: (text) => (
        <Tooltip title={text}>
          <span style={{ fontWeight: 600 }}>{text || "â€”"}</span>
        </Tooltip>
      ),
    },
    {
      title: "COMPANY CODE",
      dataIndex: "companyCode",
      key: "companyCode",
      render: (text) => <span>{text || "â€”"}</span>,
    },
    {
      title: "CONTACT NUMBER",
      dataIndex: "contactNumber",
      key: "contactNumber",
      render: (text) => <span>{text || "â€”"}</span>,
    },
    {
      title: "STATE",
      dataIndex: "state",
      key: "state",
      render: (text) => <span>{text || "â€”"}</span>,
    },
    {
      title: "CITY",
      dataIndex: "city",
      key: "city",
      render: (text) => <span>{text || "â€”"}</span>,
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (value) => {
        const isActive = value === "ACTIVE";
        return (
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },
    {
      title: "ACTION",
      key: "actions",
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View">
            <Button size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              type="primary" size="small" icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Button
              danger size="small" icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  // â”€â”€ Export data (current page)
  const exportData = data.map((item) => ({
    "Company ID": item.companyId,
    "Company Name": item.companyName,
    "Company Code": item.companyCode,
    "Contact Number": item.contactNumber,
    "State": item.state,
    "City": item.city,
    "Status": item.status,
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">

        {/* Header */}
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <BankOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Company &amp; Facility Master
            </span>
          </div>
          <Button
            type="primary" icon={<PlusOutlined />} onClick={handleAdd}
            size="middle" className="!rounded-md !font-semibold"
          >
            Add Company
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
                  value={statusFilter}
                  onChange={setStatusFilter}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Company Name / Code / City..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onPressEnter={handleApply}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[230px]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="primary" icon={<FilterOutlined />} onClick={handleApply}
                  size="middle" className="!rounded-md !font-semibold"
                >
                  Apply
                </Button>
                <Button
                  icon={<UndoOutlined />} onClick={handleReset}
                  size="middle" className="!rounded-md !font-semibold"
                >
                  Reset
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                icon={<FileExcelOutlined />}
                onClick={() => handleExport("excel", exportData, "Company_Facility_Master")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Company_Facility_Master")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Company_Facility_Master")}
                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white"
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
              pageSizeOptions={["5", "10", "20", "50", "100"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <CompanyModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        companyData={selectedCompany}
        onSave={handleSave}
      />

      {/* View Modal */}
      <CompanyViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedCompany}
      />
    </div>
  );
};

export default CompanyList;

