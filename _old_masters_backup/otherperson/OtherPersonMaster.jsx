import React, { useState, useEffect, useContext } from "react";
import { Table, Button, Input, Select, Modal, message, Pagination } from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FilterOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  ExclamationCircleOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import { Users } from "lucide-react";
import OtherPersonModal from "./OtherPersonModal";
import OtherPersonViewModal from "./OtherPersonViewModal";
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

// ---------- Constants ----------
const STATUSES = ["Active", "Inactive"];

const OtherPersonMaster = () => {
  // ---------- State ----------
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterDesig, setFilterDesig] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [designations, setDesignations] = useState([]);

  // Modal states
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingPerson, setViewingPerson] = useState(null);
  const { user } = useContext(AppContext);

  const normalizedRole = String(user?.role || "").trim().toLowerCase();
  const isOtherAccountsLogin =
    normalizedRole === "other accounts" || normalizedRole === "other person";
  const otherAccountsId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;

  // ---------- Fetch Other Persons ----------
  const fetchOtherPersons = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (isOtherAccountsLogin && otherAccountsId) {
        params.append("Id", otherAccountsId);
      }
      if (filterDesig !== "All") params.append("Designation", filterDesig);
      if (filterStatus !== "All") params.append("Status", filterStatus);
      if (searchText.trim()) params.append("SearchText", searchText.trim());
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString ? `OtherPersons?${queryString}` : "OtherPersons";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiData = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedData = apiData.map((item) => ({
          id: item.id,
          code: item.code || `OP-${String(item.id).padStart(3, "0")}`,
          name: item.name || "—",
          designation: item.designation || "—",
          mobile: item.mobile || "—",
          email: item.email || "—",
          address: item.address || "—",
          city: item.city || "—",
          state: item.state || "—",
          pincode: item.pincode || "—",
          remarks: item.remarks || "—",
          status: item.status || "Active",
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }));

        setPersons(transformedData);

        const uniqueDesignations = [
          ...new Set(apiData.map((item) => item.designation).filter(Boolean)),
        ];
        setDesignations(uniqueDesignations);

        const total =
          response.data?.pagination?.totalRecords ||
          response.data?.totalRecords ||
          response.data?.totalCount ||
          response.data?.total ||
          transformedData.length;
        setTotalRecords(total);
      } else {
        message.error(
          response?.data?.message || "Failed to fetch other persons",
        );
      }
    } catch (error) {
      console.error("Error fetching other persons:", error);
      message.error(
        error?.response?.data?.message || "Failed to fetch other persons",
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------- Effects ----------
  useEffect(() => {
    fetchOtherPersons();
  }, [
    filterDesig,
    filterStatus,
    searchText,
    page,
    pageSize,
    isOtherAccountsLogin,
    otherAccountsId,
  ]);

  // ---------- CRUD Handlers ----------
  const handleAdd = () => {
    if (isOtherAccountsLogin) {
      message.warning("Other Person login cannot add persons");
      return;
    }

    setEditingPerson(null);
    setAddModalVisible(true);
  };

  const handleEdit = (person) => {
    if (isOtherAccountsLogin) {
      message.warning("Other Person login cannot edit persons");
      return;
    }

    setEditingPerson(person);
    setAddModalVisible(true);
  };

  const handleView = (person) => {
    setViewingPerson(person);
    setViewModalVisible(true);
  };

  const handleDelete = (record) => {
    if (isOtherAccountsLogin) {
      message.warning("Other Person login cannot delete persons");
      return;
    }

    confirm({
      title: "Delete Person",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.name}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`OtherPersons/${record.id}`);
          if (response?.data?.success) {
            message.success(`Person "${record.name}" deleted successfully!`);
            fetchOtherPersons();
          } else {
            message.error(response?.data?.message || "Failed to delete person");
          }
        } catch (error) {
          console.error("Error deleting person:", error);
          message.error(
            error?.response?.data?.message || "Failed to delete person",
          );
        }
      },
    });
  };

  const handleSave = async (values) => {
    if (isOtherAccountsLogin) {
      message.warning("Other Person login cannot save person changes");
      return;
    }

    try {
      const payload = {
        designation: values.designation || "",
        name: values.name,
        mobile: values.mobile,
        email: values.email || "",
        address: values.address || "",
        city: values.city || "",
        state: values.state || "",
        pincode: values.pincode || "",
        remarks: values.remarks || "",
        status: values.status || "Active",
      };

      let response;
      if (editingPerson) {
        response = await putRequest({
          url: `OtherPersons/${editingPerson.id}`,
          cred: payload,
        });
      } else {
        response = await postRequest({
          url: "OtherPersons",
          cred: payload,
        });
      }

      if (response?.data?.success) {
        message.success(
          editingPerson
            ? "Person updated successfully!"
            : "Person added successfully!",
        );
        setAddModalVisible(false);
        fetchOtherPersons();
      } else {
        message.error(response?.data?.message || "Operation failed");
      }
    } catch (error) {
      console.error("Error saving person:", error);
      message.error(error?.response?.data?.message || "Operation failed");
    }
  };

  const resetFilters = () => {
    setFilterDesig("All");
    setFilterStatus("All");
    setSearchText("");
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
      title: "Sr No",
      key: "index",
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
      width: 70,
      align: "center",
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "CODE",
      dataIndex: "code",
      key: "code",
      width: 130,
      render: (code) => (
        <span className="font-mono text-sm font-semibold text-blue-600">
          {code}
        </span>
      ),
    },
    {
      title: "NAME",
      dataIndex: "name",
      key: "name",
      width: 210,
      render: (name, record) => (
        <div>
          <div className="font-semibold text-gray-900">{name}</div>
          <div className="text-xs font-medium text-slate-400">
            {record.designation || "—"}
          </div>
        </div>
      ),
    },
    {
      title: "MOBILE",
      dataIndex: "mobile",
      key: "mobile",
      width: 130,
      render: (mobile) => (
        <span className="font-mono text-sm text-gray-700">{mobile || "—"}</span>
      ),
    },
    {
      title: "EMAIL",
      dataIndex: "email",
      key: "email",
      width: 190,
      responsive: ["lg", "xl"],
      render: (email) => (
        <span className="text-sm text-gray-600">{email || "—"}</span>
      ),
    },
    {
      title: "CITY",
      dataIndex: "city",
      key: "city",
      width: 120,
      responsive: ["md", "lg", "xl"],
      render: (city) => (
        <span className="text-sm text-gray-600">{city || "—"}</span>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 110,
      align: "center",
      render: (status) => (
        <span
          className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
            status === "Active"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {status}
        </span>
      ),
    },
    {
      title: "ACTION",
      key: "actions",
      width: 140,
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
            title="View Person"
          />
          {!isOtherAccountsLogin && (
            <>
              <Button
                type="primary"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
                title="Edit Person"
              />
              <Button
                danger
                size="small"
                icon={<DeleteOutlined />}
                onClick={() => handleDelete(record)}
                title="Delete Person"
              />
            </>
          )}
        </div>
      ),
    },
  ];

  // ---------- Export Data ----------
  const exportData = persons.map((item, index) => ({
    "Sr No": (page - 1) * pageSize + index + 1,
    Code: item.code,
    Name: item.name,
    Designation: item.designation,
    Mobile: item.mobile,
    Email: item.email,
    City: item.city,
    State: item.state,
    Status: item.status,
  }));

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Users className="h-5 w-5 text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Other Person Master
            </span>
          </div>

          {!isOtherAccountsLogin && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              size="middle"
              className="!rounded-md !font-semibold"
            >
              Add Person
            </Button>
          )}
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              {/* <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                  DESIGNATION
                </span>
                <Select
                  value={filterDesig}
                  onChange={setFilterDesig}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All Designations</Option>
                  {designations.map((desig) => (
                    <Option key={desig} value={desig}>
                      {desig}
                    </Option>
                  ))}
                </Select>
              </label> */}
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Search persons..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[230px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  STATUS
                </span>
                <Select
                  value={filterStatus}
                  onChange={setFilterStatus}
                  size="middle"
                  className="w-full sm:!w-[140px]"
                >
                  <Option value="All">All</Option>
                  {STATUSES.map((status) => (
                    <Option key={status} value={status}>
                      {status}
                    </Option>
                  ))}
                </Select>
              </label>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="primary"
                  icon={<FilterOutlined />}
                  onClick={() => {
                    setPage(1);
                    fetchOtherPersons();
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
                  handleExport("excel", exportData, "Other_Person_List")
                }
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() =>
                  handleExport("csv", exportData, "Other_Person_List")
                }
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() =>
                  handleExport("print", exportData, "Other_Person_List")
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
              dataSource={persons}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: 1000 }}
              size="small"
              locale={{ emptyText: "No persons found" }}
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
              showTotal={(total) => `Total ${total} persons`}
              pageSizeOptions={["5", "10", "20", "50","100","500","1000"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* ---------- Modals ---------- */}
      <OtherPersonModal
        visible={addModalVisible}
        onCancel={() => setAddModalVisible(false)}
        onSave={handleSave}
        editingPerson={editingPerson}
        statuses={STATUSES}
        loading={loading}
      />

      <OtherPersonViewModal
        visible={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        person={viewingPerson}
        canEdit={!isOtherAccountsLogin}
        onEdit={() => {
          if (isOtherAccountsLogin) {
            message.warning("Other Person login cannot edit persons");
            return;
          }

          setViewModalVisible(false);
          if (viewingPerson) {
            setEditingPerson(viewingPerson);
            setAddModalVisible(true);
          }
        }}
      />
    </div>
  );
};

export default OtherPersonMaster;
