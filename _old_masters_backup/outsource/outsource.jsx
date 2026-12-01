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
    DatePicker,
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
    DollarOutlined,
    ExclamationCircleOutlined,
    FundOutlined,
} from "@ant-design/icons";
import OutsourceModal from "./outsourceModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, deleteRequest } from "../../../Helpers";
import { AppContext } from "../../../Context/AppContext";
import dayjs from "dayjs";

const { Option } = Select;
const { confirm } = Modal;
const { RangePicker } = DatePicker;

const OutSourceList = () => {
    // ========== STATE ==========
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalRecords, setTotalRecords] = useState(0);
    const [camps, setCamps] = useState([]);
    const [fundPools, setFundPools] = useState([]);
    const [paymentModes, setPaymentModes] = useState([]);
    const [month, setMonth] = useState(null);

    // Filters
    const [status, setStatus] = useState("All");
    const [search, setSearch] = useState("");
    const [campId, setCampId] = useState("All");
    const [fundPoolId, setFundPoolId] = useState("All");
    const [mode, setMode] = useState("All");
    const [dateRange, setDateRange] = useState(null);

    // Pagination
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Modal
    const [modalVisible, setModalVisible] = useState(false);
    const [modalMode, setModalMode] = useState("add");
    const [selectedRecord, setSelectedRecord] = useState(null);
    const { user } = useContext(AppContext);

    // ========== FETCH OUTSOURCE MONEY ==========
    const fetchOutsourceMoney = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();

            if (search.trim()) params.append("SearchText", search.trim());
            if (campId !== "All") params.append("CampId", campId);
            if (fundPoolId !== "All") params.append("FundPoolId", fundPoolId);
            if (mode !== "All") params.append("Mode", mode);
            if (status !== "All") params.append("Status", status);
            if (month) {
                params.append("Month", month);
            }
            if (dateRange && dateRange[0] && dateRange[1]) {
                params.append("FromDate", dateRange[0].format("YYYY-MM-DD"));
                params.append("ToDate", dateRange[1].format("YYYY-MM-DD"));
            }

            params.append("PageNumber", String(page));
            params.append("PageSize", String(pageSize));

            const queryString = params.toString();
            const url = queryString ? `OutsourceMoney?${queryString}` : "OutsourceMoney";

            const response = await getRequest(url);

            if (response?.data?.success) {
                const apiData = Array.isArray(response.data.data)
                    ? response.data.data
                    : [];

                const transformedData = apiData.map((item) => ({
                    key: item.id,
                    id: item.id,
                    date: item.date ? dayjs(item.date).format("DD/MM/YYYY") : "—",
                    campName: item.campName || "—",
                    fundPoolName: item.fundPoolName || "—",
                        month: item.month || "—",
                    amount: item.amount || 0,
                    mode: item.mode || "—",
                    purpose: item.purpose || "—",
                    remarks: item.remarks || "—",
                    referenceNo: item.referenceNo || "—",
                    status: item.status || "Active",
                    rawData: item,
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
                message.error(response?.data?.message || "Failed to fetch outsource money records");
            }
        } catch (error) {
            console.error("Error fetching outsource money:", error);
            message.error(error?.response?.data?.message || "Failed to fetch outsource money records");
        } finally {
            setLoading(false);
        }
    };

    // ========== FETCH DROPDOWN OPTIONS ==========
    const fetchDropdownOptions = async () => {
        try {
            const [campsRes, fundPoolsRes, modesRes] = await Promise.all([
                getRequest("Camps?PageSize=1000"),
                getRequest("PaymentModes?PageSize=1000"),
            ]);

            if (campsRes?.data?.success) {
                setCamps(campsRes.data.data || []);
            }
            if (fundPoolsRes?.data?.success) {
                setFundPools(fundPoolsRes.data.data || []);
            }
            if (modesRes?.data?.success) {
                setPaymentModes(modesRes.data.data || []);
            }
        } catch (error) {
            console.error("Error fetching dropdown options:", error);
        }
    };

    // ========== EFFECTS ==========
    useEffect(() => {
        fetchDropdownOptions();
    }, []);

    useEffect(() => {
        fetchOutsourceMoney();
    }, [status, search, campId, fundPoolId, mode, dateRange, page, pageSize, month,]);

    // ========== HANDLERS ==========
    const handleAdd = () => {
        setModalMode("add");
        setSelectedRecord(null);
        setModalVisible(true);
    };

    const handleEdit = (record) => {
        setModalMode("edit");
        setSelectedRecord(record.rawData);
        setModalVisible(true);
    };

    const handleDelete = (record) => {
        confirm({
            title: "Are you sure you want to delete this record?",
            icon: <ExclamationCircleOutlined />,
            content: `Amount: AED ${record.amount} | Camp: ${record.campName}`,
            okText: "Yes, Delete",
            okType: "danger",
            cancelText: "No, Cancel",
            onOk: async () => {
                try {
                    const response = await deleteRequest(`OutsourceMoney/${record.id}`);

                    const isSuccess = response?.data?.success || response?.data?.Success;
                    const responseMessage =
                        response?.data?.message || response?.data?.Message;

                    if (isSuccess) {
                        message.success(responseMessage || "Record deleted successfully");
                        fetchOutsourceMoney();
                    } else {
                        message.error(responseMessage || "Failed to delete record");
                    }
                } catch (error) {
                    console.error("Error deleting record:", error);

                    message.error(
                        error?.response?.data?.Message ||
                        error?.response?.data?.message ||
                        "Failed to delete record",
                    );
                }
            },
        });
    };

    const handleRefresh = () => {
        fetchOutsourceMoney();
    };

    const handleApplyFilters = () => {
        setPage(1);
        fetchOutsourceMoney();
    };

    const handleResetFilters = () => {
        setStatus("All");
        setSearch("");
        setCampId("All");
        setFundPoolId("All");
        setMode("All");
        setDateRange(null);
        setPage(1);
        // Fetch data will trigger automatically via useEffect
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

            align: "center",
            render: (_, __, index) => (
                <Tooltip title={`Row ${index + 1}`}>
                    <span>{(page - 1) * pageSize + index + 1}</span>
                </Tooltip>
            ),
        },
        {
            title: "MONTH",
            dataIndex: "month",
            key: "month",

            render: (text) => {
                // Format: "2026-07" → "Jul 2026"
                if (!text) return "—";
                const [year, month] = text.split('-');
                const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const monthName = monthNames[parseInt(month) - 1] || '';
                return (
                    <Tooltip title={`${monthName} ${year}`}>
                        <span className="font-semibold">{monthName} {year}</span>
                    </Tooltip>
                );
            },
        },
        {
            title: "CAMP NAME",
            dataIndex: "campName",
            key: "campName",

            render: (text) => (
                <Tooltip title={text}>
                    <span className="font-semibold text-blue-600">{text}</span>
                </Tooltip>
            ),
        },
        {
            title: "FUND POOL",
            dataIndex: "fundPoolName",
            key: "fundPoolName",

            render: (text) => (
                <Tooltip title={text}>
                    <span>{text}</span>
                </Tooltip>
            ),
        },
        {
            title: "AMOUNT (AED)",
            dataIndex: "amount",
            key: "amount",

            align: "right",
            render: (value) => (
                <Tooltip title={`AED ${Number(value).toFixed(2)}`}>
                    <span className="font-mono font-bold text-green-600">
                        {Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </Tooltip>
            ),
        },
        // {
        //     title: "MODE",
        //     dataIndex: "mode",
        //     key: "mode",
        //     width: 120,
        //     render: (text) => (
        //         <Tooltip title={text}>
        //             <span>{text}</span>
        //         </Tooltip>
        //     ),
        // },
        // {
        //     title: "PURPOSE",
        //     dataIndex: "purpose",
        //     key: "purpose",
        //     width: 200,
        //     render: (text) => (
        //         <Tooltip title={text}>
        //             <span className="block truncate" style={{ maxWidth: 180 }}>
        //                 {text}
        //             </span>
        //         </Tooltip>
        //     ),
        // },
        // {
        //     title: "REFERENCE NO",
        //     dataIndex: "referenceNo",
        //     key: "referenceNo",
        //     width: 130,
        //     render: (text) => (
        //         <Tooltip title={text}>
        //             <span>{text}</span>
        //         </Tooltip>
        //     ),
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
                        {status}
                    </span>
                </Tooltip>
            ),
        },
        {
            title: "ACTIONS",
            key: "actions",

            align: "center",
            fixed: "right",
            render: (_, record) => (
                <div className="flex items-center justify-center gap-2">
                    <Tooltip title="Edit Record">
                        <Button
                            type="primary"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEdit(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Delete Record">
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
        "Date": item.date,
        "Camp Name": item.campName,
        "Fund Pool": item.fundPoolName,
        "Amount (AED)": item.amount,
        "Mode": item.mode,
        "Purpose": item.purpose,
        "Reference No": item.referenceNo,
        "Remarks": item.remarks,
        "Status": item.status,
    }));

    // ========== RENDER ==========
    return (
        <div className="min-h-screen bg-gray-100 ">
            <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
                <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <FundOutlined className="text-xl text-[#c89a3d]" />
                        <span className="text-[17px] font-bold text-gray-900">
                            Outsource Money
                        </span>
                    </div>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAdd}
                        size="middle"
                        className="!rounded-md !font-semibold"
                    >
                        Add Outsource Money
                    </Button>
                </div>

                <div className="w-full p-2 sm:p-3 md:p-4">
                    {/* Filters */}
                    <div className="mb-3 rounded-lg border border-gray-200 bg-slate-50 p-2.5 sm:p-3">

                        {/* Filter Fields */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

                            {/* Search */}
                            <label className="flex min-w-0 flex-col gap-1">
                                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                                    Search
                                </span>

                                <Input
                                    placeholder="Search..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    size="middle"
                                    allowClear
                                    className="!w-full"
                                />
                            </label>

                            {/* Camp */}
                            <label className="flex min-w-0 flex-col gap-1">
                                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                                    Camp
                                </span>

                                <Select
                                    value={campId}
                                    onChange={setCampId}
                                    size="middle"
                                    className="!w-full"
                                    showSearch
                                    optionFilterProp="children"
                                >
                                    <Option value="All">All Camps</Option>

                                    {camps.map((camp) => (
                                        <Option key={camp.id} value={camp.id}>
                                            {camp.name}
                                        </Option>
                                    ))}
                                </Select>
                            </label>

                            {/* Fund Pool */}
                            <label className="flex min-w-0 flex-col gap-1">
                                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                                    Fund Pool
                                </span>

                                <Select
                                    value={fundPoolId}
                                    onChange={setFundPoolId}
                                    size="middle"
                                    className="!w-full"
                                    showSearch
                                    optionFilterProp="children"
                                >
                                    <Option value="All">All Fund Pools</Option>

                                    {fundPools.map((pool) => (
                                        <Option key={pool.id} value={pool.id}>
                                            {pool.name}
                                        </Option>
                                    ))}
                                </Select>
                            </label>

                            {/* Status */}
                            <label className="flex min-w-0 flex-col gap-1">
                                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                                    Status
                                </span>

                                <Select
                                    value={status}
                                    onChange={setStatus}
                                    size="middle"
                                    className="!w-full"
                                >
                                    <Option value="All">All</Option>
                                    <Option value="Active">Active</Option>
                                    <Option value="Inactive">Inactive</Option>
                                </Select>
                            </label>

                            {/* Month */}
                            <label className="flex min-w-0 flex-col gap-1">
                                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                                    Month
                                </span>

                                <DatePicker
                                    picker="month"
                                    value={month}
                                    onChange={(date) => setMonth(date)}
                                    format="MMMM YYYY"
                                    placeholder="Select Month"
                                    size="middle"
                                    allowClear
                                    className="!w-full"
                                />
                            </label>

                            {/* Apply / Reset */}
                            <div className="flex min-w-0 items-end gap-2">
                                <Button
                                    type="primary"
                                    icon={<FilterOutlined />}
                                    onClick={handleApplyFilters}
                                    size="middle"
                                    className="!min-w-0 !flex-1 !rounded-md !font-semibold"
                                >
                                    Apply
                                </Button>

                                <Button
                                    icon={<UndoOutlined />}
                                    onClick={handleResetFilters}
                                    size="middle"
                                    className="!min-w-0 !flex-1 !rounded-md !font-semibold"
                                >
                                    Reset
                                </Button>
                            </div>
                        </div>

                        {/* Export Buttons */}
                        <div className="mt-3 flex w-full flex-wrap justify-end gap-2">
                            <Button
                                icon={<FileExcelOutlined />}
                                onClick={() =>
                                    handleExport(
                                        "excel",
                                        exportData,
                                        "Outsource_Money"
                                    )
                                }
                                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
                            >
                                Excel
                            </Button>

                            <Button
                                icon={<FilePdfOutlined />}
                                onClick={() =>
                                    handleExport(
                                        "csv",
                                        exportData,
                                        "Outsource_Money"
                                    )
                                }
                                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
                            >
                                CSV
                            </Button>

                            <Button
                                icon={<PrinterOutlined />}
                                onClick={() =>
                                    handleExport(
                                        "print",
                                        exportData,
                                        "Outsource_Money"
                                    )
                                }
                                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white hover:!bg-gray-600"
                            >
                                Print
                            </Button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="custom-table-scrollbar w-full min-w-0 overflow-x-auto rounded-lg border border-gray-100">

                        <Table
                            columns={columns}
                            dataSource={data}
                            rowKey="id"
                            loading={loading}
                            pagination={false}
                  
                            size="small"
                            className="responsive-table"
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
                            pageSizeOptions={["5", "10", "20", "50","100","500","1000"]}
                            responsive
                        />

                    </div>
                </div>
            </div>

            {/* Modal */}
            <OutsourceModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                mode={modalMode}
                recordData={selectedRecord}
                onSuccess={handleRefresh}
                camps={camps}
                fundPools={fundPools}
                paymentModes={paymentModes}
            />
        </div>
    );
};

export default OutSourceList;
