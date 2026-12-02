/* eslint-disable prettier/prettier */
// ============================================================
// NOTIFICATION BELL - as per Amber AI proposal Section 8
// (Central Monitoring, Alerts & Escalation) + 7.4 Expiry reminders
// Dummy data (API removed). Channels: In-app, Email, Push.
// ============================================================
import React, { useMemo, useState } from "react";
import { Badge, Drawer, Tabs, Spin, Tag, Tooltip, message } from "antd";
import {
  BellOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
  CloseOutlined,
  CarOutlined,
  SafetyCertificateOutlined,
  CheckSquareOutlined,
  ToolOutlined,
  AlertOutlined,
  MailOutlined,
  MobileOutlined,
  DesktopOutlined,
  UserOutlined,
  RiseOutlined,
  ClockCircleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

// ========== DUMMY NOTIFICATIONS (Section 8.1 events) ==========
// status: Open | Acknowledged | Assigned | Escalated | Resolved  (8.4 lifecycle)
const NOTIFICATIONS = [
  // ---- Transport & Vehicle ----
  {
    id: "ALT-0004", category: "transport", priority: "High",
    event: "Delivery Delay", title: "Trip TRIP-0003 delayed > 24 hours",
    detail: "MH12 GH 3456 (Pune → Lucknow) - Highway blocked near Kanpur",
    ref: "TRIP-0003", to: "/transport/trip", time: "2026-12-01 12:00",
    responsible: "Rahul Sharma", escalation: "Level 2 - HOD", status: "Escalated",
    channels: ["In-App", "Email", "Push"],
  },
  {
    id: "ALT-0001", category: "transport", priority: "High",
    event: "Loading / Unloading Delay", title: "Loading started 50 min late at Bay 2",
    detail: "HR26 CD 5678 - Forklift breakdown (Maintenance)",
    ref: "LU-0002", to: "/transport/loading-unloading", time: "2026-12-01 10:05",
    responsible: "Amit Kumar", escalation: "Level 1 - Reporting Senior", status: "Acknowledged",
    channels: ["In-App", "Push"],
  },
  {
    id: "ALT-0006", category: "transport", priority: "Medium",
    event: "Excessive Gate Waiting", title: "Vehicle waiting at gate for 3h 25m",
    detail: "HR26 CD 5678 - Gate-in 09:05, loading not completed",
    ref: "GE-0002", to: "/transport/gate-entry", time: "2026-12-01 12:30",
    responsible: "Suresh Yadav", escalation: "Level 0 - Employee", status: "Open",
    channels: ["In-App", "Push"],
  },
  {
    id: "ALT-0007", category: "transport", priority: "High",
    event: "Overdue Vehicle Return", title: "MH12 GH 3456 not returned",
    detail: "Expected return 30 Nov 20:00 - trip still on route",
    ref: "VR-0002", to: "/transport/vehicle-return", time: "2026-11-30 20:30",
    responsible: "Rahul Sharma", escalation: "Level 1 - Reporting Senior", status: "Open",
    channels: ["In-App", "Email", "Push"],
  },
  {
    id: "ALT-0002", category: "transport", priority: "Medium",
    event: "Missing POD", title: "Signed POD not uploaded (72 hrs)",
    detail: "TRIP-0004 - Reliance Retail Ltd delivered on 27 Nov",
    ref: "TRIP-0004", to: "/transport/pod", time: "2026-11-30 12:10",
    responsible: "Amit Kumar", escalation: "Level 0 - Employee", status: "Assigned",
    channels: ["In-App", "Email"],
  },
  {
    id: "ALT-0005", category: "transport", priority: "Low",
    event: "Pending Expense Approval", title: "Transport expenses awaiting approval",
    detail: "TEX-0002 Toll ₹1,180 · TEX-0003 Transporter bill ₹46,500 (possible duplicate)",
    ref: "TEX-0002", to: "/transport/expenses", time: "2026-11-30 18:00",
    responsible: "Rahul Sharma", escalation: "Level 0 - Employee", status: "Open",
    channels: ["In-App", "Email"],
  },
  {
    id: "ALT-0008", category: "transport", priority: "Medium",
    event: "Dispatch Delay", title: "Dispatch DSP-0001 not released on time",
    detail: "Planned 01 Dec 12:00 - release authorisation pending",
    ref: "DSP-0001", to: "/transport/dispatch", time: "2026-12-01 12:15",
    responsible: "Amit Kumar", escalation: "Level 0 - Employee", status: "Open",
    channels: ["In-App", "Push"],
  },

  // ---- Compliance & Expiry (7.4 reminder schedule) ----
  {
    id: "ALT-0003", category: "compliance", priority: "Critical",
    event: "Document Expired", title: "PUC of HR26 CD 5678 expired",
    detail: "Expired on 28 Nov · Overdue reminder - daily · Renewal pending",
    ref: "CDOC-0004", to: "/compliance/documents", time: "2026-12-01 09:00",
    responsible: "Rahul Sharma", escalation: "Level 3 - Director", status: "Escalated",
    reminder: "Overdue", directors: true,
    channels: ["In-App", "Email", "Push"],
  },
  {
    id: "ALT-0009", category: "compliance", priority: "High",
    event: "Document Expiring", title: "Fitness certificate expires in 5 days",
    detail: "DL01 EF 9012 · Expiry 06 Dec · Application submitted",
    ref: "CDOC-0005", to: "/compliance/documents", time: "2026-12-01 14:00",
    responsible: "Rahul Sharma", escalation: "Level 1 - Reporting Senior", status: "Open",
    reminder: "Within 7 days - twice daily", directors: true,
    channels: ["In-App", "Email", "Push"],
  },
  {
    id: "ALT-0010", category: "compliance", priority: "Medium",
    event: "Document Expiring", title: "Vehicle insurance expires in 19 days",
    detail: "UP16 AB 1234 · Expiry 20 Dec · Renewal pending",
    ref: "CDOC-0001", to: "/compliance/documents", time: "2026-11-30 09:00",
    responsible: "Rahul Sharma", escalation: "Level 0 - Employee", status: "Open",
    reminder: "Within 30 days - every 2 days", directors: true,
    channels: ["In-App", "Email"],
  },
  {
    id: "ALT-0011", category: "compliance", priority: "Medium",
    event: "Renewal Awaiting Approval", title: "Factory Licence renewal - inspection on 05 Dec",
    detail: "Expiry 31 Dec · Applied ≠ renewed until verified",
    ref: "REN-0001", to: "/compliance/renewals", time: "2026-11-30 09:00",
    responsible: "Neha Singh", escalation: "Level 0 - Employee", status: "Acknowledged",
    reminder: "Within 30 days - every 2 days", directors: true,
    channels: ["In-App", "Email"],
  },

  // ---- Tasks & Work ----
  {
    id: "ALT-0012", category: "tasks", priority: "Critical",
    event: "Overdue Employee Task", title: "TSK-0002 overdue - Follow up delayed trip",
    detail: "Deadline 01 Dec · Assigned to Amit Kumar",
    ref: "TSK-0002", to: "/work/tasks", time: "2026-12-02 09:00",
    responsible: "Amit Kumar", escalation: "Level 1 - Reporting Senior", status: "Open",
    channels: ["In-App", "Push"],
  },
  {
    id: "ALT-0013", category: "tasks", priority: "Medium",
    event: "Deadline Extension Request", title: "Extension requested for TSK-0001",
    detail: "PUC renewal: 05 Dec → 08 Dec · Reason: centre slot on 7th",
    ref: "DER-0001", to: "/work/deadline-extensions", time: "2026-12-01 16:40",
    responsible: "Rajesh Agarwal", escalation: "Level 0 - Employee", status: "Open",
    channels: ["In-App", "Email"],
  },
  {
    id: "ALT-0014", category: "tasks", priority: "Low",
    event: "Missing Operational Update", title: "No trip update from TRIP-0003 for 18 hrs",
    detail: "Last update 29 Nov 18:00 via manual entry",
    ref: "TRIP-0003", to: "/transport/trip", time: "2026-11-30 12:00",
    responsible: "Pappu Singh", escalation: "Level 1 - Reporting Senior", status: "Assigned",
    channels: ["In-App", "Push"],
  },

  // ---- Maintenance, Purchase & Material Outward ----
  {
    id: "ALT-0015", category: "purchase", priority: "High",
    event: "Overdue Purchase / Delivery", title: "PO-0003 delivery overdue",
    detail: "DG annual service - Power Electricals, expected 28 Nov",
    ref: "PO-0003", to: "/purchase/orders", time: "2026-11-29 10:00",
    responsible: "Karan Mehta", escalation: "Level 2 - HOD", status: "Escalated",
    channels: ["In-App", "Email"],
  },
  {
    id: "ALT-0016", category: "purchase", priority: "Medium",
    event: "Pending Maintenance Action", title: "Technical verification pending for PRQ-0002",
    detail: "Printing ink Cyan 20 LTR - stock partially available",
    ref: "PRQ-0002", to: "/purchase/requests", time: "2026-11-30 11:00",
    responsible: "Neha Singh", escalation: "Level 0 - Employee", status: "Open",
    channels: ["In-App"],
  },
  {
    id: "ALT-0017", category: "purchase", priority: "High",
    event: "Material Not Returned", title: "Gear Box Assembly x2 not returned",
    detail: "MO-0002 at Sharma Machine Works · expected 29 Nov · revised 04 Dec",
    ref: "MO-0002", to: "/material-outward/register", time: "2026-11-30 09:00",
    responsible: "Karan Mehta", escalation: "Level 1 - Reporting Senior", status: "Open",
    channels: ["In-App", "Email"],
  },
  {
    id: "ALT-0018", category: "transport", priority: "Low",
    event: "Pending Expense Approval", title: "Diesel expense approved - alert resolved",
    detail: "TEX-0001 Diesel ₹9,450 approved by Rajesh Agarwal",
    ref: "TEX-0001", to: "/transport/expenses", time: "2026-12-01 09:15",
    responsible: "Rahul Sharma", escalation: "Level 0 - Employee", status: "Resolved",
    channels: ["In-App"],
  },
];

const CATEGORIES = [
  { key: "all", label: "All", short: "All", icon: <BellOutlined /> },
  { key: "transport", label: "Transport", short: "Trans", icon: <CarOutlined /> },
  { key: "compliance", label: "Compliance", short: "Comp", icon: <SafetyCertificateOutlined /> },
  { key: "tasks", label: "Tasks", short: "Tasks", icon: <CheckSquareOutlined /> },
  { key: "purchase", label: "Maint. & Outward", short: "M&O", icon: <ToolOutlined /> },
];

const PRIORITY = {
  Critical: { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
  High: { color: "#ea580c", bg: "#fff7ed", border: "#fed7aa" },
  Medium: { color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
  Low: { color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
};

const STATUS_COLOR = {
  Open: "red",
  Acknowledged: "gold",
  Assigned: "blue",
  Escalated: "volcano",
  Resolved: "green",
};

const CHANNEL_ICON = {
  "In-App": <DesktopOutlined />,
  Email: <MailOutlined />,
  Push: <MobileOutlined />,
};

const isActive = (n) => n.status !== "Resolved";

// ---------- Dismiss Button (X) on each card ----------
const DismissBtn = ({ onDismiss }) => (
  <div
    onClick={(e) => {
      e.stopPropagation();
      onDismiss();
    }}
    title="Hide from list"
    style={{
      cursor: "pointer",
      flexShrink: 0,
      width: 22,
      height: 22,
      borderRadius: 6,
      background: "rgba(0,0,0,0.06)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "background 0.15s",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.15)")}
    onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(0,0,0,0.06)")}
  >
    <CloseOutlined style={{ fontSize: 10, color: "#6b7280" }} />
  </div>
);

// ---------- Summary Banner ----------
const SummaryBanner = ({ items }) => {
  const active = items.filter(isActive);
  const stats = [
    { label: "Critical", value: active.filter((n) => n.priority === "Critical").length, color: "#dc2626" },
    { label: "Escalated", value: active.filter((n) => n.status === "Escalated").length, color: "#ea580c" },
    { label: "Open", value: active.filter((n) => n.status === "Open").length, color: "#d97706" },
    { label: "Resolved", value: items.filter((n) => !isActive(n)).length, color: "#16a34a" },
  ];
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 8,
        marginBottom: 12,
      }}
    >
      {stats.map((s) => (
        <div
          key={s.label}
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 10,
            padding: "8px 6px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 800, color: s.color, lineHeight: 1.1 }}>
            {s.value}
          </div>
          <div style={{ fontSize: 10.5, color: "#6b7280", fontWeight: 600 }}>{s.label}</div>
        </div>
      ))}
    </div>
  );
};

// ---------- Notification Card ----------
const NotificationCard = ({ item, onDismiss, onAcknowledge, onOpen }) => {
  const p = PRIORITY[item.priority];
  const resolved = !isActive(item);
  return (
    <div
      style={{
        position: "relative",
        background: resolved ? "#f9fafb" : p.bg,
        border: `1px solid ${resolved ? "#e5e7eb" : p.border}`,
        borderLeft: `4px solid ${resolved ? "#86efac" : p.color}`,
        borderRadius: 10,
        padding: "10px 12px",
        marginBottom: 10,
        opacity: resolved ? 0.75 : 1,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <span style={{ fontSize: 10.5, fontWeight: 700, color: p.color, textTransform: "uppercase" }}>
              {item.priority}
            </span>
            <span style={{ fontSize: 10.5, color: "#6b7280" }}>· {item.event}</span>
          </div>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#111827", lineHeight: 1.3 }}>
            {item.title}
          </div>
          <div style={{ fontSize: 12, color: "#4b5563", marginTop: 3 }}>{item.detail}</div>
        </div>
        <DismissBtn onDismiss={onDismiss} />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8, alignItems: "center" }}>
        <Tag color={STATUS_COLOR[item.status]} style={{ margin: 0, borderRadius: 999, fontSize: 11 }}>
          {item.status}
        </Tag>
        <Tag style={{ margin: 0, borderRadius: 999, fontSize: 11 }}>
          <RiseOutlined /> {item.escalation}
        </Tag>
        {item.reminder && (
          <Tag color="purple" style={{ margin: 0, borderRadius: 999, fontSize: 11 }}>
            <ClockCircleOutlined /> {item.reminder}
          </Tag>
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 8,
          fontSize: 11,
          color: "#6b7280",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        <span>
          <UserOutlined /> {item.responsible}
          {item.directors && " · + Senior & 3 Directors"} · {item.time}
        </span>
        <span style={{ display: "flex", gap: 6 }}>
          {item.channels.map((c) => (
            <Tooltip key={c} title={`Sent via ${c}`}>
              <span style={{ color: "#9ca3af" }}>{CHANNEL_ICON[c]}</span>
            </Tooltip>
          ))}
        </span>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        {item.status === "Open" && (
          <div
            onClick={onAcknowledge}
            style={{
              cursor: "pointer",
              padding: "4px 10px",
              borderRadius: 8,
              background: "#fff",
              border: "1px solid #e5e7eb",
              fontSize: 12,
              fontWeight: 600,
              color: "#374151",
            }}
          >
            <EyeOutlined /> Acknowledge
          </div>
        )}
        <div
          onClick={onOpen}
          style={{
            cursor: "pointer",
            padding: "4px 10px",
            borderRadius: 8,
            background: "#111827",
            color: "#fff",
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          Open {item.ref} <ArrowRightOutlined style={{ fontSize: 10 }} />
        </div>
      </div>
    </div>
  );
};

// ---------- All Clear State ----------
const AllClear = ({ text }) => (
  <div style={{ textAlign: "center", padding: "28px 0" }}>
    <CheckCircleOutlined style={{ fontSize: 34, color: "#86efac", display: "block", marginBottom: 8 }} />
    <span style={{ color: "#6b7280", fontSize: 13 }}>{text}</span>
  </div>
);

// ---------- Tab Label ----------
const TabLabel = ({ icon, label, shortLabel = label, count, badgeColor }) => (
  <span className="notification-tab-label">
    {icon}
    <span className="notification-tab-label-text notification-tab-label-full">{label}</span>
    <span className="notification-tab-label-text notification-tab-label-short">{shortLabel}</span>
    {count > 0 && (
      <span className="notification-tab-count" style={{ background: badgeColor }}>
        {count}
      </span>
    )}
  </span>
);

// ---------- Main ----------
// eslint-disable-next-line no-unused-vars
const NotificationBell = ({ alertAccess = {} }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState(NOTIFICATIONS);
  const [dismissed, setDismissed] = useState(new Set());

  const visible = useMemo(() => items.filter((n) => !dismissed.has(n.id)), [items, dismissed]);
  const active = visible.filter(isActive);
  const unacknowledged = active.filter((n) => n.status === "Open" || n.status === "Escalated");
  const totalBadge = unacknowledged.length;
  const hasCritical = active.some((n) => n.priority === "Critical");
  const bellColor = totalBadge > 0 ? (hasCritical ? "#dc2626" : "#d97706") : "#6b7280";

  // Dummy refresh (no API)
  const fetchAll = () => {
    setLoading(true);
    setTimeout(() => {
      setDismissed(new Set());
      setLoading(false);
    }, 400);
  };

  const acknowledge = (id) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, status: "Acknowledged" } : n)));
    message.info("Acknowledged - the issue stays open until action is completed and verified");
  };

  const openRecord = (item) => {
    setOpen(false);
    navigate(item.to);
  };

  const renderList = (list, emptyText) => {
    if (!list.length) return <AllClear text={emptyText} />;
    // active first (critical → low), resolved last
    const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    const sorted = [...list].sort(
      (a, b) => Number(!isActive(a)) - Number(!isActive(b)) || order[a.priority] - order[b.priority],
    );
    return sorted.map((item) => (
      <NotificationCard
        key={item.id}
        item={item}
        onDismiss={() => setDismissed((prev) => new Set(prev).add(item.id))}
        onAcknowledge={() => acknowledge(item.id)}
        onOpen={() => openRecord(item)}
      />
    ));
  };

  const tabItems = CATEGORIES.map((cat) => {
    const list = cat.key === "all" ? visible : visible.filter((n) => n.category === cat.key);
    const count = list.filter(isActive).length;
    const critical = list.some((n) => isActive(n) && n.priority === "Critical");
    return {
      key: cat.key,
      label: (
        <TabLabel
          icon={cat.icon}
          label={cat.label}
          shortLabel={cat.short}
          count={count}
          badgeColor={critical ? "#dc2626" : "#d97706"}
        />
      ),
      children: (
        <div style={{ maxHeight: "calc(100vh - 260px)", overflowY: "auto", paddingRight: 2 }}>
          {cat.key === "all" && <SummaryBanner items={visible} />}
          {renderList(list, `No ${cat.label.toLowerCase()} alerts`)}
        </div>
      ),
    };
  });

  return (
    <>
      {/* Bell */}
      <Tooltip title="Notifications" placement="bottom">
        <div
          onClick={() => setOpen(true)}
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 40,
            height: 40,
            borderRadius: 12,
            background: totalBadge > 0 ? (hasCritical ? "#fff1f0" : "#fffbeb") : "#f9fafb",
            border: `1.5px solid ${totalBadge > 0 ? (hasCritical ? "#fca5a5" : "#fde68a") : "#e5e7eb"}`,
            boxShadow: totalBadge > 0 ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
            transition: "all 0.2s",
          }}
        >
          <Badge
            count={totalBadge}
            size="small"
            offset={[2, -3]}
            styles={{
              indicator: {
                background: bellColor,
                boxShadow: "none",
                fontSize: 10,
                fontWeight: 700,
              },
            }}
          >
            <BellOutlined style={{ fontSize: 18, color: bellColor }} />
          </Badge>
        </div>
      </Tooltip>

      {/* Drawer */}
      <Drawer
        title={
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  flexShrink: 0,
                  background: "linear-gradient(135deg, #1e3a5f 0%, #2d5a8e 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <BellOutlined style={{ color: "#f59e0b", fontSize: 18 }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: "#111827", lineHeight: 1.2 }}>
                  Notifications
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>
                  {totalBadge > 0
                    ? `${totalBadge} alert${totalBadge > 1 ? "s" : ""} need attention`
                    : "All clear"}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {/* Refresh */}
              <Tooltip title="Refresh alerts">
                <div
                  onClick={fetchAll}
                  style={{
                    cursor: "pointer",
                    padding: "5px 10px",
                    borderRadius: 8,
                    background: "#f3f4f6",
                    border: "1px solid #e5e7eb",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: 12,
                    color: "#374151",
                  }}
                >
                  <ReloadOutlined spin={loading} style={{ fontSize: 12 }} />
                  Refresh
                </div>
              </Tooltip>
              {/* Close Drawer */}
              <Tooltip title="Close">
                <div
                  onClick={() => setOpen(false)}
                  style={{
                    cursor: "pointer",
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: "#fff1f0",
                    border: "1px solid #fca5a5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#fee2e2")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "#fff1f0")}
                >
                  <CloseOutlined style={{ fontSize: 13, color: "#ef4444" }} />
                </div>
              </Tooltip>
            </div>
          </div>
        }
        placement="right"
        open={open}
        onClose={() => setOpen(false)}
        width="min(440px, 100vw)"
        rootClassName="notification-drawer"
        styles={{
          header: { borderBottom: "1px solid #f1f5f9", padding: "14px 16px", background: "#fff" },
          body: { padding: "16px", background: "#f8fafc" },
          mask: { backdropFilter: "blur(2px)" },
        }}
        closeIcon={null}
        footer={
          <div
            onClick={() => {
              setOpen(false);
              navigate("/monitoring/alerts");
            }}
            style={{
              cursor: "pointer",
              textAlign: "center",
              fontWeight: 600,
              fontSize: 13,
              color: "#d97706",
            }}
          >
            <AlertOutlined /> Open Alert Center <ArrowRightOutlined style={{ fontSize: 11 }} />
          </div>
        }
      >
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <Spin size="large" />
            <div style={{ marginTop: 12, color: "#6b7280", fontSize: 13 }}>Loading alerts...</div>
          </div>
        ) : (
          <Tabs
            className="notification-tabs"
            items={tabItems}
            defaultActiveKey="all"
            size="small"
            style={{ background: "#fff", borderRadius: 12, padding: "8px 8px 0" }}
            tabBarStyle={{ marginBottom: 10 }}
          />
        )}
      </Drawer>
    </>
  );
};

export default NotificationBell;
