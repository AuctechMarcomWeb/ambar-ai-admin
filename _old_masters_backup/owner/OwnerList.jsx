import React, { useState, useEffect, useContext } from "react";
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
  FilterOutlined,
  UndoOutlined,
  EditOutlined,
  DeleteOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UserOutlined,
  EyeOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import OwnerModal from "./OwnerModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, deleteRequest } from "../../../Helpers";
import { AppContext } from "../../../Context/AppContext";

const { Option } = Select;
const { confirm } = Modal;

const OwnerList = () => {
  // ========== STATE ==========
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
  const [selectedOwner, setSelectedOwner] = useState(null);
  const { user } = useContext(AppContext);

  const isOwnerLogin =
    String(user?.role || "")
      .trim()
      .toLowerCase() === "owner";
  const ownerId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;

  // ========== FETCH OWNERS ==========
  const fetchOwners = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (isOwnerLogin && ownerId) {
        params.append("Id", ownerId);
      }
      if (status !== "All") params.append("Status", status);
      if (search.trim()) params.append("SearchText", search.trim());
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString ? `Owners?${queryString}` : "Owners";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiData = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedData = apiData.map((item) => ({
          key: item.id,
          id: item.id,
          code: item.code || "—",
          name: item.name || "—",
          contact: item.contact || "—",
          email: item.email || "—",
          status: item.status || "Inactive",
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }));

        setData(transformedData);

        const total =
          response.data?.pagination?.totalRecords ||
          response.data?.totalRecords ||
          response.data?.totalCount ||
          response.data?.total ||
          transformedData.length;
        setTotalRecords(total);
      } else {
        message.error(response?.data?.message || "Failed to fetch owners");
      }
    } catch (error) {
      console.error("Error fetching owners:", error);
      message.error(error?.response?.data?.message || "Failed to fetch owners");
    } finally {
      setLoading(false);
    }
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchOwners();
  }, [status, search, page, pageSize, isOwnerLogin, ownerId]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    if (isOwnerLogin) {
      message.warning("Owner login cannot add owners");
      return;
    }

    setModalMode("add");
    setSelectedOwner(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setModalMode("view");
    setSelectedOwner(record);
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    if (isOwnerLogin) {
      message.warning("Owner login cannot edit owners");
      return;
    }

    setModalMode("edit");
    setSelectedOwner(record);
    setModalVisible(true);
  };
  const handleDelete = (record) => {
    if (isOwnerLogin) {
      message.warning("Owner login cannot delete owners");
      return;
    }

    confirm({
      title: "Are you sure you want to delete this owner?",
      icon: <ExclamationCircleOutlined />,
      content: `Owner: ${record.name} (${record.code})`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "No, Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`Owners/${record.id}`);

          const isSuccess = response?.data?.success || response?.data?.Success;
          const responseMessage =
            response?.data?.message || response?.data?.Message;

          if (isSuccess) {
            message.success(responseMessage || "Owner deleted successfully");
            fetchOwners();
          } else {
            message.error(responseMessage || "Failed to delete owner");
          }
        } catch (error) {
          console.error("Error deleting owner:", error);

          message.error(
            error?.response?.data?.Message ||
              error?.response?.data?.message ||
              "Failed to delete owner",
          );
        }
      },
    });
  };
  const handleRefresh = () => {
    fetchOwners();
  };

  const handleApplyFilters = () => {
    setPage(1);
    fetchOwners();
  };

  const handleResetFilters = () => {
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
      title: "Sr No",
      key: "index",
      width: 60,
      align: "center",
      render: (_, __, index) => (
        <Tooltip title={`Row ${index + 1}`}>
          <span>{(page - 1) * pageSize + index + 1}</span>
        </Tooltip>
      ),
    },

    {
      title: "OWNER",
      dataIndex: "code",
      key: "code",
      width: 200,
      render: (text) => (
        <Tooltip title={text}>
          <span
            className="font-semibold text-blue-600 cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            {text}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "OWNER",
      dataIndex: "name",
      key: "name",
      width: 220,
      render: (text) => (
        <Tooltip title={text}>
          <span
            className="block cursor-pointer font-semibold text-gray-900 truncate"
            style={{ maxWidth: 180 }}
          >
            {text}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "CONTACT NO.",
      dataIndex: "contact",
      key: "contact",
      width: 140,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "-"}</span>
        </Tooltip>
      ),
    },

    {
      title: "EMAIL",
      dataIndex: "email",
      key: "email",
      width: 220,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "-"}</span>
        </Tooltip>
      ),
    },

    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 110,
      align: "center",
      render: (ownerStatus) => (
        <Tooltip title={ownerStatus}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              ownerStatus === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {ownerStatus}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "ACTIONS",
      key: "actions",
      width: 140,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          {/* <Tooltip title="View Owner Details">
            <Button
              type="default"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip> */}

          {!isOwnerLogin && (
            <>
              <Tooltip title="Edit Owner/Landlord">
                <Button
                  type="primary"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                />
              </Tooltip>

              <Tooltip title="Delete Owner/Landlord">
                <Button
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record)}
                />
              </Tooltip>
            </>
          )}
        </div>
      ),
    },
  ];
  // ========== EXPORT DATA ==========
  const exportData = data.map((item) => ({
    "Owner/Landlord Code": item.code,
    "Owner/Landlord Name": item.name,
    "Contact No": item.contact,
    Email: item.email,
    Status: item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100 ">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <UserOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Owner / Landlord Master
            </span>
            {/* <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {totalRecords} Owners
            </span> */}
          </div>

          {!isOwnerLogin && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              size="middle"
              className="!rounded-md !font-semibold"
            >
              Add Owner/Landlord
            </Button>
          )}
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  Status
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  Search
                </span>
                <Input
                  placeholder="Name / Code..."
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
                onClick={() => handleExport("excel", exportData, "Owner_List")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Owner_List")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Owner_List")}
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
              scroll={{ x: 1000 }}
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
              showTotal={(total) => `Total ${total} owners`}
              pageSizeOptions={["5", "10", "20", "50","100","500","1000"]}
            />
          </div>
        </div>
      </div>

      {/* Modal - API calls inside modal */}
      <OwnerModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        ownerData={selectedOwner}
        onSuccess={handleRefresh}
      />
    </div>
  );
};

export default OwnerList;
