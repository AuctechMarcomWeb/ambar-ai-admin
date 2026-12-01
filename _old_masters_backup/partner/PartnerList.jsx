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
  EditOutlined,
  DeleteOutlined,
  FilterOutlined,
  UndoOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  TeamOutlined,
} from "@ant-design/icons";

import PartnerModal from "./PartnerModal";
import { handleExport } from "../../../Utils/exportUtils";
import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
} from "../../../Helpers";
import { AppContext } from "../../../Context/AppContext";

const { Option } = Select;
const { confirm } = Modal;

const PartnerList = () => {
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
  const [selectedPartner, setSelectedPartner] = useState(null);
  const { user } = useContext(AppContext);

  const isPartnerLogin =
    String(user?.role || "")
      .trim()
      .toLowerCase() === "partner";
  const partnerId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;
  // ========== FETCH PARTNERS ==========
  const fetchPartners = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (isPartnerLogin && partnerId) {
        params.append("Id", partnerId);
      }
      if (status !== "All") params.append("Status", status);
      if (search.trim()) params.append("SearchText", search.trim());
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString ? `Partners?${queryString}` : "Partners";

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
          mobile: item.mobile || "—",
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
        message.error(response?.data?.message || "Failed to fetch partners");
      }
    } catch (error) {
      console.error("Error fetching partners:", error);
      message.error(
        error?.response?.data?.message || "Failed to fetch partners",
      );
    } finally {
      setLoading(false);
    }
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchPartners();
  }, [status, search, page, pageSize, isPartnerLogin, partnerId]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    if (isPartnerLogin) {
      message.warning("Partner login cannot add partners");
      return;
    }

    setModalMode("add");
    setSelectedPartner(null);
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    if (isPartnerLogin) {
      message.warning("Partner login cannot edit partners");
      return;
    }

    setModalMode("edit");
    setSelectedPartner(record);
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    if (isPartnerLogin) {
      message.warning("Partner login cannot delete partners");
      return;
    }

    confirm({
      title: "Delete Partner",
      content: `Are you sure you want to delete ${record.name}?`,
      okText: "Delete",
      okType: "danger",
      onOk: async () => {
        try {
          const response = await deleteRequest(`Partners/${record.id}`);

          if (response?.data?.success) {
            message.success(
              response?.data?.message || "Partner deleted successfully",
            );
            fetchPartners();
          } else {
            message.error(
              response?.data?.message || "Failed to delete partner",
            );
          }
        } catch (error) {
          console.error("Error deleting partner:", error);

          message.error(
            error?.response?.data?.message || "Failed to delete partner",
          );
        }
      },
    });
  };

  const handleSavePartner = async (values) => {
    if (isPartnerLogin) {
      message.warning("Partner login cannot save partner changes");
      return;
    }

    try {
      if (modalMode === "add") {
        // POST - Create new partner
        const response = await postRequest({
          url: "Partners",
          cred: {
            name: values.name,
            contact: values.contact,
            mobile: values.mobile,
            email: values.email,
            status: values.status || "Active",
          },
        });

        if (response?.data?.success) {
          message.success(
            response?.data?.message || "Partner added successfully",
          );
          setModalVisible(false);
          fetchPartners();
        } else {
          message.error(response?.data?.message || "Failed to add partner");
        }
      } else {
        // PUT - Update existing partner
        const response = await putRequest({
          url: `Partners/${selectedPartner?.id}`,
          cred: {
            name: values.name,
            contact: values.contact,
            mobile: values.mobile,
            email: values.email,
            status: values.status || "Active",
          },
        });

        if (response?.data?.success) {
          message.success(
            response?.data?.message || "Partner updated successfully",
          );
          setModalVisible(false);
          fetchPartners();
        } else {
          message.error(response?.data?.message || "Failed to update partner");
        }
      }
    } catch (error) {
      console.error("Error saving partner:", error);
      message.error(error?.response?.data?.message || "Failed to save partner");
    }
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
      title: "PARTNER CODE",
      dataIndex: "code",
      key: "code",
      width: 150,
      render: (text) => (
        <Tooltip title={text}>
          <span className="font-semibold text-blue-600 cursor-pointer">
            {text}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "PARTNER NAME",
      dataIndex: "name",
      key: "name",
      width: 180,
      render: (text) => (
        <Tooltip title={text}>
          <span className="font-semibold text-gray-900 cursor-pointer">
            {text}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "CONTACT PERSON",
      dataIndex: "contact",
      key: "contact",
      width: 180,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "-"}</span>
        </Tooltip>
      ),
    },

    {
      title: "MOBILE",
      dataIndex: "mobile",
      key: "mobile",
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
      align: "center",
      width: 110,
      render: (partnerStatus) => (
        <Tooltip title={partnerStatus}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${partnerStatus === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
              }`}
          >
            {partnerStatus}
          </span>
        </Tooltip>
      ),
    },

    !isPartnerLogin && {
      title: "ACTIONS",
      key: "actions",
      width: 130,
      align: "center",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="Edit Partner">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Partner">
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
  ].filter(Boolean);
  // ========== EXPORT DATA ==========
  const exportData = data.map((item) => ({
    "Partner Code": item.code,
    "Partner Name": item.name,
    "Contact Person": item.contact,
    Mobile: item.mobile,
    Email: item.email,
    Status: item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100 ">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <TeamOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Partner Master
            </span>
          </div>

          {!isPartnerLogin && (
            <Button
              type="primary"
              size="middle"
              icon={<PlusOutlined />}
              className="!rounded-md !font-semibold"
              onClick={handleAdd}
            >
              Add Partner
            </Button>
          )}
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
                  onClick={() => {
                    setPage(1);
                    fetchPartners();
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
                onClick={() =>
                  handleExport("excel", exportData, "Partner_List")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Partner_List")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport("print", exportData, "Partner_List")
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
              showTotal={(total) => `Total ${total} partners`}
              pageSizeOptions={["5", "10", "20", "50", "100", "500", "1000"]}
            />
          </div>
        </div>
      </div>

      {/* Modal */}
      <PartnerModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        partnerData={selectedPartner}
        onSave={handleSavePartner}
        loading={loading}
      />
    </div>
  );
};

export default PartnerList;
