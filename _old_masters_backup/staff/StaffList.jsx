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
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  PrinterOutlined,
  IdcardOutlined,
  TeamOutlined,
  UserAddOutlined,
  LockOutlined,
  FilterOutlined,
  UndoOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { Users } from "lucide-react";
import StaffModal from "./StaffModal";
import StaffImportModal from "./StaffImportModal";
import StaffViewModal from "./StaffViewModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, deleteRequest } from "../../../Helpers";
import { AppContext } from "../../../Context/AppContext";

const { Option } = Select;
const { confirm } = Modal;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB");
};

const getDocumentUrls = (value) =>
  String(value || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);

const isImageUrl = (url = "") =>
  /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(url.split("?")[0]);

const renderTextCell = (text) => (
  <Tooltip title={text || "—"}>
    <span className="truncate block">{text || "—"}</span>
  </Tooltip>
);

const renderDateCell = (text) => renderTextCell(formatDate(text));

const renderDocumentCell = (value, label) => {
  const urls = getDocumentUrls(value);
  if (!urls.length) return <span className="text-slate-300">—</span>;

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
                alt={`${label} ${index + 1}`}
                className="h-8 w-8 rounded object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded bg-white/15">
                <FileTextOutlined />
              </span>
            )}
            <span className="max-w-[210px] truncate">
              {label} {index + 1}
            </span>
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
              alt={label}
              className="h-8 w-8 rounded border border-gray-200 object-cover"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-slate-50 text-[#1677ff]">
              <FileTextOutlined />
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

const StaffList = () => {
  // ---------- State ----------
  const [staffData, setStaffData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [companyFilter, setCompanyFilter] = useState(undefined);
  const [companies, setCompanies] = useState([]);
  const [companyLoading, setCompanyLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewingStaff, setViewingStaff] = useState(null);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const { user } = useContext(AppContext);

  const isStaffLogin =
    String(user?.role || "")
      .trim()
      .toLowerCase() === "staff";
  const staffId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;
  const currentCompany = companyFilter || "All";

  const fetchCompanies = async () => {
    try {
      setCompanyLoading(true);
      const response = await getRequest("Companies?pageNumber=1&pageSize=1000");
      const list = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      setCompanies(
        list
          .map((item) => ({
            id: item.id,
            companyName: item.companyName || item.name,
          }))
          .filter((item) => item.id && item.companyName),
      );
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Failed to fetch companies",
      );
    } finally {
      setCompanyLoading(false);
    }
  };

  // ---------- Fetch Staff ----------
  const fetchStaff = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (isStaffLogin && staffId) {
        params.append("Id", staffId);
      }
      if (filterStatus !== "All") params.append("Status", filterStatus);
      if (companyFilter) params.append("CompanyId", companyFilter);
      if (search.trim()) params.append("SearchText", search.trim());
      params.append("PageNumber", String(page));
      params.append("PageSize", String(pageSize));

      const queryString = params.toString();
      const url = queryString ? `Staff?${queryString}` : "Staff";

      const response = await getRequest(url);

      if (response?.data?.success) {
        const apiData = Array.isArray(response.data.data)
          ? response.data.data
          : [];

        const transformedData = apiData.map((item) => ({
          id: item.id,
          staffId: item.staffId || `STF-${String(item.id).padStart(6, "0")}`,
          name: item.name || "—",
          role: item.role || "—",
          companyId: item.companyId || item.companyID || item.company?.id,
          companyName: item.companyName || item.company?.companyName || "—",
          designation: item.designation || "—",
          contact: item.contact || "—",
          email: item.email || "—",
          address: item.address || "—",
          username: item.username || "—",
          loginAccess: item.loginAccess || "enabled",
          status: item.status || "Active",
          remarks: item.remarks || "—",
          jobTitle: item.jobTitle || "—",
          emiratesId: item.emiratesId || "—",
          passportNo: item.passportNo || "—",
          LabourCardNo: item.LabourCardNo || item.labourCardNo || "—",
          DateOfBirth: item.DateOfBirth || item.dateOfBirth,
          FitnessExpireDM: item.FitnessExpireDM || item.fitnessExpireDM,
          IloeNo: item.IloeNo || item.iloeNo || "—",
          InsuranceNo: item.InsuranceNo || item.insuranceNo || "—",
          nationality: item.nationality || "—",
          moveInDate: item.moveInDate || "—",
          visaExpiry: item.visaExpiry || "—",
          emiratesIdIssueDate: item.emiratesIdIssueDate,
          emiratesIdExpiryDate: item.emiratesIdExpiryDate,
          passportIssueDate: item.passportIssueDate,
          passportExpiryDate: item.passportExpiryDate,
          labourCardIssueDate: item.labourCardIssueDate,
          labourCardExpiryDate: item.labourCardExpiryDate,
          iloeIssueDate: item.iloeIssueDate,
          iloeExpiryDate: item.iloeExpiryDate,
          insuranceIssueDate: item.insuranceIssueDate,
          insuranceExpiryDate: item.insuranceExpiryDate,
          emiratesIdDocument: item.emiratesIdDocument || "",
          passportDocument: item.passportDocument || "",
          labourCardDocument: item.labourCardDocument || "",
          iloeDocument: item.iloeDocument || "",
          insuranceDocument: item.insuranceDocument || "",
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }));
        setStaffData(transformedData);

        const total =
          response.data?.pagination?.totalRecords ||
          response.data?.totalRecords ||
          response.data?.totalCount ||
          response.data?.total ||
          transformedData.length;
        setTotalRecords(total);
      } else {
        message.error(response?.data?.message || "Failed to fetch staff");
      }
    } catch (error) {
      console.error("Error fetching staff:", error);
      message.error(error?.response?.data?.message || "Failed to fetch staff");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Effects ----------
  useEffect(() => {
    fetchStaff();
  }, [
    filterStatus,
    companyFilter,
    search,
    page,
    pageSize,
    isStaffLogin,
    staffId,
  ]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  // ---------- Handlers ----------
  const handleAdd = () => {
    // if (isStaffLogin) {
    //   message.warning("Staff login cannot add staff");
    //   return;
    // }

    setModalMode("add");
    setSelectedStaff(null);
    setModalVisible(true);
  };

  const handleImport = () => {
    // if (isStaffLogin) {
    //   message.warning("Staff login cannot import staff");
    //   return;
    // }

    setImportModalVisible(true);
  };

  const handleView = (record) => {
    setViewingStaff(record);
    setViewModalVisible(true);
  };

  const handleEdit = (record) => {
    // if (isStaffLogin) {
    //   message.warning("Staff login cannot edit staff");
    //   return;
    // }

    setModalMode("edit");
    setSelectedStaff(record);
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    if (isStaffLogin) {
      message.warning("Staff login cannot delete staff");
      return;
    }

    confirm({
      title: "Delete Staff",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete staff member "${record.name}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteRequest(`Staff/${record.id}`);
          if (response?.data?.success) {
            message.success(`Staff "${record.name}" deleted successfully!`);
            fetchStaff();
          } else {
            message.error(response?.data?.message || "Failed to delete staff");
          }
        } catch (error) {
          console.error("Error deleting staff:", error);
          message.error(
            error?.response?.data?.message || "Failed to delete staff",
          );
        }
      },
    });
  };

  const resetFilters = () => {
    setFilterStatus("All");
    setCompanyFilter(undefined);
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

  // ---------- Stats ----------
  const totalStaff = totalRecords || staffData.length;
  const activeStaff = staffData.filter(
    (item) => item.status === "Active",
  ).length;
  const inactiveStaff = staffData.filter(
    (item) => item.status === "Inactive",
  ).length;
  const loginEnabled = staffData.filter(
    (item) => item.loginAccess === "enabled",
  ).length;

  const stats = [
    {
      title: "TOTAL STAFF",
      value: totalStaff,
      icon: <TeamOutlined />,
      textColor: "text-[#C74634]",
      iconBg: "bg-[#FEF2F0]",
      topBorder: "before:bg-[#C74634]",
    },
    {
      title: "ACTIVE STAFF",
      value: activeStaff,
      icon: <UserAddOutlined />,
      textColor: "text-[#2E8B57]",
      iconBg: "bg-[#EAF7EF]",
      topBorder: "before:bg-[#2E8B57]",
    },
    {
      title: "INACTIVE STAFF",
      value: inactiveStaff,
      icon: <IdcardOutlined />,
      textColor: "text-[#C59A32]",
      iconBg: "bg-[#FCF3E7]",
      topBorder: "before:bg-[#C59A32]",
    },
    {
      title: "LOGIN ENABLED",
      value: loginEnabled,
      icon: <LockOutlined />,
      textColor: "text-[#2B6D8F]",
      iconBg: "bg-[#EAF5FD]",
      topBorder: "before:bg-[#2B6D8F]",
    },
  ];
  // ---------- Table Columns ----------
  // ---------- Table Columns ----------
  const columns = [
    {
      title: "Sr No",
      key: "index",

      align: "center",
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "STAFF ID",
      dataIndex: "staffId",
      key: "staffId",
      render: (id) => (
        <Tooltip title={id}>
          <span className="font-mono text-sm font-semibold text-blue-600 truncate block">
            {id}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "NAME",
      dataIndex: "name",
      key: "name",
      render: (text) => (
        <Tooltip title={text}>
          <span className="font-semibold truncate block">{text || "—"}</span>
        </Tooltip>
      ),
    },
    {
      title: "ROLE",
      dataIndex: "role",
      key: "role",
      render: renderTextCell,
    },
    {
      title: "COMPANY",
      dataIndex: "companyName",
      key: "companyName",
      render: (text) => (
        <Tooltip title={text}>
          <span className="block max-w-[180px] overflow-hidden text-ellipsis whitespace-nowrap">
            {text || "—"}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "DESIGNATION",
      dataIndex: "designation",
      key: "designation",
      render: renderTextCell,
    },
    {
      title: "CONTACT",
      dataIndex: "contact",
      key: "contact",
      render: renderTextCell,
    },
    {
      title: "EMAIL",
      dataIndex: "email",
      key: "email",
      render: renderTextCell,
    },
    {
      title: "ADDRESS",
      dataIndex: "address",
      key: "address",
      render: renderTextCell,
    },
    // {
    //   title: "USERNAME",
    //   dataIndex: "username",
    //   key: "username",
    //   render: renderTextCell,
    // },
    // {
    //   title: "LOGIN ACCESS",
    //   dataIndex: "loginAccess",
    //   key: "loginAccess",
    //   width: 130,
    //   render: renderTextCell,
    // },
    {
      title: "EMIRATES ID",
      dataIndex: "emiratesId",
      key: "emiratesId",
      render: renderTextCell,
    },
    {
      title: "EID ISSUE",
      dataIndex: "emiratesIdIssueDate",
      key: "emiratesIdIssueDate",
      render: renderDateCell,
    },
    {
      title: "EID EXPIRY",
      dataIndex: "emiratesIdExpiryDate",
      key: "emiratesIdExpiryDate",
      render: renderDateCell,
    },
    {
      title: "EID DOC",
      dataIndex: "emiratesIdDocument",
      key: "emiratesIdDocument",
      align: "center",
      render: (value) => renderDocumentCell(value, "Emirates ID"),
    },
    {
      title: "PASSPORT",
      dataIndex: "passportNo",
      key: "passportNo",
      render: renderTextCell,
    },
    {
      title: "DATE OF BIRTH",
      dataIndex: "DateOfBirth",
      key: "DateOfBirth",
      render: renderDateCell,
    },
    {
      title: "PASSPORT ISSUE",
      dataIndex: "passportIssueDate",
      key: "passportIssueDate",
      render: renderDateCell,
    },
    {
      title: "PASSPORT EXPIRY",
      dataIndex: "passportExpiryDate",
      key: "passportExpiryDate",
      render: renderDateCell,
    },
    {
      title: "PASSPORT DOC",
      dataIndex: "passportDocument",
      key: "passportDocument",
      align: "center",
      render: (value) => renderDocumentCell(value, "Passport"),
    },
    {
      title: "NATIONALITY",
      dataIndex: "nationality",
      key: "nationality",
      render: renderTextCell,
    },
    {
      title: "MOVE IN DATE",
      dataIndex: "moveInDate",
      key: "moveInDate",
      render: renderDateCell,
    },
    // {
    //   title: "VISA EXPIRY",
    //   dataIndex: "visaExpiry",
    //   key: "visaExpiry",
    //   width: 130,
    //   render: renderDateCell,
    // },
    {
      title: "FITNESS EXPIRE DM",
      dataIndex: "FitnessExpireDM",
      key: "FitnessExpireDM",
      render: renderDateCell,
    },
    {
      title: "LABOUR CARD NO",
      dataIndex: "LabourCardNo",
      key: "LabourCardNo",
      render: renderTextCell,
    },
    {
      title: "LABOUR ISSUE",
      dataIndex: "labourCardIssueDate",
      key: "labourCardIssueDate",
      render: renderDateCell,
    },
    {
      title: "LABOUR EXPIRY",
      dataIndex: "labourCardExpiryDate",
      key: "labourCardExpiryDate",
      render: renderDateCell,
    },
    {
      title: "LABOUR DOC",
      dataIndex: "labourCardDocument",
      key: "labourCardDocument",
      align: "center",
      render: (value) => renderDocumentCell(value, "Labour Card"),
    },
    {
      title: "ILOE ISSUE",
      dataIndex: "iloeIssueDate",
      key: "iloeIssueDate",
      render: renderDateCell,
    },
    {
      title: "ILOE NO",
      dataIndex: "IloeNo",
      key: "IloeNo",
      render: renderTextCell,
    },
    {
      title: "ILOE EXPIRY",
      dataIndex: "iloeExpiryDate",
      key: "iloeExpiryDate",
      render: renderDateCell,
    },
    {
      title: "ILOE DOC",
      dataIndex: "iloeDocument",
      key: "iloeDocument",
      align: "center",
      render: (value) => renderDocumentCell(value, "ILOE"),
    },
    {
      title: "INSURANCE ISSUE",
      dataIndex: "insuranceIssueDate",
      key: "insuranceIssueDate",
      render: renderDateCell,
    },
    {
      title: "INSURANCE NO",
      dataIndex: "InsuranceNo",
      key: "InsuranceNo",
      render: renderTextCell,
    },
    {
      title: "INSURANCE EXPIRY",
      dataIndex: "insuranceExpiryDate",
      key: "insuranceExpiryDate",
      render: renderDateCell,
    },
    {
      title: "INSURANCE DOC",
      dataIndex: "insuranceDocument",
      key: "insuranceDocument",
      align: "center",
      render: (value) => renderDocumentCell(value, "Insurance"),
    },
    {
      title: "REMARKS",
      dataIndex: "remarks",
      key: "remarks",
      render: renderTextCell,
    },
    // {
    //   title: "CREATED AT",
    //   dataIndex: "createdAt",
    //   key: "createdAt",
    //   width: 130,
    //   render: renderDateCell,
    // },
    // {
    //   title: "UPDATED AT",
    //   dataIndex: "updatedAt",
    //   key: "updatedAt",
    //   width: 130,
    //   render: renderDateCell,
    // },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (status) => (
        <Tooltip title={status}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${status === "Active"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
              }`}
          >
            {status || "—"}
          </span>
        </Tooltip>
      ),
    },
    {
      title: "ACTION",
      key: "action",

      align: "center",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="View Staff">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          {/* {!isStaffLogin && ( */}
            <>
              <Tooltip title="Edit Staff">
                <Button
                  type="primary"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                />
              </Tooltip>

              <Tooltip title="Delete Staff">
                <Button
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record)}
                />
              </Tooltip>
            </>
          {/* )} */}
        </div>
      ),
    },
  ];
  // ---------- Export Data ----------
  const exportData = staffData.map((item, index) => ({
    "Sr No": (page - 1) * pageSize + index + 1,
    "Staff ID": item.staffId,
    "Full Name": item.name,
    Role: item.role,
    Company: item.companyName,
    Designation: item.designation,
    Contact: item.contact,
    Email: item.email,
    Address: item.address,
    // Username: item.username,
    "Login Access": item.loginAccess,
    "Emirates ID": item.emiratesId,
    "EID Issue Date": formatDate(item.emiratesIdIssueDate),
    "EID Expiry Date": formatDate(item.emiratesIdExpiryDate),
    Passport: item.passportNo,
    DateOfBirth: formatDate(item.DateOfBirth),
    "Passport Issue Date": formatDate(item.passportIssueDate),
    "Passport Expiry Date": formatDate(item.passportExpiryDate),
    Nationality: item.nationality,
    "Move In Date": formatDate(item.moveInDate),
    "Visa Expiry": formatDate(item.visaExpiry),
    FitnessExpireDM: formatDate(item.FitnessExpireDM),
    LabourCardNo: item.LabourCardNo,
    "Labour Card Issue Date": formatDate(item.labourCardIssueDate),
    "Labour Card Expiry Date": formatDate(item.labourCardExpiryDate),
    IloeNo: item.IloeNo,
    "ILOE Issue Date": formatDate(item.iloeIssueDate),
    "ILOE Expiry Date": formatDate(item.iloeExpiryDate),
    InsuranceNo: item.InsuranceNo,
    "Insurance Issue Date": formatDate(item.insuranceIssueDate),
    "Insurance Expiry Date": formatDate(item.insuranceExpiryDate),
    "Emirates ID Documents": item.emiratesIdDocument,
    "Passport Documents": item.passportDocument,
    "Labour Card Documents": item.labourCardDocument,
    "ILOE Documents": item.iloeDocument,
    "Insurance Documents": item.insuranceDocument,
    Remarks: item.remarks,
    Status: item.status,
    "Created At": formatDate(item.createdAt),
    "Updated At": formatDate(item.updatedAt),
  }));

  // ---------- Render ----------
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Stats */}
      {/* Stats */}
      {/* <div className="mb-3 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.title}
            className={`relative overflow-hidden rounded-2xl border border-gray-100 bg-white p-3
      shadow-[0_10px_28px_rgba(15,23,42,0.08)]
      before:absolute before:left-0 before:top-0 before:h-[6px] before:w-full ${item.topBorder}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2
                  className={`text-[26px] font-extrabold leading-none ${item.textColor}`}
                >
                  {item.value}
                </h2>

                <p className="mt-2 text-sm font-medium uppercase tracking-[0.03em] text-slate-400">
                  {item.title}
                </p>
              </div>

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-3xl ${item.iconBg}`}
              >
                {React.cloneElement(item.icon, {
                  className: `text-[26px] ${item.textColor}`,
                })}
              </div>
            </div>
          </div>
        ))}
      </div> */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Users className="h-5 w-5 text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Staff Master
            </span>
          </div>

          {/* {!isStaffLogin && (
            <div className="flex flex-wrap gap-2">
      
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
                size="middle"
                className="!rounded-md !font-semibold"
              >
                Add Staff
              </Button>
            </div>
          )} */}
          <div className="flex flex-wrap gap-2">
  <Button
    type="primary"
    icon={<PlusOutlined />}
    onClick={handleAdd}
    size="middle"
    className="!rounded-md !font-semibold"
  >
    Add Staff
  </Button>
</div>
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
                  value={filterStatus}
                  onChange={setFilterStatus}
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
                  COMPANY
                </span>
                <Select
                  showSearch
                  value={currentCompany}
                  onChange={(value) =>
                    setCompanyFilter(value === "All" ? undefined : value)
                  }
                  loading={companyLoading}
                  optionFilterProp="label"
                  size="middle"
                  className="w-full sm:!w-[220px]"
                  options={[
                    { value: "All", label: "All Companies" },
                    ...companies.map((company) => ({
                      value: company.id,
                      label: company.companyName,
                    })),
                  ]}
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Search staff..."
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
                    fetchStaff();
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
                onClick={() => handleExport("excel", exportData, "Staff_List")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={() => handleExport("csv", exportData, "Staff_List")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Staff_List")}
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
              dataSource={staffData}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: "max-content" }}
              size="small"
              locale={{ emptyText: "No staff found" }}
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
              showTotal={(total) => `Total ${total} staff`}
              pageSizeOptions={["5", "10", "20", "50", "100", "500", "1000"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* ---------- Modal ---------- */}
      <StaffModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        staffData={selectedStaff}
        onSuccess={fetchStaff}
      />

      <StaffViewModal
        visible={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        staff={viewingStaff}
      />

      <StaffImportModal
        visible={importModalVisible}
        onClose={() => setImportModalVisible(false)}
        onSuccess={fetchStaff}
        companies={companies}
      />
    </div>
  );
};

export default StaffList;
