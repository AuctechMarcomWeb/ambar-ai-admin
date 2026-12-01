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
  EyeOutlined,
  FilterOutlined,
  BranchesOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import WorkflowModal from "./WorkflowModal";
import WorkflowViewModal from "./WorkflowViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    workflowName: "Purchase Request",
    workflowCode: "PR-L1",
    module: "Purchase",
    workflowType: "Approval",
    department: "Purchase",
    requesterRole: "Employee",
    approvalLevel: 1,
    approverRole: "Employee",
    approverEmployee: "Amit Kumar",
    approvalSequence: 1,
    slaTimeLimit: 4,
    rejectionAllowed: "No",
    workflowId: "WF-0001",
    escalationRule: "Escalate to Reporting Senior",
    status: "Active",
  },
  {
    id: 2,
    workflowName: "Purchase Technical Verification",
    workflowCode: "PR-L2",
    module: "Purchase",
    workflowType: "Verification",
    department: "Purchase",
    requesterRole: "Employee",
    approvalLevel: 2,
    approverRole: "HOD",
    approverEmployee: "Neha Singh",
    approvalSequence: 2,
    slaTimeLimit: 24,
    rejectionAllowed: "Yes",
    workflowId: "WF-0002",
    escalationRule: "Escalate to HOD",
    status: "Active",
  },
  {
    id: 3,
    workflowName: "Purchase Manager Approval",
    workflowCode: "PR-L3",
    module: "Purchase",
    workflowType: "Approval",
    department: "Purchase",
    requesterRole: "Employee",
    approvalLevel: 3,
    approverRole: "Manager",
    approverEmployee: "Rahul Sharma",
    approvalSequence: 3,
    slaTimeLimit: 24,
    rejectionAllowed: "Yes",
    workflowId: "WF-0003",
    escalationRule: "Escalate to Director",
    status: "Inactive",
  },
  {
    id: 4,
    workflowName: "Purchase Final Approval",
    workflowCode: "PR-L4",
    module: "Purchase",
    workflowType: "Approval",
    department: "Purchase",
    requesterRole: "Employee",
    approvalLevel: 4,
    approverRole: "Director",
    approverEmployee: "Vikas Gupta",
    approvalSequence: 4,
    slaTimeLimit: 48,
    rejectionAllowed: "Yes",
    workflowId: "WF-0004",
    escalationRule: "No Escalation",
    status: "Active",
  },
  {
    id: 5,
    workflowName: "Purchase Processing",
    workflowCode: "PR-L5",
    module: "Purchase",
    workflowType: "Processing",
    department: "Purchase",
    requesterRole: "Employee",
    approvalLevel: 5,
    approverRole: "Purchase Team",
    approverEmployee: "Suresh Yadav",
    approvalSequence: 5,
    slaTimeLimit: 72,
    rejectionAllowed: "No",
    workflowId: "WF-0005",
    escalationRule: "Escalate to Reporting Senior",
    status: "Active",
  },
];

const WorkflowList = () => {
  // ========== STATE ==========
  const [allData, setAllData] = useState(DUMMY_DATA);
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
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchWorkflows = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.status !== status) return false;
      if (!searchText) return true;
      return [item.workflowId, item.workflowName, item.module, item.approverRole]
        .join(" ")
        .toLowerCase()
        .includes(searchText);
    });

    setTotalRecords(filtered.length);
    setData(filtered.slice((page - 1) * pageSize, page * pageSize));
    setLoading(false);
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchWorkflows();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedWorkflow(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedWorkflow(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedWorkflow(record);
    setModalVisible(true);
  };

  const handleSave = (values) => {
    if (modalMode === "add") {
      const nextId = allData.length
        ? Math.max(...allData.map((item) => item.id)) + 1
        : 1;
      setAllData((prev) => [
        {
          ...values,
          id: nextId,
          workflowId: `WF-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedWorkflow?.id
            ? { ...item, ...values, workflowId: item.workflowId }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Workflow",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.workflowName}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Workflow deleted successfully!");
      },
    });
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
      title: "WORKFLOW ID",
      dataIndex: "workflowId",
      key: "workflowId",
      width: 200,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span
            className="font-semibold text-gray-900 cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            {text || "—"}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "WORKFLOW NAME",
      dataIndex: "workflowName",
      key: "workflowName",
      width: 200,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span
            className="font-semibold text-gray-900 cursor-pointer"
            style={{ fontWeight: 600 }}
          >
            {text || "—"}
          </span>
        </Tooltip>
      ),
    },

    {
      title: "MODULE",
      dataIndex: "module",
      key: "module",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "APPROVAL LEVEL",
      dataIndex: "approvalLevel",
      key: "approvalLevel",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "APPROVER ROLE",
      dataIndex: "approverRole",
      key: "approverRole",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "APPROVAL SEQUENCE",
      dataIndex: "approvalSequence",
      key: "approvalSequence",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 150,
      align: "center",
      render: (value) => (
        <Tooltip title={value}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              value === "Active"
                ? "bg-green-100 text-green-700"
                : value === "Under Maintenance"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-red-100 text-red-700"
            }`}
          >
            {value}
          </span>
        </Tooltip>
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
          <Tooltip title="View Workflow">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Workflow">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Workflow">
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
  const exportData = allData.map((item) => ({
    "Workflow ID": item.workflowId,
    "Workflow Name": item.workflowName,
    "Workflow Code": item.workflowCode,
    "Module": item.module,
    "Workflow Type": item.workflowType,
    "Department": item.department,
    "Requester Role": item.requesterRole,
    "Approval Level": item.approvalLevel,
    "Approver Role": item.approverRole,
    "Approver Employee": item.approverEmployee,
    "Approval Sequence": item.approvalSequence,
    "SLA / Time Limit (Hours)": item.slaTimeLimit,
    "Rejection Allowed": item.rejectionAllowed,
    "Escalation Rule": item.escalationRule,
    "Status": item.status,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <BranchesOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Workflow & Approval Chain Master
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Workflow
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
                  className="w-full sm:!w-[170px]"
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
                  placeholder="Workflow Name..."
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
                    fetchWorkflows();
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
                onClick={() => handleExport("excel", exportData, "Workflow_Approval_Chain_Master")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Workflow_Approval_Chain_Master")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Workflow_Approval_Chain_Master")}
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
              scroll={{ x: 1390 }}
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
              showTotal={(total) => `Total ${total} records`}
              pageSizeOptions={["5", "10", "20", "50", "100", "500", "1000"]}
              responsive
            />
          </div>
        </div>
      </div>

      {/* ========== MODAL ========== */}
      <WorkflowModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        workflowData={selectedWorkflow}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <WorkflowViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedWorkflow}
      />
    </div>
  );
};

export default WorkflowList;
