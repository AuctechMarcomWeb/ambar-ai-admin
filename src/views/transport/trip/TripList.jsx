// Admin – Trip & Delivery: every real trip (live from the app flow:
// Gate → Transport Manager → Dispatch → Accounts → Gate exit → Driver).
// Trips are created by the app flow, so there is no Add / Edit / Delete here.
// The eye button opens the trip panel with all invoices and photos.
// API: GET /trips (status, movementCategory, startDate/endDate, search, page/limit)
import React, { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import { Table, Button, Input, Select, message, Pagination, Tooltip, Tag, DatePicker, Alert } from "antd";
import {
  EyeOutlined,
  FilterOutlined,
  NodeIndexOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  UndoOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { handleExport } from "../../../Utils/exportUtils";
import { getRequest } from "../../../Helpers";
import TripDetailsDrawer, { invoicesOf } from "../../reports/TripDetailsDrawer";

const { Option } = Select;
const { RangePicker } = DatePicker;

// Trip status → label + colour
const STATUS = {
  ARRIVED_AT_FACTORY: ["At factory gate", "bg-slate-100 text-slate-700"],
  GATE_IN_COMPLETE: ["Gate-in done", "bg-blue-100 text-blue-700"],
  TRIP_ASSIGNED: ["With Dispatch", "bg-indigo-100 text-indigo-700"],
  LOADING_COMPLETE: ["Loaded – invoice pending", "bg-amber-100 text-amber-700"],
  BILL_GENERATED: ["Ready for exit", "bg-amber-100 text-amber-700"],
  GATE_OUT_COMPLETE: ["Exited", "bg-cyan-100 text-cyan-700"],
  IN_TRANSIT: ["In transit", "bg-cyan-100 text-cyan-700"],
  ARRIVED_AT_CUSTOMER: ["At customer", "bg-purple-100 text-purple-700"],
  UNLOADING_COMPLETE: ["Unloaded at customer", "bg-purple-100 text-purple-700"],
  RETURN_TO_FACTORY: ["Returning", "bg-orange-100 text-orange-700"],
  TRIP_COMPLETE: ["Completed", "bg-green-100 text-green-700"],
  CANCELLED: ["Cancelled", "bg-red-100 text-red-700"],
};
const statusLabel = (s) => STATUS[s]?.[0] || s || "-";

const fmt = (v) => (v ? dayjs(v).format("DD MMM YYYY, hh:mm A") : "—");
const isInward = (t) => t.movementCategory === "INLOADING";
const partyOf = (t) => (isInward(t) ? t.vendor?.vendorName : t.customer?.partyName) || "—";
const photoCount = (t) => (t.loadingPhotos?.length || (t.loadingPhoto ? 1 : 0));
const tripDate = (t) => t.gateInAt || t.arrivedAtFactoryAt || t.createdAt;

const DEFAULT_RANGE = () => [dayjs().startOf("month"), dayjs()];

const TripList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [totalRecords, setTotalRecords] = useState(0);

  // Filters (applied = the ones the list uses; the inputs change only on Apply)
  const [status, setStatus] = useState("All");
  const [movement, setMovement] = useState("All");
  const [range, setRange] = useState(DEFAULT_RANGE());
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState({ status: "All", movement: "All", range: DEFAULT_RANGE(), search: "" });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [openTrip, setOpenTrip] = useState(null);

  const buildParams = useCallback(
    (extra = {}) => {
      const p = { sortBy: "createdAt", sortOrder: "desc", ...extra };
      if (applied.status !== "All") p.status = applied.status;
      if (applied.movement !== "All") p.movementCategory = applied.movement;
      if (applied.search.trim()) p.search = applied.search.trim();
      if (applied.range?.[0] && applied.range?.[1]) {
        p.startDate = applied.range[0].startOf("day").toISOString();
        p.endDate = applied.range[1].endOf("day").toISOString();
      }
      return new URLSearchParams(p).toString();
    },
    [applied],
  );

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getRequest(`trips?${buildParams({ page, limit: pageSize })}`);
      const body = res?.data || {};
      setData(body.data || []);
      setTotalRecords(body.pagination?.totalRecords ?? (body.data || []).length);
      setError("");
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || "Could not load trips.");
    } finally {
      setLoading(false);
    }
  }, [buildParams, page, pageSize]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const applyFilters = () => {
    setPage(1);
    setApplied({ status, movement, range, search });
  };

  const handleReset = () => {
    const r = DEFAULT_RANGE();
    setStatus("All");
    setMovement("All");
    setRange(r);
    setSearch("");
    setPage(1);
    setApplied({ status: "All", movement: "All", range: r, search: "" });
    message.success("Filters reset successfully!");
  };

  const handlePageChange = (newPage, newPageSize) => {
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setPage(1);
    } else {
      setPage(newPage);
    }
  };

  // Export = every trip for the applied filters (not only this page)
  const exportTrips = async (type) => {
    setExporting(true);
    try {
      const res = await getRequest(`trips?${buildParams({ isPagination: "false" })}`);
      const rows = (res?.data?.data || []).map((t) => ({
        "Trip No": t.tripNumber,
        Date: fmt(tripDate(t)),
        Movement: isInward(t) ? "Inward" : "Outward",
        Vehicle: t.vehicle?.registrationNumber || t.vehicleRegNo,
        Ownership: t.vehicle?.ownershipType || "",
        Driver: t.driver?.name || "",
        Company: t.company?.companyName || "",
        "Customer / Supplier": partyOf(t),
        "Dispatch Manager": t.dispatchManager?.name || "",
        Invoices: invoicesOf(t).join(", "),
        "Loading Photos": photoCount(t),
        "Gate Out": fmt(t.gateOutAt),
        Completed: fmt(t.tripCompleteAt),
        Status: statusLabel(t.status),
      }));
      if (!rows.length) return message.info("No trips to export.");
      handleExport(type, rows, "Trip_Delivery");
    } catch (e) {
      message.error(e?.response?.data?.message || e?.message || "Export failed.");
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    {
      title: "Sr.No.",
      key: "index",
      align: "center",
      responsive: ["lg", "xl"],
      render: (_, __, index) => <span>{(page - 1) * pageSize + index + 1}</span>,
    },
    {
      title: "TRIP NO",
      dataIndex: "tripNumber",
      key: "tripNumber",
      render: (text, r) => (
        <a style={{ fontWeight: 600 }} onClick={() => setOpenTrip(r.id)}>
          {text || "—"}
        </a>
      ),
    },
    {
      title: "DATE",
      key: "date",
      render: (_, r) => <span>{fmt(tripDate(r))}</span>,
    },
    {
      title: "MOVEMENT",
      key: "movement",
      render: (_, r) => <Tag color={isInward(r) ? "purple" : "blue"}>{isInward(r) ? "Inward" : "Outward"}</Tag>,
    },
    {
      title: "VEHICLE",
      key: "vehicle",
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.vehicle?.registrationNumber || r.vehicleRegNo || "—"}</div>
          {r.vehicle?.ownershipType ? <div className="text-xs text-gray-500">{r.vehicle.ownershipType}</div> : null}
        </div>
      ),
    },
    { title: "DRIVER", key: "driver", render: (_, r) => r.driver?.name || "—" },
    { title: "COMPANY", key: "company", render: (_, r) => r.company?.companyName || "—" },
    {
      title: "CUSTOMER / SUPPLIER",
      key: "party",
      render: (_, r) => (
        <Tooltip title={isInward(r) ? "Supplier" : "Customer"}>
          <span>{partyOf(r)}</span>
        </Tooltip>
      ),
    },
    { title: "DISPATCH MGR", key: "dm", render: (_, r) => r.dispatchManager?.name || "—" },
    {
      title: "INVOICES",
      key: "invoices",
      render: (_, r) => {
        const list = invoicesOf(r);
        if (!list.length) return "—";
        return (
          <Tooltip title={list.join(", ")}>
            <Tag color="blue">{list[0]}</Tag>
            {list.length > 1 ? <Tag>+{list.length - 1}</Tag> : null}
          </Tooltip>
        );
      },
    },
    {
      title: "PHOTOS",
      key: "photos",
      align: "center",
      render: (_, r) => {
        const n = photoCount(r);
        return n ? <a onClick={() => setOpenTrip(r.id)}>{n}</a> : "—";
      },
    },
    {
      title: "TRIP STATUS",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (value) => (
        <span
          className={`inline-flex min-w-[76px] justify-center rounded-full px-3 py-1 text-xs font-semibold ${
            STATUS[value]?.[1] || "bg-gray-100 text-gray-700"
          }`}
        >
          {statusLabel(value)}
        </span>
      ),
    },
    {
      title: "ACTION",
      key: "actions",
      align: "center",
      fixed: "right",
      render: (_, record) => (
        <Tooltip title="View trip, invoices & photos">
          <Button size="small" icon={<EyeOutlined />} onClick={() => setOpenTrip(record.id)} />
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <NodeIndexOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">Trip & Delivery</span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              Activity based status - not live GPS location
            </span>
          </div>
          <Button icon={<ReloadOutlined />} onClick={fetchTrips} loading={loading} className="!rounded-md !font-semibold">
            Refresh
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">TRIP STATUS</span>
                <Select value={status} onChange={setStatus} size="middle" className="w-full sm:!w-[200px]">
                  <Option value="All">All</Option>
                  {Object.entries(STATUS).map(([k, [label]]) => (
                    <Option key={k} value={k}>
                      {label}
                    </Option>
                  ))}
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">MOVEMENT</span>
                <Select value={movement} onChange={setMovement} size="middle" className="w-full sm:!w-[140px]">
                  <Option value="All">All</Option>
                  <Option value="OUTLOADING">Outward</Option>
                  <Option value="INLOADING">Inward</Option>
                </Select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">CREATED</span>
                <RangePicker value={range} onChange={setRange} format="DD MMM YYYY" allowClear className="w-full sm:!w-[250px]" />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">SEARCH</span>
                <Input
                  placeholder="Trip / vehicle / invoice no..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onPressEnter={applyFilters}
                  size="middle"
                  allowClear
                  className="w-full sm:!w-[230px]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <Button type="primary" icon={<FilterOutlined />} onClick={applyFilters} size="middle" className="!rounded-md !font-semibold">
                  Apply
                </Button>
                <Button icon={<UndoOutlined />} onClick={handleReset} size="middle" className="!rounded-md !font-semibold">
                  Reset
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                icon={<FileExcelOutlined />}
                loading={exporting}
                onClick={() => exportTrips("excel")}
                className="!rounded-md !border-0 !bg-[#16a34a] !font-semibold !text-white hover:!bg-[#15803d]"
              >
                Excel
              </Button>
              <Button
                icon={<FilePdfOutlined />}
                loading={exporting}
                onClick={() => exportTrips("csv")}
                className="!rounded-md !border-0 !bg-[#06b6d4] !font-semibold !text-white hover:!bg-[#0891b2]"
              >
                CSV
              </Button>
              <Button
                icon={<PrinterOutlined />}
                loading={exporting}
                onClick={() => exportTrips("print")}
                className="!rounded-md !border-0 !bg-gray-500 !font-semibold !text-white hover:!bg-gray-600"
              >
                Print
              </Button>
            </div>
          </div>

          {error ? <Alert type="error" message={error} showIcon className="mb-3" /> : null}

          <div className="overflow-hidden rounded-lg border border-gray-100">
            <Table
              columns={columns}
              dataSource={data}
              rowKey="id"
              loading={loading}
              pagination={false}
              scroll={{ x: "max-content" }}
              size="small"
            />
          </div>

          <div className="mt-3 flex justify-end">
            <Pagination
              current={page}
              pageSize={pageSize}
              total={totalRecords}
              onChange={handlePageChange}
              showSizeChanger
              showTotal={(total) => `Total ${total} trips`}
              pageSizeOptions={["10", "20", "50", "100"]}
              responsive
            />
          </div>
        </div>
      </div>

      <TripDetailsDrawer tripId={openTrip} open={!!openTrip} onClose={() => setOpenTrip(null)} />
    </div>
  );
};

export default TripList;
