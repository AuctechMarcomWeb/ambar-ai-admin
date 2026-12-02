import React, { useState, useEffect } from "react";
import {
    Table, Button, Input, Select, Modal,
    message, Pagination, Tooltip, Tag,
} from "antd";
import {
    PlusOutlined, EditOutlined, DeleteOutlined,
    FilterOutlined, FileExcelOutlined, FileTextOutlined,
    PrinterOutlined, ExclamationCircleOutlined, UndoOutlined,
    ClockCircleOutlined,
} from "@ant-design/icons";
import SetAlertTimeModal from "./SetAlertTimeModal";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest, postRequest, putRequest, deleteRequest } from "../../../Helpers";

const { Option } = Select;
const { confirm } = Modal;

const SetAlertTime = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterStatus, setFilterStatus] = useState("All");
    const [searchText, setSearchText] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalRecords, setTotalRecords] = useState(0);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);

    /* ── Fetch ─────────────────────────────── */
    const fetchRecords = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filterStatus !== "All") params.append("Status", filterStatus);
            if (searchText.trim()) params.append("SearchText", searchText.trim());
            params.append("PageNumber", String(page));
            params.append("PageSize", String(pageSize));

            const res = await getRequest(`AlertTime?${params.toString()}`);

            if (res?.data?.success) {
                const rows = Array.isArray(res.data.data) ? res.data.data : [];
                setRecords(rows);
                setTotalRecords(res.data?.pagination?.totalRecords || rows.length);
            } else {
                message.error(res?.data?.message || "Failed to fetch alert times");
            }
        } catch (err) {
            console.error(err);
            message.error(err?.response?.data?.message || "Failed to fetch alert times");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchRecords(); }, [filterStatus, page, pageSize]);

    /* ── Handlers ───────────────────────────── */
    const handleAdd = () => { setEditingRecord(null); setModalVisible(true); };
    const handleEdit = (rec) => { setEditingRecord(rec); setModalVisible(true); };

    const handleDelete = (record) => {
        confirm({
            title: "Delete Alert Time",
            icon: <ExclamationCircleOutlined />,
            content: `Are you sure you want to delete "${record.alertName}"?`,
            okText: "Yes, Delete",
            okType: "danger",
            cancelText: "Cancel",
            onOk: async () => {
                try {
                    const res = await deleteRequest(`AlertTime/${record.id}`);
                    if (res?.data?.success) {
                        message.success(`"${record.alertName}" deleted successfully!`);
                        fetchRecords();
                    } else {
                        message.error(res?.data?.message || "Failed to delete");
                    }
                } catch (err) {
                    message.error(err?.response?.data?.message || "Failed to delete");
                }
            },
        });
    };

    const handleSave = async (values) => {
        try {
            const payload = {
                alertName: values.alertName,
                days: values.days,
                status: values.status || "Active",
            };

            let res;
            if (editingRecord) {
                res = await putRequest({ url: `AlertTime/${editingRecord.id}`, cred: payload });
            } else {
                res = await postRequest({ url: "AlertTime", cred: payload });
            }

            if (res?.data?.success) {
                message.success(editingRecord ? "Updated successfully!" : "Added successfully!");
                setModalVisible(false);
                fetchRecords();
            } else {
                message.error(res?.data?.message || "Operation failed");
            }
        } catch (err) {
            message.error(err?.response?.data?.message || "Operation failed");
        }
    };

    const resetFilters = () => {
        setFilterStatus("All");
        setSearchText("");
        setPage(1);
    };

    /* ── Columns ────────────────────────────── */
    const columns = [
        {
            title: "Sr No",
            key: "sr",
            width: 70,
            align: "center",
            render: (_, __, i) => (page - 1) * pageSize + i + 1,
        },
        {
            title: "ALERT NAME",
            dataIndex: "alertName",
            key: "alertName",
            render: (t) => (
                <Tooltip title={t}>
                    <span style={{ fontWeight: 600, color: "#1a1a2e" }}>{t || "—"}</span>
                </Tooltip>
            ),
        },
        {
            title: "DAYS BEFORE EXPIRY",
            dataIndex: "days",
            key: "days",
            width: 180,
            align: "center",
            render: (d) => (
                <Tag className="!rounded-full"
                    icon={<ClockCircleOutlined />}
                    color="blue"
                    style={{ fontWeight: 700, fontSize: 13, padding: "3px 12px" }}
                >
                    {d} days
                </Tag>
            ),
        },
        {
            title: "STATUS",
            dataIndex: "status",
            key: "status",
            width: 120,
            align: "center",
            render: (s) => (
                <span
                    style={{
                        display: "inline-flex",
                        minWidth: 76,
                        justifyContent: "center",
                        borderRadius: 999,
                        padding: "3px 12px",
                        fontSize: 12,
                        fontWeight: 600,
                        background: s === "Active" ? "#dcfce7" : "#fee2e2",
                        color: s === "Active" ? "#15803d" : "#dc2626",
                    }}
                >
                    {s}
                </span>
            ),
        },
        {
            title: "ACTION",
            key: "actions",
            width: 110,
            align: "center",
            fixed: "right",
            render: (_, record) => (
                <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                    <Tooltip title="Edit">
                        <Button
                            type="primary"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEdit(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Delete">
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

    const exportData = records.map((r, i) => ({
        "Sr No": (page - 1) * pageSize + i + 1,
        "Alert Name": r.alertName,
        "Days Before Expiry": r.days,
        Status: r.status,
    }));

    /* ── Render ─────────────────────────────── */
    return (
        <div className="min-h-screen bg-gray-100">
            <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
                {/* Header */}
                <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <ClockCircleOutlined style={{ fontSize: 20, color: "#c89a3d" }} />
                        <span style={{ fontSize: 17, fontWeight: 700, color: "#1a1a2e" }}>
                            Set Alert Time
                        </span>
                    
                    </div>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAdd}
                        className="!rounded-md !font-semibold"
                    >
                        Add Alert Time
                    </Button>
                </div>

                <div className="p-4">
                    {/* Filters */}
                    <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
                            <label className="flex flex-col gap-1">
                                <span className="mx-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                                    STATUS
                                </span>
                                <Select
                                    value={filterStatus}
                                    onChange={(v) => { setFilterStatus(v); setPage(1); }}
                                    size="middle"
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
                                    placeholder="Search alert name..."
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    onPressEnter={() => { setPage(1); fetchRecords(); }}
                                    size="middle"
                                    allowClear
                                    className="w-full sm:!w-[230px]"
                                />
                            </label>

                            <div className="flex gap-2">
                                <Button
                                    type="primary"
                                    icon={<FilterOutlined />}
                                    onClick={() => { setPage(1); fetchRecords(); }}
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
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button
                                icon={<FileExcelOutlined />}
                                onClick={() => handleExport("excel", exportData, "Alert_Time_List")}
                                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
                            >
                                Excel
                            </Button>
                            <Button
                                icon={<FileTextOutlined />}
                                onClick={() => handleExport("csv", exportData, "Alert_Time_List")}
                                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
                            >
                                CSV
                            </Button>
                            <Button
                                icon={<PrinterOutlined />}
                                onClick={() => handleExport("print", exportData, "Alert_Time_List")}
                                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white hover:!bg-gray-600"
                            >
                                Print
                            </Button>
                        </div>
                    </div>

                    {/* Table */}

                    {/* Responsive Table */}
                    <div className="w-full min-w-0 overflow-hidden rounded-lg border border-gray-100">
                        <Table
                            columns={columns}
                            dataSource={records}
                            rowKey="id"
                            loading={loading}
                            pagination={false}
                            size="small"
                            scroll={{ x: "max-content" }}
                            tableLayout="auto"
                            locale={{ emptyText: "No alert time records found" }}
                        />
                    </div>


                    {/* Pagination */}
                    <div className="mt-3 flex justify-end">
                        <Pagination
                            current={page}
                            pageSize={pageSize}
                            total={totalRecords}
                            onChange={(p, ps) => { setPage(p); if (ps !== pageSize) { setPageSize(ps); setPage(1); } }}
                            showSizeChanger
                            showTotal={(t) => `Total ${t} records`}
                            pageSizeOptions={["5", "10", "20", "50"]}
                            responsive
                        />
                    </div>
                </div>
            </div>

            {/* Modal */}
            <SetAlertTimeModal
                visible={modalVisible}
                onCancel={() => setModalVisible(false)}
                onSave={handleSave}
                editingRecord={editingRecord}
                existingNames={records.map((r) => r.alertName)}
            />
        </div>
    );
};

export default SetAlertTime;
