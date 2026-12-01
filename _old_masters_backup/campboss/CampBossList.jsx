import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
  Tag,
  Tooltip,
  message,
} from "antd";
import {
  ApartmentOutlined,
  DeleteOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  FilterOutlined,
  PlusOutlined,
  PrinterOutlined,
  TeamOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import { deleteRequest, getRequest } from "../../../Helpers";
import { handleExport } from "../../../Utils/exportUtils";
import CampBossModal from "./CampBossModal";
import AssignCampsModal from "./AssignCampsModal";

const { Option } = Select;
const { confirm } = Modal;
const EMPTY_TEXT = "-";

const getRows = (response) => {
  const data = response?.data?.data ?? response?.data?.Data ?? response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  if (typeof data === "string") return data;
  if (data?.errors) {
    return Object.values(data.errors).flat().filter(Boolean).join(", ");
  }

  return data?.message || data?.Message || data?.title || fallback;
};

const CampBossList = () => {
  const [campBosses, setCampBosses] = useState([]);
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [status, setStatus] = useState("All");
  const [campId, setCampId] = useState("All");
  const [appliedFilters, setAppliedFilters] = useState({
    searchText: "",
    status: "All",
    campId: "All",
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedCampBoss, setSelectedCampBoss] = useState(null);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [assigningCampBoss, setAssigningCampBoss] = useState(null);

  const campMap = useMemo(
    () => new Map(camps.map((camp) => [Number(camp.id), camp.name])),
    [camps],
  );

  const fetchCamps = async () => {
    try {
      const response = await getRequest("Camps?PageNumber=1&PageSize=1000");
      setCamps(
        getRows(response).map((camp) => ({
          id: camp.id,
          name: camp.name || camp.campName || `Camp ${camp.id}`,
          code: camp.code || camp.campCode || "",
        })),
      );
    } catch (error) {
      message.error(getErrorMessage(error, "Failed to fetch camps"));
    }
  };

  const fetchCampBosses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        PageNumber: String(page),
        PageSize: String(pageSize),
      });

      if (appliedFilters.searchText) {
        params.append("SearchText", appliedFilters.searchText);
      }
      if (appliedFilters.status !== "All") {
        params.append("Status", appliedFilters.status);
      }
      if (appliedFilters.campId !== "All") {
        params.append("CampId", String(appliedFilters.campId));
      }

      const response = await getRequest(`Campbosses?${params.toString()}`);
      const rows = getRows(response).map((item) => ({
        ...item,
        key: item.id,
        campName:
          item.campName ||
          item.camp?.name ||
          campMap.get(Number(item.campId)) ||
          EMPTY_TEXT,
      }));

      if (response?.data?.success === false || response?.data?.Success === false) {
        message.error(response?.data?.message || "Failed to fetch Camp Bosses");
        return;
      }

      setCampBosses(rows);
      setTotalRecords(
        Number(
          response?.data?.pagination?.totalRecords ??
          response?.data?.pagination?.totalCount ??
          response?.data?.totalRecords ??
          response?.data?.totalCount ??
          rows.length,
        ),
      );
    } catch (error) {
      console.error("Error fetching Camp Bosses:", error);
      message.error(getErrorMessage(error, "Failed to fetch Camp Bosses"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCamps();
  }, []);

  useEffect(() => {
    fetchCampBosses();
  }, [page, pageSize, appliedFilters, campMap]);

  const handleAdd = () => {
    setModalMode("add");
    setSelectedCampBoss(null);
    setModalVisible(true);
  };

  const handleEdit = async (record) => {
    setModalMode("edit");
    setSelectedCampBoss(record);
    setModalVisible(true);

    try {
      const response = await getRequest(`Campbosses/${record.id}`);
      const data = response?.data?.data ?? response?.data?.Data;
      if (data && !Array.isArray(data)) {
        setSelectedCampBoss(data);
      }
    } catch (error) {
      message.error(
        getErrorMessage(error, "Failed to fetch Camp Boss details"),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Camp Boss?",
      icon: <ExclamationCircleOutlined />,
      content: `${record.name || "This Camp Boss"} will be permanently deleted.`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`Campbosses/${record.id}`);
          if (response?.data?.success || response?.data?.Success) {
            message.success(
              response?.data?.message || "Camp Boss deleted successfully",
            );
            if (campBosses.length === 1 && page > 1) {
              setPage(page - 1);
            } else {
              fetchCampBosses();
            }
          } else {
            message.error(
              response?.data?.message || "Failed to delete Camp Boss",
            );
          }
        } catch (error) {
          message.error(getErrorMessage(error, "Failed to delete Camp Boss"));
        }
      },
    });
  };

  const handleAssignCamps = (record) => {
    setAssigningCampBoss(record);
    setAssignModalVisible(true);
  };

  const handleApplyFilters = () => {
    setPage(1);
    setAppliedFilters({
      searchText: searchText.trim(),
      status,
      campId,
    });
  };

  const handleResetFilters = () => {
    setSearchText("");
    setStatus("All");
    setCampId("All");
    setPage(1);
    setAppliedFilters({ searchText: "", status: "All", campId: "All" });
  };

  const columns = [
    {
      title: "SR NO",
      key: "serialNo",
      width: 75,
      align: "center",
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "CAMP BOSS NAME",
      dataIndex: "name",
      key: "name",
      width: 210,
      render: (value) => (
        <Tooltip title={value}>
          <span className="font-semibold text-slate-900">{value || EMPTY_TEXT}</span>
        </Tooltip>
      ),
    },
    {
      title: "ASSIGNED CAMPS",
      dataIndex: "assignedCamps",
      key: "assignedCamps",
      width: 220,
      render: (assignedCamps) => {
        if (!Array.isArray(assignedCamps) || assignedCamps.length === 0) {
          return <span className="text-slate-400">No camps</span>;
        }

        const count = assignedCamps.length;
        const allCampNames = assignedCamps.map((c) => c.campName).join("\n");

        // ek camp ho toh sirf name
        if (count === 1) {
          return <span className="font-medium text-slate-800">{assignedCamps[0].campName}</span>;
        }

        // ek se zyada toh pehla camp name + count badge with tooltip
        return (
          <Tooltip title={allCampNames} placement="top">
            <div className="flex items-center gap-2 cursor-pointer">
              <span className="font-medium text-slate-800">{assignedCamps[0].campName}</span>
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-600">
                +{count - 1}
              </span>
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "CONTACT",
      dataIndex: "contact",
      key: "contact",
      width: 140,
      render: (value) => value || EMPTY_TEXT,
    },
    {
      title: "EMAIL",
      dataIndex: "email",
      key: "email",
      width: 210,
      ellipsis: true,
      render: (value) => <Tooltip title={value}>{value || EMPTY_TEXT}</Tooltip>,
    },

    // {
    //   title: "LOGIN ACCESS",
    //   dataIndex: "loginAccess",
    //   key: "loginAccess",
    //   width: 125,
    //   align: "center",
    //   render: (value) => {
    //     const enabled = String(value || "").toLowerCase() === "enabled";
    //     return <Tag color={enabled ? "blue" : "default"}>{enabled ? "Enabled" : "Disabled"}</Tag>;
    //   },
    // },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 105,
      align: "center",
      render: (value) => (
        <Tag color={String(value).toLowerCase() === "active" ? "green" : "red"} className="!rounded-full">
          {value || "Inactive"}
        </Tag>
      ),
    },
    {
      title: "ACTIONS",
      key: "actions",
      width: 150,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="Assign Camps">
            <Button
              size="small"
              icon={<ApartmentOutlined />}
              onClick={() => handleAssignCamps(record)}
            />
          </Tooltip>
          <Tooltip title="Edit Camp Boss">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Delete Camp Boss">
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

  const exportData = campBosses.map((item, index) => ({
    "Sr No": (page - 1) * pageSize + index + 1,
    "Camp Boss Name": item.name || "",
    Camp: item.campName || "",
    Contact: item.contact || "",
    Email: item.email || "",
    Username: item.username || "",
    "Login Access": item.loginAccess || "",
    "Emirates ID": item.emiratesId || "",
    "Passport No": item.passportNo || "",
    Nationality: item.nationality || "",
    Status: item.status || "",
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <TeamOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Camp Boss Master
            </span>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            className="!rounded-md !font-semibold"
          >
            Add Camp Boss
          </Button>
        </div>

        <div className="p-4">
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 xl:flex-row xl:items-end xl:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  Camp
                </span>
                <Select
                  value={campId}
                  onChange={setCampId}
                  showSearch
                  optionFilterProp="children"
                  className="w-full sm:!w-[210px]"
                >
                  <Option value="All">All Camps</Option>
                  {camps.map((camp) => (
                    <Option key={camp.id} value={String(camp.id)}>
                      {camp.name}
                    </Option>
                  ))}
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  Status
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  className="w-full sm:!w-[145px]"
                >
                  <Option value="All">All</Option>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  Search
                </span>
                <Input
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  onPressEnter={handleApplyFilters}
                  placeholder="Name / contact / username..."
                  allowClear
                  className="w-full sm:!w-[250px]"
                />
              </label>

              <div className="flex gap-2">
                <Button
                  type="primary"
                  icon={<FilterOutlined />}
                  onClick={handleApplyFilters}
                  className="!rounded-md !font-semibold"
                >
                  Apply
                </Button>
                <Button
                  icon={<UndoOutlined />}
                  onClick={handleResetFilters}
                  className="!rounded-md !font-semibold"
                >
                  Reset
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                icon={<FileExcelOutlined />}
                onClick={() => handleExport("excel", exportData, "Camp_Boss_List")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() => handleExport("csv", exportData, "Camp_Boss_List")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Camp_Boss_List")}
                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white hover:!bg-gray-600"
              >
                Print
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-100">
            <Table
              columns={columns}
              dataSource={campBosses}
              rowKey="id"
              loading={loading}
              pagination={false}
              size="small"
              scroll={{ x: 1300 }}
            />
          </div>

          <div className="mt-3 flex justify-end">
            <Pagination
              current={page}
              pageSize={pageSize}
              total={totalRecords}
              showSizeChanger
              showTotal={(total) => `Total ${total} Camp Bosses`}
              pageSizeOptions={["5", "10", "20", "50"]}
              onChange={(nextPage, nextPageSize) => {
                setPage(nextPageSize !== pageSize ? 1 : nextPage);
                setPageSize(nextPageSize);
              }}
            />
          </div>
        </div>
      </div>

      <CampBossModal
        visible={modalVisible}
        mode={modalMode}
        campBoss={selectedCampBoss}
        onClose={() => {
          setModalVisible(false);
          setSelectedCampBoss(null);
        }}
        onSuccess={fetchCampBosses}
      />

      <AssignCampsModal
        visible={assignModalVisible}
        campBoss={assigningCampBoss}
        camps={camps}
        onClose={() => {
          setAssignModalVisible(false);
          setAssigningCampBoss(null);
        }}
        onSuccess={fetchCampBosses}
      />
    </div>
  );
};

export default CampBossList;
