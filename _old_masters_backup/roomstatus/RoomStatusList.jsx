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
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  UndoOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import RoomStatusModal from "./RoomStatusModal";
import { handleExport } from "../../../Utils/exportUtils";
import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
} from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

const RoomStatusList = () => {
  // ---------- State ----------
  const [roomStatuses, setRoomStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // ---------- Fetch Room Statuses ----------
  const fetchRoomStatuses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus !== "All") params.append("Status", filterStatus);
      if (search.trim()) params.append("SearchText", search.trim());
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString ? `RoomStatuses?${queryString}` : "RoomStatuses";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiData = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedData = apiData.map((item, index) => ({
          key: item.id || index + 1,
          id: item.id,
          statusId: item.statusId || `RST${String(item.id).padStart(3, "0")}`,
          name: item.name || "—",
          status: item.status || "Active",
          description: item.description || `${item.name} status`,
        }));

        setRoomStatuses(transformedData);

        const total =
          response.data?.pagination?.totalRecords ||
          response.data?.totalRecords ||
          response.data?.totalCount ||
          response.data?.total ||
          transformedData.length;
        setTotalRecords(total);
      } else {
        message.error(
          response?.data?.message || "Failed to fetch room statuses",
        );
      }
    } catch (error) {
      console.error("Error fetching room statuses:", error);
      message.error(
        error?.response?.data?.message || "Failed to fetch room statuses",
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------- Effects ----------
  useEffect(() => {
    fetchRoomStatuses();
  }, [filterStatus, search, page, pageSize]);

  // ---------- Handlers ----------
  const handleAdd = () => {
    setModalMode("add");
    setSelectedStatus(null);
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedStatus(record);
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Room Status",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete status "${record.name}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`RoomStatuses/${record.id}`);
          if (response?.data?.success) {
            message.success(
              `Room status "${record.name}" deleted successfully!`,
            );
            fetchRoomStatuses();
          } else {
            message.error(
              response?.data?.message || "Failed to delete room status",
            );
          }
        } catch (error) {
          console.error("Error deleting room status:", error);
          message.error(
            error?.response?.data?.message || "Failed to delete room status",
          );
        }
      },
    });
  };

  const handleSave = async (values) => {
    try {
      let response;
      const payload = {
        name: values.name,
        status: values.status || "Active",
      };

      if (modalMode === "add") {
        response = await postRequest({
          url: "RoomStatuses",
          cred: payload,
        });
      } else if (modalMode === "edit" && selectedStatus?.id) {
        response = await putRequest({
          url: `RoomStatuses/${selectedStatus.id}`,
          cred: payload,
        });
      }

      if (response?.data?.success) {
        message.success(
          modalMode === "add"
            ? "Room status added successfully!"
            : "Room status updated successfully!",
        );
        setModalVisible(false);
        fetchRoomStatuses();
      } else {
        message.error(response?.data?.message || "Operation failed");
      }
    } catch (error) {
      console.error("Error saving room status:", error);
      message.error(error?.response?.data?.message || "Operation failed");
    }
  };

  const resetFilters = () => {
    setFilterStatus("All");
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

  // ---------- Table Columns ----------
  const columns = [
    {
      title: "Sr.No",
      key: "index",
      width: 70,
      align: "center",
      responsive: ["md", "lg", "xl"],
      render: (_, __, index) => (
        <Tooltip title={`Row ${index + 1}`}>
          <span>{(page - 1) * pageSize + index + 1}</span>
        </Tooltip>
      ),
    },



    {
      title: "STATUS NAME",
      dataIndex: "name",
      key: "name",
      width: 220,
      ellipsis: true,
      render: (name) => (
        <Tooltip title={name}>
          <span
            className="font-semibold text-gray-900 cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            {name}
          </span>
        </Tooltip>
      ),
    },

    // {
    //   title: "STATUS",
    //   dataIndex: "status",
    //   key: "status",
    //   width: 110,
    //   align: "center",
    //   render: (status) => (
    //     <Tooltip title={status || "Active"}>
    //       <span
    //         className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
    //           status === "Active"
    //             ? "bg-green-100 text-green-700"
    //             : "bg-red-100 text-red-700"
    //         }`}
    //       >
    //         {status || "Active"}
    //       </span>
    //     </Tooltip>
    //   ),
    // },

    {
      title: "ACTION",
      key: "actions",
      width: 120,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="Edit Status">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Status">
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

  // ---------- Export Data ----------
  const exportData = roomStatuses.map((item, index) => ({
    "Sr No": (page - 1) * pageSize + index + 1,
    ID: item.statusId,
    "Status Name": item.name,
    // Description: item.description,
    // Status: item.status,
  }));

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <HomeOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Room Status Master
            </span>
            {/* <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {totalRecords} Statuses
            </span> */}
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Status
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              {/* <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  STATUS
                </span>
                <Select
                  value={filterStatus}
                  onChange={setFilterStatus}
                  size="middle"
                  className="w-full sm:!w-[150px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label> */}

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Search statuses..."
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
                    fetchRoomStatuses();
                  }}
                  size="middle"
                  className="!rounded-md !font-semibold"
                >
                  Apply
                </Button>
                <Button
                  icon={<UndoOutlined />}
                  onClick={resetFilters}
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
                  handleExport("excel", exportData, "Room_Status_List")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() =>
                  handleExport("csv", exportData, "Room_Status_List")
                }
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport("print", exportData, "Room_Status_List")
                }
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
              dataSource={roomStatuses}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: 800 }}
              size="small"
              locale={{ emptyText: "No room statuses found" }}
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
              showTotal={(total) => `Total ${total} statuses`}
              pageSizeOptions={["5", "10", "20", "50","100","500","1000"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* ---------- Modal ---------- */}
      <RoomStatusModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        statusData={selectedStatus}
        onSave={handleSave}
        loading={loading}
      />
    </div>
  );
};

export default RoomStatusList;
