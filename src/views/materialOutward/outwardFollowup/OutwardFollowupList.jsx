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
  CommentOutlined,
  ExclamationCircleOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import OutwardFollowupModal from "./OutwardFollowupModal";
import OutwardFollowupViewModal from "./OutwardFollowupViewModal";
import { handleExport } from "../../../Utils/exportUtils";

const { Option } = Select;
const { confirm } = Modal;

// ========== DUMMY DATA (API removed) ==========
const DUMMY_DATA = [
  {
    id: 1,
    outwardRef: "MO-0002",
    followUpDate: "2026-11-29",
    vendorUpdate: "Gear teeth damaged more than expected, new gear being machined",
    followUpComments: "Asked for photos of damaged gear",
    revisedReturnDate: "2026-12-04",
    revisionReason: "Additional machining work",
    returnedSoFar: 0,
    outstandingQuantity: 2,
    followedUpBy: "Karan Mehta",
    currentStatus: "Delayed",
    followupId: "MOF-0001",
  },
  {
    id: 2,
    outwardRef: "MO-0003",
    followUpDate: "2026-11-30",
    vendorUpdate: "1 motor rewound and dispatched, 2 under work",
    followUpComments: "",
    revisedReturnDate: "",
    revisionReason: "",
    returnedSoFar: 1,
    outstandingQuantity: 2,
    followedUpBy: "Karan Mehta",
    currentStatus: "Partially Returned",
    followupId: "MOF-0002",
  },
  {
    id: 3,
    outwardRef: "MO-0003",
    followUpDate: "2026-12-01",
    vendorUpdate: "Remaining 2 motors under testing",
    followUpComments: "Vendor to call once ready",
    revisedReturnDate: "",
    revisionReason: "",
    returnedSoFar: 1,
    outstandingQuantity: 2,
    followedUpBy: "Karan Mehta",
    currentStatus: "Under Repair",
    followupId: "MOF-0003",
  },
];

// ========== STATUS COLORS ==========
const STATUS_COLORS = {
  "At Vendor": "bg-amber-100 text-amber-700",
  "Under Repair": "bg-amber-100 text-amber-700",
  "Ready for Dispatch": "bg-amber-100 text-amber-700",
  "Delayed": "bg-red-100 text-red-700",
  "Partially Returned": "bg-amber-100 text-amber-700",
};

const OutwardFollowupList = () => {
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
  const [selectedOutwardFollowup, setSelectedOutwardFollowup] = useState(null);
  const [viewVisible, setViewVisible] = useState(false);

  // ========== FETCH (dummy data filter) ==========
  const fetchOutwardFollowups = () => {
    setLoading(true);
    const searchText = search.trim().toLowerCase();

    const filtered = allData.filter((item) => {
      if (status !== "All" && item.currentStatus !== status) return false;
      if (!searchText) return true;
      return [item.followupId, item.outwardRef, item.followUpDate, item.revisedReturnDate]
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
    fetchOutwardFollowups();
  }, [allData, status, search, page, pageSize]);

  // ========== HANDLERS ==========
  const handleAdd = () => {
    setModalMode("add");
    setSelectedOutwardFollowup(null);
    setModalVisible(true);
  };

  const handleView = (record) => {
    setSelectedOutwardFollowup(record);
    setViewVisible(true);
  };

  const handleEdit = (record) => {
    setModalMode("edit");
    setSelectedOutwardFollowup(record);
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
          followupId: `MOF-${String(nextId).padStart(4, "0")}`,
        },
        ...prev,
      ]);
    } else {
      setAllData((prev) =>
        prev.map((item) =>
          item.id === selectedOutwardFollowup?.id
            ? {
                ...item,
                ...values,
                followupId: item.followupId,
              }
            : item,
        ),
      );
    }
  };

  const handleDelete = (record) => {
    confirm({
      title: "Delete Follow-up",
      icon: <ExclamationCircleOutlined />,
      content: `Are you sure you want to delete "${record.outwardRef}"?`,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: () => {
        setAllData((prev) => prev.filter((item) => item.id !== record.id));
        message.success("Follow-up deleted successfully!");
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
      title: "FOLLOW-UP ID",
      dataIndex: "followupId",
      key: "followupId",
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
      title: "OUTWARD TRACKING ID",
      dataIndex: "outwardRef",
      key: "outwardRef",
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
      title: "FOLLOW-UP DATE",
      dataIndex: "followUpDate",
      key: "followUpDate",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "REVISED RETURN DATE",
      dataIndex: "revisedReturnDate",
      key: "revisedReturnDate",
      width: 180,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <span>{text || "—"}</span>
        </Tooltip>
      ),
    },

    {
      title: "QUANTITY RETURNED SO FAR",
      dataIndex: "returnedSoFar",
      key: "returnedSoFar",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "OUTSTANDING QUANTITY",
      dataIndex: "outstandingQuantity",
      key: "outstandingQuantity",
      width: 150,
      align: "center",
      render: (num) => (
        <span className="inline-flex min-w-[46px] justify-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          {num ?? "—"}
        </span>
      ),
    },

    {
      title: "CURRENT STATUS",
      dataIndex: "currentStatus",
      key: "currentStatus",
      width: 170,
      align: "center",
      render: (value) => (
        <Tooltip title={value}>
          <span
            className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
              STATUS_COLORS[value] || "bg-gray-100 text-gray-700"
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
          <Tooltip title="View Follow-up">
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
            />
          </Tooltip>

          <Tooltip title="Edit Follow-up">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>

          <Tooltip title="Delete Follow-up">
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
    "Follow-up ID": item.followupId,
    "Outward Tracking ID": item.outwardRef,
    "Follow-up Date": item.followUpDate,
    "Vendor Update": item.vendorUpdate,
    "Follow-up Comments": item.followUpComments,
    "Revised Return Date": item.revisedReturnDate,
    "Revised Date Reason": item.revisionReason,
    "Quantity Returned So Far": item.returnedSoFar,
    "Outstanding Quantity": item.outstandingQuantity,
    "Followed Up By": item.followedUpBy,
    "Current Status": item.currentStatus,
  }));

  // ========== RENDER ==========
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <CommentOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Outward Follow-up
            </span>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="middle"
            className="!rounded-md !font-semibold"
          >
            Add Follow-up
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  CURRENT STATUS
                </span>
                <Select
                  value={status}
                  onChange={setStatus}
                  size="middle"
                  className="w-full sm:!w-[170px]"
                >
                  <Option value="All">All</Option>
                  <Option value="At Vendor">At Vendor</Option>
                  <Option value="Under Repair">Under Repair</Option>
                  <Option value="Ready for Dispatch">Ready for Dispatch</Option>
                  <Option value="Delayed">Delayed</Option>
                  <Option value="Partially Returned">Partially Returned</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                  SEARCH
                </span>
                <Input
                  placeholder="Outward Tracking ID..."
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
                    fetchOutwardFollowups();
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
                onClick={() => handleExport("excel", exportData, "Outward_Follow_up")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                onClick={() => handleExport("csv", exportData, "Outward_Follow_up")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                onClick={() => handleExport("print", exportData, "Outward_Follow_up")}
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
      <OutwardFollowupModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        mode={modalMode}
        followUpData={selectedOutwardFollowup}
        onSave={handleSave}
      />

      {/* ========== VIEW MODAL ========== */}
      <OutwardFollowupViewModal
        visible={viewVisible}
        onClose={() => setViewVisible(false)}
        record={selectedOutwardFollowup}
      />
    </div>
  );
};

export default OutwardFollowupList;
