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
  FilterOutlined,
  BankOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import FloorModal from "./FloorModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, deleteRequest } from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

const FloorList = () => {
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
  const [selectedFloor, setSelectedFloor] = useState(null);

  // ========== FETCH FLOORS ==========
  const fetchFloors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== "All") params.append("Status", status);
      if (search.trim()) params.append("SearchText", search.trim());
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString ? `Floors?${queryString}` : "Floors";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiData = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedData = apiData.map((item) => ({
          key: item.id,
          id: item.id,
          name: item.name || "—",
          floorNumber: item.number || 0,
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
        message.error(response?.data?.message || "Failed to fetch floors");
      }
    } catch (error) {
      console.error("Error fetching floors:", error);
      message.error(error?.response?.data?.message || "Failed to fetch floors");
    } finally {
      setLoading(false);
    }
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchFloors();
  }, [status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedFloor(null);
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedFloor(record);
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Floor",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.name}"? This action will affect room allocations.`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`Floors/${record.id}`);
          if (response?.data?.success) {
            message.success("Floor deleted successfully!");
            fetchFloors();
          } else {
            message.error(response?.data?.message || "Failed to delete floor");
          }
        } catch (error) {
          console.error("Error deleting floor:", error);
          message.error(
            error?.response?.data?.message || "Failed to delete floor",
          );
        }
      },
    });
  };

  const handleRefresh = () => {
    fetchFloors();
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
      title: "FLOOR NAME",
      dataIndex: "name",
      key: "name",
      width: 220,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span
            className="font-semibold text-gray-900 cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            {text}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "FLOOR NUMBER",
      dataIndex: "floorNumber",
      key: "floorNumber",
      width: 180,
      align: "center",
      responsive: ["md", "lg", "xl"],
      render: (num) => (
        <Tooltip title={`Floor Number: ${num}`}>
          <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {num}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 120,
      align: "center",
      render: (floorStatus) => (
        <Tooltip title={floorStatus}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${floorStatus === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
              }`}
          >
            {floorStatus}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "ACTION",
      key: "actions",
      width: 120,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="Edit Floor">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Floor">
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
  const exportData = data.map((item) => ({
    "Floor Name": item.name,
    "Floor Number": item.floorNumber,
    Status: item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <BankOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Floor Master
            </span>
            {/* <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {totalRecords} Floors
            </span> */}
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Floor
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
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Floor name..."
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
                    fetchFloors();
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
                onClick={() => handleExport("excel", exportData, "Floor_List")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Floor_List")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Floor_List")}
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
              scroll={{ x: 600 }}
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
              showTotal={(total) => `Total ${total} floors`}
              pageSizeOptions={["5", "10", "20", "50", "100", "500", "1000"]}

              responsive
            />
          </div>
        </div>
      </div>

      {/* ========== MODAL ========== */}
      <FloorModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        floorData={selectedFloor}
        onSuccess={handleRefresh}
      />
    </div>
  );
};

export default FloorList;
