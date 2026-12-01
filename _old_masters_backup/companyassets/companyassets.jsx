/* eslint-disable prettier/prettier */
import React, { useState, useEffect } from "react";
import {
  Table,
  Tag,
  Button,
  Input,
  Select,
  Modal,
  Pagination,
  message,
  Tooltip,
} from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  FilePdfOutlined,
  PlusOutlined,
  FilterOutlined,
  UndoOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  SafetyCertificateOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import CompanyAssetsModal from "./CompanyAssetsModal";
import CompanyAssetsViewModal from "./CompanyAssetsViewModal";
import { handleExport } from "../../../Utils/exportUtils";
import { deleteRequest, getRequest } from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

const STATUS_COLOR = {
  Active: "green",
  Expired: "red",
  Renewed: "blue",
  Cancelled: "default",
};

const getDocumentUrls = (documentUrl) =>
  String(documentUrl || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB");
};

const isImageUrl = (url = "") =>
  /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(url.split("?")[0]);

const renderTextCell = (value, strong = false) => (
  <Tooltip title={value || "—"}>
    <span
      className={`${strong ? "font-semibold text-gray-900" : ""} block truncate`}
    >
      {value || "—"}
    </span>
  </Tooltip>
);

const renderDocumentCell = (documentUrl) => {
  const urls = getDocumentUrls(documentUrl);
  if (!urls.length) return <span style={{ color: "#d1d5db" }}>—</span>;

  const firstUrl = urls[0];
  const firstIsImage = isImageUrl(firstUrl);

  const tooltipContent = (
    <div className="flex max-w-[280px] flex-col gap-2">
      {urls.map((url, index) => {
        const isImage = isImageUrl(url);
        return (
          <a
            key={`${url}-${index}`}
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-white"
          >
            {isImage ? (
              <img
                src={url}
                alt={`Document ${index + 1}`}
                className="h-8 w-8 rounded object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded bg-white/15">
                <FilePdfOutlined />
              </span>
            )}
            <span className="max-w-[210px] truncate">Document {index + 1}</span>
          </a>
        );
      })}
    </div>
  );

  return (
    <Tooltip title={tooltipContent}>
      <div className="inline-flex items-center gap-1">
        <a href={firstUrl} target="_blank" rel="noreferrer">
          {firstIsImage ? (
            <img
              src={firstUrl}
              alt="Document"
              className="h-8 w-8 rounded border border-gray-200 object-cover"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-slate-50 text-[#1677ff]">
              <FilePdfOutlined />
            </span>
          )}
        </a>
        {urls.length > 1 && (
          <span className="rounded-full bg-slate-100 px-1.5 text-[11px] font-bold text-slate-600">
            +{urls.length - 1}
          </span>
        )}
      </div>
    </Tooltip>
  );
};

const CompanyAssetsList = () => {
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(undefined);

  const currentStatus = statusFilter || "All";

  const fetchData = async (
    pg = page,
    ps = pageSize,
    searchText = search,
    status = statusFilter,
  ) => {
    setLoading(true);

    try {
      const params = new URLSearchParams();
      params.append("PageNumber", pg);
      params.append("PageSize", ps);

      if (searchText) {
        params.append("SearchText", searchText);
      }

      if (status) {
        params.append("Status", status);
      }

      const response = await getRequest(`companyassets?${params.toString()}`);
      const json = response?.data;

      if (json?.success) {
        setData(json.data || []);
        setTotal(json.pagination?.totalRecords || 0);
      } else {
        message.error(json?.message || "Something went wrong");
      }
    } catch (error) {
      message.error(error?.response?.data?.message || "Failed to load assets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(page, pageSize);
  }, [page, pageSize]);

  const handleDelete = (record) => {
    confirm({
      title: "Delete Company Asset",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.documentName || record.assetCode}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`companyassets/${record.id}`);
          const json = response?.data;
          if (json.success) {
            message.success(json.message || "Asset deleted successfully.");
            fetchData();
          } else {
            message.error(json.message || "Delete failed.");
          }
        } catch {
          message.error("Delete failed.");
        }
      },
    });
  };

  const handleEdit = (record) => {
    setEditData(record);
    setOpen(true);
  };
  const handleView = (record) => {
    setViewData(record);
    setViewOpen(true);
  };
  const handleAdd = () => {
    setEditData(null);
    setOpen(true);
  };
  const handleApplyFilters = () => {
    setPage(1);
    fetchData(1, pageSize, search, statusFilter);
  };
  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter(undefined);
    setPage(1);
    fetchData(1, pageSize, "", undefined);
    message.success("Filters reset successfully!");
  };
  const handlePageChange = (p, ps) => {
    setPage(p);
    setPageSize(ps);
  };
  const handleModalSuccess = () => {
    setPage(1);
    fetchData(1, pageSize);
  };

const columns = [
  {
    title: "Sr No",
    align: "center",
    render: (_, __, i) => (page - 1) * pageSize + i + 1,
  },
  {
    title: "ASSET CODE",
    dataIndex: "assetCode",
    render: (v) => (
      <Tooltip title={v}>
        <span className="font-mono text-sm font-semibold text-blue-600">
          {v || "—"}
        </span>
      </Tooltip>
    ),
  },
  {
    title: "ASSET TYPE",
    dataIndex: "assetType",
    render: (v) => renderTextCell(v, true),
  },
  {
    title: "DOCUMENT NAME",
    dataIndex: "documentName",
    render: renderTextCell,
  },
  {
    title: "COMPANY NAME",
    dataIndex: "companyName",
    render: renderTextCell,
  },
  {
    title: "ISSUE DATE",
    dataIndex: "issueDate",
    render: formatDate,
  },
  {
    title: "EXPIRY DATE",
    dataIndex: "expiryDate",
    render: (v) => {
      if (!v) return "—";

      const days = Math.ceil(
        (new Date(v) - new Date()) / 86400000
      );

      const color =
        days < 0 ? "red" : days <= 30 ? "orange" : "default";

      return <Tag color={color}>{formatDate(v)}</Tag>;
    },
  },
  {
    title: "STATUS",
    dataIndex: "status",
    render: (v) => (
      <Tag color={STATUS_COLOR[v] || "default"}>
        {v}
      </Tag>
    ),
  },
  {
    title: "DOCUMENT",
    dataIndex: "documentUrl",
    align: "center",
    render: renderDocumentCell,
  },
  {
    title: "REMARKS",
    dataIndex: "remarks",
    render: renderTextCell,
  },
  {
    title: "ACTION",
    key: "actions",
    align: "center",

    render: (_, record) => (
      <div className="flex items-center justify-center gap-2">
        <Tooltip title="View Asset">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          />
        </Tooltip>

        <Tooltip title="Edit Asset">
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
        </Tooltip>

        <Tooltip title="Delete Asset">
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

  const exportData = data.map((item) => ({
    "Asset Code": item.assetCode,
    "Asset Type": item.assetType,
    "Document Name": item.documentName,
    "Company Name": item.companyName,
    "Issue Date": item.issueDate,
    "Expiry Date": item.expiryDate,
    Status: item.status,
    "Document Url": item.documentUrl,
    Remarks: item.remarks,
    "Created At": formatDate(item.createdAt),
    "Updated At": formatDate(item.updatedAt),
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <SafetyCertificateOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Company Assets Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Asset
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
                  value={currentStatus}
                  onChange={(v) => setStatusFilter(v === "All" ? undefined : v)}
                  size="middle"
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All</Option>
                  {["Active", "Expired", "Renewed", "Cancelled"].map((s) => (
                    <Option key={s} value={s}>
                      {s}
                    </Option>
                  ))}
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  SEARCH
                </span>
                <Input
                  placeholder="Code / document / company..."
                  prefix={<SearchOutlined />}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onPressEnter={handleApplyFilters}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[260px]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="primary"
                  icon={<FilterOutlined />}
                  onClick={handleApplyFilters}
                  size="middle"
                  className="!rounded-md !font-semibold"
                >
                  Apply
                </Button>
                <Button
                  icon={<UndoOutlined />}
                  onClick={handleResetFilters}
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
                onClick={() =>
                  handleExport("excel", exportData, "Company_Assets_List")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() =>
                  handleExport("csv", exportData, "Company_Assets_List")
                }
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport("print", exportData, "Company_Assets_List")
                }
                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white hover:!bg-gray-600"
              >
                Print
              </Button>
            </div>
          </div>

     <div className="!w-full  overflow-x-auto rounded-lg border border-gray-100">
  <Table
    rowKey="id"
    columns={columns}
    dataSource={data}
    loading={loading}

    pagination={false}
    size="small"
    locale={{ emptyText: "No company assets found" }}
  />
</div>

          <div className="mt-3 flex justify-end">
            <Pagination
              current={page}
              pageSize={pageSize}
              total={total}
              onChange={handlePageChange}
              showSizeChanger
              showTotal={(t) => `Total ${t} assets`}
              pageSizeOptions={["5", "10", "20", "50"]}
              responsive
            />
          </div>
        </div>
      </div>

      <CompanyAssetsModal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditData(null);
        }}
        editData={editData}
        onSuccess={handleModalSuccess}
      />

      <CompanyAssetsViewModal
        visible={viewOpen}
        onCancel={() => setViewOpen(false)}
        asset={viewData}
      />
    </div>
  );
};

export default CompanyAssetsList;
