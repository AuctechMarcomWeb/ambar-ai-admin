// Shared helpers for the Director trip reports.
// Backend: GET /reports/expenses | /reports/expenses/monthly | /reports/delayed-trips | /reports/trip-performance
import React from "react";
import { Card, Col, DatePicker, Row, Statistic, Button, Space, Select } from "antd";
import { FileExcelOutlined, ReloadOutlined, FilterOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { getRequest } from "../../Helpers";

const { RangePicker } = DatePicker;

// GET /reports/<path>?<params>  → whole response body
export const fetchReport = async (path, params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  ).toString();
  const res = await getRequest(`reports/${path}${qs ? `?${qs}` : ""}`);
  return res?.data || {};
};

export const apiError = (err) =>
  err?.response?.status === 403
    ? "Only Director / Admin can see this report."
    : err?.response?.data?.message || err?.message || "Could not load report.";

export const rupee = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

export const fmtMins = (m) => {
  if (m === null || m === undefined) return "-";
  const v = Math.max(0, Math.round(m));
  const h = Math.floor(v / 60);
  const min = v % 60;
  if (!h) return `${min}m`;
  return min ? `${h}h ${min}m` : `${h}h`;
};

export const fmtKm = (d) => {
  const v = String(d ?? "").trim();
  if (!v) return "-";
  return /^\d+(\.\d+)?$/.test(v) ? `${v} km` : v;
};

export const fmtDate = (v) => (v ? dayjs(v).format("DD MMM YYYY") : "-");

// Default: this month
export const thisMonth = () => [dayjs().startOf("month"), dayjs()];

export const rangeToParams = (range) =>
  range?.[0] && range?.[1]
    ? { startDate: range[0].format("YYYY-MM-DD"), endDate: range[1].format("YYYY-MM-DD") }
    : {};

const PRESETS = [
  { label: "Today", value: [dayjs().startOf("day"), dayjs()] },
  { label: "Last 7 days", value: [dayjs().subtract(6, "day"), dayjs()] },
  { label: "This month", value: [dayjs().startOf("month"), dayjs()] },
  {
    label: "Last month",
    value: [dayjs().subtract(1, "month").startOf("month"), dayjs().subtract(1, "month").endOf("month")],
  },
];

// Page title + date range + refresh + Excel
export const ReportHeader = ({ title, subtitle, range, onRange, onRefresh, onExport, exporting, extra }) => (
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h4 className="m-0 text-lg font-semibold">{title}</h4>
      {subtitle ? <div className="text-xs text-gray-500">{subtitle}</div> : null}
    </div>
    <Space wrap>
      {extra}
      {onRange ? (
        <RangePicker
          value={range}
          onChange={(v) => onRange(v)}
          presets={PRESETS}
          allowClear={false}
          format="DD MMM YYYY"
          disabledDate={(d) => d && d.isAfter(dayjs().endOf("day"))}
        />
      ) : null}
      <Button icon={<ReloadOutlined />} onClick={onRefresh}>
        Refresh
      </Button>
      {onExport ? (
        <Button type="primary" icon={<FileExcelOutlined />} onClick={onExport} loading={exporting}>
          Excel
        </Button>
      ) : null}
    </Space>
  </div>
);

// Row of summary numbers
export const SummaryCards = ({ items }) => (
  <Row gutter={[12, 12]} className="mb-4">
    {items.map((it) => (
      <Col key={it.title} xs={12} md={6}>
        <Card size="small">
          <Statistic title={it.title} value={it.value} valueStyle={{ fontSize: 20, color: it.color }} />
        </Card>
      </Col>
    ))}
  </Row>
);

/* ── Filters: Driver / Vehicle / Expense type / Company ─────────────
 * const [filters, setFilters] = useState({})   // { driverId, vehicleId, expenseType, companyId }
 * <ReportFilterBar show={["driver", "vehicle"]} value={filters} onChange={setFilters} />
 * Lists come from GET /reports/filters (loaded once, shared by all report pages).
 */
const FILTER_KINDS = {
  company: { param: "companyId", list: "companies", placeholder: "All companies" },
  driver: { param: "driverId", list: "drivers", placeholder: "All drivers" },
  vehicle: { param: "vehicleId", list: "vehicles", placeholder: "All vehicles" },
  type: { param: "expenseType", list: "expenseTypes", placeholder: "All expense types" },
};
let filterCache = null;
let filterPending = null;
const loadFilterOptions = () => {
  if (filterCache) return Promise.resolve(filterCache);
  if (!filterPending) {
    filterPending = fetchReport("filters")
      .then((b) => (filterCache = b?.data || null))
      .catch(() => null)
      .finally(() => {
        filterPending = null;
      });
  }
  return filterPending;
};

export const ReportFilterBar = ({ show = ["driver", "vehicle"], value = {}, onChange }) => {
  const [opts, setOpts] = React.useState(filterCache);
  React.useEffect(() => {
    let alive = true;
    loadFilterOptions().then((o) => alive && o && setOpts(o));
    return () => {
      alive = false;
    };
  }, []);
  const count = show.filter((k) => value[FILTER_KINDS[k].param]).length;
  const set = (kind, v) => {
    const next = { ...value };
    if (v) next[FILTER_KINDS[kind].param] = v;
    else delete next[FILTER_KINDS[kind].param];
    onChange(next);
  };
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500">
        <FilterOutlined /> Filter{count ? ` (${count})` : ""}
      </span>
      {show.map((kind) => {
        const k = FILTER_KINDS[kind];
        return (
          <Select
            key={kind}
            allowClear
            showSearch
            optionFilterProp="search"
            placeholder={k.placeholder}
            style={{ minWidth: 190 }}
            loading={!opts}
            value={value[k.param] || undefined}
            onChange={(v) => set(kind, v)}
            options={(opts?.[k.list] || []).map((o) => ({
              value: o.value,
              label: o.sub ? `${o.label} · ${o.sub}` : o.label,
              search: `${o.label} ${o.sub || ""}`,
            }))}
          />
        );
      })}
      {count > 1 ? (
        <Button type="link" danger size="small" onClick={() => onChange({})}>
          Clear all
        </Button>
      ) : null}
    </div>
  );
};
