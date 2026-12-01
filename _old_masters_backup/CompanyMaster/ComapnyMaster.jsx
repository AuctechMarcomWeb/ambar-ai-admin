import React, { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
  Tooltip,
  message,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  FilterOutlined,
  IdcardOutlined,
  PlusOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import {
  deleteRequest,
  getRequest,
  postRequest,
  putRequest,
} from "../../../Helpers";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

const renderStatus = (status) => (
  <span
    className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
      status === "Active"
        ? "bg-green-100 text-green-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {status || "Inactive"}
  </span>
);

const ComapnyMaster = () => {
  const [form] = Form.useForm();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("pageNumber", String(page));
      params.append("pageSize", String(pageSize));
      if (search.trim()) params.append("search", search.trim());
      if (status !== "All") params.append("status", status);

      const response = await getRequest(`Companies?${params.toString()}`);
      const responseData = response?.data;

      if (responseData?.success) {
        const list = Array.isArray(responseData.data) ? responseData.data : [];
        setCompanies(
          list.map((item) => ({
            id: item.id,
            companyName: item.companyName || item.name || "—",
            status: item.status || "Active",
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
          })),
        );
        setTotalRecords(
          responseData?.pagination?.totalRecords ||
            responseData?.totalRecords ||
            responseData?.totalCount ||
            responseData?.total ||
            list.length,
        );
      } else {
        message.error(responseData?.message || "Failed to fetch companies");
      }
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Failed to fetch companies",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [page, pageSize, search, status]);

  const openAdd = () => {
    setEditingData(null);
    form.resetFields();
    form.setFieldsValue({ status: "Active" });
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditingData(record);
    form.setFieldsValue({
      companyName: record.companyName,
      status: record.status || "Active",
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const payload = {
        companyName: values.companyName,
        status: values.status || "Active",
      };

      const response = editingData
        ? await putRequest({
            url: `Companies/${editingData.id}`,
            cred: payload,
          })
        : await postRequest({
            url: "Companies",
            cred: payload,
          });

      if (response?.data?.success) {
        message.success(
          editingData
            ? "Company updated successfully!"
            : "Company added successfully!",
        );
        setModalOpen(false);
        form.resetFields();
        fetchCompanies();
      } else {
        message.error(response?.data?.message || "Operation failed");
      }
    } catch (error) {
      if (!error?.errorFields) {
        message.error(error?.response?.data?.message || "Operation failed");
      }
    } finally {
      setSaving(false);
    }
  };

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
          const response = await deleteRequest(`Companies/${record.id}`);
          if (response?.data?.success) {
            message.success("Company deleted successfully!");
            fetchCompanies();
          } else {
            message.error(
              response?.data?.message || "Failed to delete company",
            );
          }
        } catch (error) {
          message.error(
            error?.response?.data?.message || "Failed to delete company",
          );
        }
      },
    });
  };

  const resetFilters = () => {
    setStatus("All");
    setSearch("");
    setPage(1);
  };

  const handlePageChange = (newPage, newPageSize) => {
    setPage(newPage);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setPage(1);
    }
  };

  const columns = [
    {
      title: "Sr No",
      key: "index",
      width: 70,
      align: "center",
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "COMPANY NAME",
      dataIndex: "companyName",
      key: "companyName",
      width: 100,
      render: (companyName) => (
        <Tooltip title={companyName}>
          <span
            className="block truncate cursor-pointer font-semibold text-gray-900"
            style={{ maxWidth: 220 }}
          >
            {companyName || "—"}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 130,
      align: "center",
      render: renderStatus,
    },
    {
      title: "ACTION",
      key: "action",
      width: 120,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="Edit Company">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => openEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Delete Company">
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

  const exportData = companies.map((item, index) => ({
    "Sr No": (page - 1) * pageSize + index + 1,
    "Company Name": item.companyName,
    Status: item.status,
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <IdcardOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Company Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openAdd}
            className="!rounded-md !font-semibold"
          >
            Add Company
          </Button>
        </div>

        <div className="p-4">
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  STATUS
                </span>
                <Select
                  value={status}
                  onChange={(value) => {
                    setStatus(value);
                    setPage(1);
                  }}
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  SEARCH
                </span>
                <Input
                  placeholder="Search company..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  className="w-full sm:!w-[260px]"
                  allowClear
                />
              </label>

              <Button
                type="primary"
                icon={<FilterOutlined />}
                onClick={fetchCompanies}
                className="!rounded-md !font-semibold"
              >
                Apply
              </Button>
              <Button
                icon={<UndoOutlined />}
                onClick={resetFilters}
                className="!rounded-md !font-semibold"
              >
                Reset
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                icon={<FileExcelOutlined />}
                onClick={() =>
                  handleExport("excel", exportData, "Company_List")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() => handleExport("csv", exportData, "Company_List")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport("print", exportData, "Company_List")
                }
                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white hover:!bg-gray-600"
              >
                Print
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-100">
            <Table
              rowKey="id"
              columns={columns}
              dataSource={companies}
              loading={loading}
              pagination={false}
              size="small"
              scroll={{ x: "max-content" }}
              locale={{ emptyText: "No companies found" }}
            />
          </div>

          <div className="mt-3 flex justify-end">
            <Pagination
              current={page}
              pageSize={pageSize}
              total={totalRecords}
              onChange={handlePageChange}
              showSizeChanger
              showTotal={(total) => `Total ${total} companies`}
              pageSizeOptions={["5", "10", "20", "50"]}
              responsive
            />
          </div>
        </div>
      </div>

      <Modal
        title={editingData ? "Edit Company" : "Add Company"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        confirmLoading={saving}
        okText={editingData ? "Update" : "Save"}
        cancelText="Cancel"
        width={520}
        centered
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-2">
          <Form.Item
            label="Company Name"
            name="companyName"
            rules={[
              { required: true, message: "Please enter company name" },
              { max: 100, message: "Name cannot exceed 100 characters" },
            ]}
          >
            <Input placeholder="Enter company name" />
          </Form.Item>

          <Form.Item
            label="Status"
            name="status"
            className="!-mt-4"
            rules={[{ required: true, message: "Please select status" }]}
          >
            <Select placeholder="Select Status">
              <Option value="Active">Active</Option>
              <Option value="Inactive">Inactive</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ComapnyMaster;
