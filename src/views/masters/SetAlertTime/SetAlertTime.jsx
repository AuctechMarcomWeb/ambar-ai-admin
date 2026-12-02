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

const { Option } = Select;
const { confirm } = Modal;

// ========== STATIC DATA (API removed) - proposal 8.1 / 8.2 / 7.4 ==========
const STATIC_DATA = [
    { id: 1, alertName: "Excessive Gate Waiting", module: "Transport", triggerType: "After Delay / Overdue", thresholdValue: 60, thresholdUnit: "Minutes", reminderFrequency: "Every 30 Minutes", escalateAfter: 2, escalateUnit: "Hours", priority: "Medium", channels: ["In-App", "Push"], status: "Active" },
    { id: 2, alertName: "Loading / Unloading Delay", module: "Transport", triggerType: "After Delay / Overdue", thresholdValue: 30, thresholdUnit: "Minutes", reminderFrequency: "Every 30 Minutes", escalateAfter: 1, escalateUnit: "Hours", priority: "High", channels: ["In-App", "Push"], status: "Active" },
    { id: 3, alertName: "Dispatch Delay", module: "Transport", triggerType: "After Delay / Overdue", thresholdValue: 45, thresholdUnit: "Minutes", reminderFrequency: "Hourly", escalateAfter: 2, escalateUnit: "Hours", priority: "Medium", channels: ["In-App", "Push"], status: "Active" },
    { id: 4, alertName: "Delivery Delay", module: "Transport", triggerType: "After Delay / Overdue", thresholdValue: 2, thresholdUnit: "Hours", reminderFrequency: "Hourly", escalateAfter: 24, escalateUnit: "Hours", priority: "High", channels: ["In-App", "Email", "Push"], status: "Active" },
    { id: 5, alertName: "Overdue Vehicle Return", module: "Transport", triggerType: "After Delay / Overdue", thresholdValue: 4, thresholdUnit: "Hours", reminderFrequency: "Twice Daily", escalateAfter: 1, escalateUnit: "Days", priority: "High", channels: ["In-App", "Email", "Push"], status: "Active" },
    { id: 6, alertName: "Missing POD", module: "Transport", triggerType: "After Delay / Overdue", thresholdValue: 48, thresholdUnit: "Hours", reminderFrequency: "Daily", escalateAfter: 3, escalateUnit: "Days", priority: "Medium", channels: ["In-App", "Email"], status: "Active" },
    { id: 7, alertName: "Pending Expense Approval", module: "Expense", triggerType: "After Delay / Overdue", thresholdValue: 2, thresholdUnit: "Days", reminderFrequency: "Daily", escalateAfter: 5, escalateUnit: "Days", priority: "Low", channels: ["In-App", "Email"], status: "Active" },
    { id: 8, alertName: "Overdue Employee Task", module: "Work Allocation", triggerType: "After Delay / Overdue", thresholdValue: 1, thresholdUnit: "Days", reminderFrequency: "Daily", escalateAfter: 2, escalateUnit: "Days", priority: "High", channels: ["In-App", "Push"], status: "Active" },
    { id: 9, alertName: "Document Expiry", module: "Compliance", triggerType: "Before Due / Expiry", thresholdValue: 60, thresholdUnit: "Days", reminderFrequency: "Every 7 Days", escalateAfter: 30, escalateUnit: "Days", priority: "Critical", channels: ["In-App", "Email", "Push"], status: "Active" },
    { id: 10, alertName: "Pending Maintenance Action", module: "Maintenance", triggerType: "After Delay / Overdue", thresholdValue: 1, thresholdUnit: "Days", reminderFrequency: "Daily", escalateAfter: 3, escalateUnit: "Days", priority: "Medium", channels: ["In-App"], status: "Active" },
    { id: 11, alertName: "Overdue Purchase / Delivery", module: "Purchase", triggerType: "After Delay / Overdue", thresholdValue: 1, thresholdUnit: "Days", reminderFrequency: "Daily", escalateAfter: 3, escalateUnit: "Days", priority: "High", channels: ["In-App", "Email"], status: "Active" },
    { id: 12, alertName: "Material Not Returned", module: "Material Outward", triggerType: "After Delay / Overdue", thresholdValue: 1, thresholdUnit: "Days", reminderFrequency: "Every 2 Days", escalateAfter: 7, escalateUnit: "Days", priority: "High", channels: ["In-App", "Email"], status: "Active" },
    { id: 13, alertName: "Missing Operational Update", module: "Transport", triggerType: "After Delay / Overdue", thresholdValue: 6, thresholdUnit: "Hours", reminderFrequency: "Twice Daily", escalateAfter: 12, escalateUnit: "Hours", priority: "Low", channels: ["In-App", "Push"], status: "Inactive" },
];

// 1 -> "1 hour", 2 -> "2 hours"
const formatTime = (value, unit) => {
    if (!value) return "—";
    const u = String(unit || "").toLowerCase();
    return `${value} ${value === 1 ? u.replace(/s$/, "") : u}`;
};

const PRIORITY_COLORS = { Low: "blue", Medium: "gold", High: "orange", Critical: "red" };

const SetAlertTime = () => {
    const [allRecords, setAllRecords] = useState(STATIC_DATA);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterStatus, setFilterStatus] = useState("All");
    const [searchText, setSearchText] = useState("");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalRecords, setTotalRecords] = useState(0);

    const [modalVisible, setModalVisible] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);

    /* ── Fetch (static data filter) ─────────── */
    const fetchRecords = () => {
        setLoading(true);
        const q = searchText.trim().toLowerCase();
        const filtered = allRecords.filter((r) => {
            if (filterStatus !== "All" && r.status !== filterStatus) return false;
            if (!q) return true;
            return [r.alertName, r.module, r.priority].join(" ").toLowerCase().includes(q);
        });
        setTotalRecords(filtered.length);
        setRecords(filtered.slice((page - 1) * pageSize, page * pageSize));
        setLoading(false);
    };

    useEffect(() => { fetchRecords(); }, [allRecords, filterStatus, page, pageSize]);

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
            onOk: () => {
                setAllRecords((prev) => prev.filter((r) => r.id !== record.id));
                message.success(`"${record.alertName}" deleted successfully!`);
            },
        });
    };

    const handleSave = (values) => {
        if (editingRecord) {
            setAllRecords((prev) =>
                prev.map((r) => (r.id === editingRecord.id ? { ...r, ...values, alertName: r.alertName } : r)),
            );
            message.success("Updated successfully!");
        } else {
            const nextId = allRecords.length ? Math.max(...allRecords.map((r) => r.id)) + 1 : 1;
            setAllRecords((prev) => [{ ...values, id: nextId }, ...prev]);
            message.success("Added successfully!");
        }
        setModalVisible(false);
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
            title: "MODULE",
            dataIndex: "module",
            key: "module",
            render: (m) => m || "—",
        },
        {
            title: "TRIGGER",
            dataIndex: "triggerType",
            key: "triggerType",
            render: (t) => (
                <span style={{ color: t === "Before Due / Expiry" ? "#7c3aed" : "#475569", fontWeight: 500 }}>
                    {t}
                </span>
            ),
        },
        {
            title: "THRESHOLD",
            key: "threshold",
            align: "center",
            render: (_, r) => (
                <Tag className="!rounded-full"
                    icon={<ClockCircleOutlined />}
                    color="blue"
                    style={{ fontWeight: 700, fontSize: 13, padding: "3px 12px" }}
                >
                    {formatTime(r.thresholdValue, r.thresholdUnit)}
                </Tag>
            ),
        },
        {
            title: "REMINDER",
            dataIndex: "reminderFrequency",
            key: "reminderFrequency",
            align: "center",
        },
        {
            title: "ESCALATE AFTER",
            key: "escalate",
            align: "center",
            render: (_, r) => formatTime(r.escalateAfter, r.escalateUnit),
        },
        {
            title: "PRIORITY",
            dataIndex: "priority",
            key: "priority",
            align: "center",
            render: (p) => <Tag className="!rounded-full" color={PRIORITY_COLORS[p]}>{p}</Tag>,
        },
        {
            title: "CHANNELS",
            dataIndex: "channels",
            key: "channels",
            render: (c) => (Array.isArray(c) && c.length ? c.join(", ") : "—"),
        },
        {
            title: "STATUS",
            dataIndex: "status",
            key: "status",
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
        Module: r.module,
        Trigger: r.triggerType,
        Threshold: `${r.thresholdValue} ${r.thresholdUnit}`,
        "Reminder Frequency": r.reminderFrequency,
        "Escalate After": r.escalateAfter ? `${r.escalateAfter} ${r.escalateUnit}` : "",
        Priority: r.priority,
        Channels: (r.channels || []).join(", "),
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
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                            Alert thresholds, reminders & escalation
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
                                    placeholder="Alert name, module..."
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
                existingNames={allRecords.map((r) => r.alertName)}
            />
        </div>
    );
};

export default SetAlertTime;
