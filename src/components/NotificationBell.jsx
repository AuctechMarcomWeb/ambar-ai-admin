/* eslint-disable prettier/prettier */
import React, { useState, useEffect, useCallback, useContext } from "react";
import { Badge, Drawer, Tabs, Spin, Tag, Avatar, Tooltip } from "antd";
import {
  BellOutlined,
  FileExclamationOutlined,
  DollarOutlined,
  TeamOutlined,
  ReloadOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  HomeOutlined,
  UserOutlined,
  ArrowRightOutlined,
  CloseOutlined,
  SafetyCertificateOutlined,
  AlertOutlined,
} from "@ant-design/icons";
import { getRequest } from "../Helpers";
import { AppContext } from "../Context/AppContext";

// â”€â”€ Dismiss Button (X) on each card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const DismissBtn = ({ onDismiss }) => (
  <div
    onClick={(e) => {
      e.stopPropagation();
      onDismiss();
    }}
    title="Dismiss"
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
    onMouseEnter={(e) =>
      (e.currentTarget.style.background = "rgba(239,68,68,0.15)")
    }
    onMouseLeave={(e) =>
      (e.currentTarget.style.background = "rgba(0,0,0,0.06)")
    }
  >
    <CloseOutlined style={{ fontSize: 10, color: "#6b7280" }} />
  </div>
);

// â”€â”€ Summary Banner â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SummaryBanner = ({ summary, type }) => {
  if (!summary) return null;
  const isOwner = type === "owner";
  const color = isOwner ? "#1677ff" : "#16a34a";
  const bg = isOwner ? "#eff6ff" : "#f0fdf4";
  const border = isOwner ? "#bfdbfe" : "#bbf7d0";
  return (
    <div
      style={{
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 10,
        padding: "10px 14px",
        marginBottom: 10,
      }}
    >
      <div
        style={{
          fontWeight: 700,
          fontSize: 11,
          color,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          marginBottom: 6,
        }}
      >
        {isOwner ? "ðŸ’¸ Owner Payments" : "ðŸ’° Tenant Collections"} â€”{" "}
        {summary.month}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {[
          { label: "Due", value: summary.grandTotalDue, color: "#374151" },
          { label: "Paid", value: summary.grandTotalPaid, color: "#16a34a" },
          {
            label: "Pending",
            value: summary.grandTotalPending,
            color: "#dc2626",
          },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              flex: 1,
              minWidth: 80,
              background: "#fff",
              borderRadius: 8,
              padding: "6px 10px",
              textAlign: "center",
              border: "1px solid #f1f5f9",
            }}
          >
            <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 2 }}>
              {item.label}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: item.color }}>
              AED {Number(item.value || 0).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// â”€â”€ Staff Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const StaffCard = ({ item, onDismiss }) => {
  const expired = item.alertType === "Expired";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 10,
        marginBottom: 8,
        background: expired ? "#fff1f0" : "#fffbeb",
        border: `1px solid ${expired ? "#fca5a5" : "#fde68a"}`,
      }}
    >
      <Avatar
        size={34}
        style={{
          background: expired ? "#fee2e2" : "#fef3c7",
          color: expired ? "#dc2626" : "#d97706",
          fontSize: 15,
          flexShrink: 0,
        }}
      >
        {expired ? <WarningOutlined /> : <ClockCircleOutlined />}
      </Avatar>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              fontWeight: 600,
              fontSize: 13,
              color: "#111827",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.staffName}
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              flexShrink: 0,
            }}
          >
            <Tag
              color={expired ? "error" : "warning"}
              style={{ fontSize: 10, margin: 0, borderRadius: 20 }}
            >
              {expired ? "Expired" : `${item.daysRemaining}d left`}
            </Tag>
            <DismissBtn onDismiss={onDismiss} />
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 3 }}>
          <FileExclamationOutlined style={{ marginRight: 4 }} />
          <b>{item.documentType}</b>
          {item.designation ? (
            <span style={{ color: "#9ca3af" }}> Â· {item.designation}</span>
          ) : null}
        </div>
        <div
          style={{
            fontSize: 11,
            color: expired ? "#dc2626" : "#b45309",
            marginTop: 2,
          }}
        >
          Expires: {item.expiryDate}
        </div>
      </div>
    </div>
  );
};

// â”€â”€ Owner Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const OwnerCard = ({ item, onDismiss }) => {
  const today = item.daysUntilDue === 0;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 10,
        marginBottom: 8,
        background: today ? "#fff1f0" : "#eff6ff",
        border: `1px solid ${today ? "#fca5a5" : "#bfdbfe"}`,
      }}
    >
      <Avatar
        size={34}
        style={{
          background: today ? "#fee2e2" : "#dbeafe",
          color: today ? "#dc2626" : "#1d4ed8",
          fontSize: 15,
          flexShrink: 0,
        }}
      >
        <UserOutlined />
      </Avatar>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              fontWeight: 600,
              fontSize: 13,
              color: "#111827",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.ownerName}
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              flexShrink: 0,
            }}
          >
            <Tag
              color={today ? "error" : "processing"}
              style={{ fontSize: 10, margin: 0, borderRadius: 20 }}
            >
              {today ? "Due Today" : `In ${item.daysUntilDue}d`}
            </Tag>
            <DismissBtn onDismiss={onDismiss} />
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 3 }}>
          <HomeOutlined style={{ marginRight: 4 }} />
          {item.campName}
          <span style={{ color: "#9ca3af" }}>
            {" "}
            Â· Inst #{item.installmentNo}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 4,
          }}
        >
          <span style={{ fontSize: 11, color: "#6b7280" }}>
            Due: {item.dueDate}
          </span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#1d4ed8" }}>
            AED {Number(item.balanceAmount).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

// â”€â”€ Tenant Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TenantCard = ({ item, onDismiss }) => {
  const today = item.daysUntilDue === 0;
  const partial = item.installmentStatus === "Partial";
  const overdue = item.installmentStatus === "Overdue";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 10,
        marginBottom: 8,
        background: today ? "#fff1f0" : "#f0fdf4",
        border: `1px solid ${today ? "#fca5a5" : "#86efac"}`,
      }}
    >
      <Avatar
        size={34}
        style={{
          background: today ? "#fee2e2" : "#dcfce7",
          color: today ? "#dc2626" : "#16a34a",
          fontSize: 15,
          flexShrink: 0,
        }}
      >
        <TeamOutlined />
      </Avatar>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              fontWeight: 600,
              fontSize: 13,
              color: "#111827",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.tenantName}
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              flexShrink: 0,
            }}
          >
            {partial && (
              <Tag
                color="orange"
                style={{ fontSize: 10, margin: 0, borderRadius: 20 }}
              >
                Partial
              </Tag>
            )}
            <Tag
              color={
                overdue
                  ? "red"
                  : partial
                    ? "orange"
                    : today
                      ? "error"
                      : "success"
              }
              style={{ fontSize: 10, margin: 0, borderRadius: 20 }}
            >
              {overdue
                ? "Overdue"
                : today
                  ? "Due Today"
                  : `In ${item.daysUntilDue}d`}
            </Tag>
            <DismissBtn onDismiss={onDismiss} />
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 3 }}>
          <HomeOutlined style={{ marginRight: 4 }} />
          {item.campName}
          <span style={{ color: "#9ca3af" }}>
            {" "}
            Â· {item.contractCode} Â· Inst #{item.installmentNo}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 4,
          }}
        >
          <span style={{ fontSize: 11, color: "#6b7280" }}>
            Due: {item.dueDate}
          </span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#16a34a" }}>
            AED {Number(item.balanceAmount).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

// â”€â”€ Company Asset Alert Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AssetCard = ({ item, onDismiss }) => {
  const expired = item.alertType === "Expired";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 10,
        marginBottom: 8,
        background: expired ? "#fdf4ff" : "#f5f3ff",
        border: `1px solid ${expired ? "#e879f9" : "#c4b5fd"}`,
      }}
    >
      <Avatar
        size={34}
        style={{
          background: expired ? "#fce7f3" : "#ede9fe",
          color: expired ? "#a21caf" : "#7c3aed",
          fontSize: 15,
          flexShrink: 0,
        }}
      >
        {expired ? <WarningOutlined /> : <SafetyCertificateOutlined />}
      </Avatar>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              fontWeight: 600,
              fontSize: 13,
              color: "#111827",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {item.documentName || item.assetType}
          </span>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              flexShrink: 0,
            }}
          >
            <Tag
              color={expired ? "error" : "purple"}
              style={{ fontSize: 10, margin: 0, borderRadius: 20 }}
            >
              {expired ? "Expired" : `${item.daysRemaining}d left`}
            </Tag>
            <DismissBtn onDismiss={onDismiss} />
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 3 }}>
          <SafetyCertificateOutlined style={{ marginRight: 4 }} />
          <b>{item.assetType}</b>
          {item.companyName ? (
            <span style={{ color: "#9ca3af" }}> Â· {item.companyName}</span>
          ) : null}
          <span style={{ fontSize: 11, color: "#6b7280", marginLeft: 4 }}>
            ({item.assetCode})
          </span>
        </div>
        <div
          style={{
            fontSize: 11,
            color: expired ? "#a21caf" : "#6d28d9",
            marginTop: 2,
          }}
        >
          Expires: {item.expiryDate}
        </div>
      </div>
    </div>
  );
};

// â”€â”€ Task Alert Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TaskAlertCard = ({ item, onDismiss }) => {
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "Complete":
        return {
          bg: "#f0fdf4",
          border: "#86efac",
          text: "#16a34a",
          icon: "âœ“",
        };
      case "Partial":
        return {
          bg: "#fffbeb",
          border: "#fcd34d",
          text: "#d97706",
          icon: "â—",
        };
      case "Running":
        return {
          bg: "#ecf0ff",
          border: "#a5b4fc",
          text: "#0277bd",
          icon: "âŠ™",
        };
      case "Cancel":
      default:
        return {
          bg: "#fef2f2",
          border: "#fca5a5",
          text: "#dc2626",
          icon: "âœ•",
        };
    }
  };

  const statusColors = getStatusBadgeColor(item.taskStatus);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 10,
        marginBottom: 8,
        background: statusColors.bg,
        border: `1px solid ${statusColors.border}`,
      }}
    >
      <Avatar
        size={34}
        style={{
          background: statusColors.border,
          color: statusColors.text,
          fontSize: 16,
          flexShrink: 0,
          fontWeight: "bold",
        }}
      >
        {statusColors.icon}
      </Avatar>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 8,
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 12, color: "#1f2937" }}>
              {item.taskTitle}
            </div>
            <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>
              {item.taskDescription}
            </div>
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 6,
                fontSize: 10,
                color: "#9ca3af",
              }}
            >
              <span>
                ðŸ“…{" "}
                {item.taskDate
                  ? new Date(item.taskDate).toLocaleDateString()
                  : "â€”"}
              </span>
              <span>ðŸ‘¤ {item.assignPersonName || "â€”"}</span>
            </div>
          </div>
          <DismissBtn onDismiss={onDismiss} />
        </div>
      </div>
    </div>
  );
};

// â”€â”€ All Clear State â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AllClear = ({ text }) => (
  <div style={{ textAlign: "center", padding: "28px 0" }}>
    <CheckCircleOutlined
      style={{
        fontSize: 34,
        color: "#86efac",
        display: "block",
        marginBottom: 8,
      }}
    />
    <span style={{ color: "#6b7280", fontSize: 13 }}>{text}</span>
  </div>
);

// â”€â”€ Tab Label â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const TabLabel = ({ icon, label, shortLabel = label, count, badgeColor }) => (
  <span className="notification-tab-label">
    {icon}
    <span className="notification-tab-label-text notification-tab-label-full">
      {label}
    </span>
    <span className="notification-tab-label-text notification-tab-label-short">
      {shortLabel}
    </span>
    {count > 0 && (
      <span
        className="notification-tab-count"
        style={{
          background: badgeColor,
        }}
      >
        {count}
      </span>
    )}
  </span>
);

// â”€â”€ Main â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const NotificationBell = ({ alertAccess = {} }) => {
  const canShowStaff = alertAccess.staff !== false;
  const canShowOwner = alertAccess.owner !== false;
  const canShowTenant = alertAccess.tenant !== false;
  const canShowAsset = alertAccess.asset !== false;
  const canShowTaskAlert = alertAccess.taskAlert !== false;
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [staffAlerts, setStaffAlerts] = useState([]);
  const [ownerAlerts, setOwnerAlerts] = useState([]);
  const [tenantAlerts, setTenantAlerts] = useState([]);
  const [assetAlerts, setAssetAlerts] = useState([]);
  const [taskAlerts, setTaskAlerts] = useState([]);
  const [ownerSummary, setOwnerSummary] = useState(null);
  const [tenantSummary, setTenantSummary] = useState(null);

  // Dismissed alert keys â€” reset on every fresh fetch
  const [dismissedStaff, setDismissedStaff] = useState(new Set());
  const [dismissedOwner, setDismissedOwner] = useState(new Set());
  const [dismissedTenant, setDismissedTenant] = useState(new Set());
  const [dismissedAsset, setDismissedAsset] = useState(new Set());
  const [dismissedTaskAlert, setDismissedTaskAlert] = useState(new Set());
  const { user } = useContext(AppContext);

  const isTenantLogin =
    String(user?.role || "")
      .trim()
      .toLowerCase() === "tenant";

  const tenantId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;
  const fetchAll = async () => {
    setLoading(true);

    // STEP 1: AlertTime API se days fetch karo
    const days = { tenant: 7, owner: 7, company: 30, staff: 30 };
    try {
      const timeRes = await getRequest("AlertTime?PageNumber=1&PageSize=100");
      if (timeRes?.data?.success && Array.isArray(timeRes.data.data)) {
        const nameMap = {
          "Tenant Collection": "tenant",
          "Owner Payment": "owner",
          "Company Asset": "company",
          "Staff Document": "staff",
        };
        timeRes.data.data.forEach((item) => {
          const key = nameMap[item.alertName];
          if (key && item.status === "Active" && item.days > 0)
            days[key] = item.days;
        });
      }
    } catch (e) {
      console.error("AlertTime fetch error:", e);
    }

    // STEP 2: Un days ko alert APIs mein use karo
    try {
      if (canShowStaff) {
        const res = await getRequest(
          `dashboard/staff-expiry-alerts?daysAhead=${days.staff}`,
        );
        setStaffAlerts(res?.data?.data?.alerts || []);
      }

      if (canShowOwner) {
        const owner = await getRequest(
          `dashboard/owner-payment-alerts?daysAhead=${days.owner}`,
        );
        setOwnerAlerts(owner?.data?.data?.alerts || []);

        const summary = await getRequest("dashboard/owner-month-summary");
        setOwnerSummary(summary?.data?.data || null);
      }

      if (canShowTenant) {
        const url = isTenantLogin
          ? `dashboard/tenant-payment-alerts?tenantId=${tenantId}&daysAhead=${days.tenant}`
          : `dashboard/tenant-payment-alerts?daysAhead=${days.tenant}`;

        const tenant = await getRequest(url);
        setTenantAlerts(tenant?.data?.data?.alerts || []);

        const summaryUrl = isTenantLogin
          ? `dashboard/tenant-month-summary?tenantId=${tenantId}`
          : "dashboard/tenant-month-summary";

        const summary = await getRequest(summaryUrl);
        setTenantSummary(summary?.data?.data || null);
      }
      if (canShowAsset) {
        const asset = await getRequest(
          `dashboard/company-asset-alerts?daysAhead=${days.company}`,
        );
        setAssetAlerts(asset?.data?.data?.alerts || []);
      }

      if (canShowTaskAlert) {
        // Super Admin sees all alerts, others see only assigned to them
        const isSuperAdmin =
          String(user?.role || "")
            .trim()
            .toLowerCase() === "superadmin";
        const sourceId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;
        const url = isSuperAdmin
          ? "TaskAlert/alerts"
          : `TaskAlert/alerts?assignPersonId=${sourceId || ""}`;
        const response = await getRequest(url);
        setTaskAlerts(response?.data?.data || []);
      }

      setDismissedStaff(new Set());
      setDismissedOwner(new Set());
      setDismissedTenant(new Set());
      setDismissedAsset(new Set());
      setDismissedTaskAlert(new Set());
    } catch (e) {
      console.error("Notification error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();

    const interval = setInterval(fetchAll, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  // Visible (not dismissed) lists
  const visibleStaff = staffAlerts.filter((_, i) => !dismissedStaff.has(i));
  const visibleOwner = ownerAlerts.filter((_, i) => !dismissedOwner.has(i));
  const visibleTenant = tenantAlerts.filter((_, i) => !dismissedTenant.has(i));
  const visibleAsset = assetAlerts.filter((_, i) => !dismissedAsset.has(i));
  const visibleTaskAlert = taskAlerts.filter(
    (_, i) => !dismissedTaskAlert.has(i),
  );

  const expiredCount = visibleStaff.filter(
    (x) => x.alertType === "Expired",
  ).length;
  const expiredAssetCount = visibleAsset.filter(
    (x) => x.alertType === "Expired",
  ).length;
  const totalBadge =
    visibleStaff.length +
    visibleOwner.length +
    visibleTenant.length +
    visibleAsset.length +
    visibleTaskAlert.length;
  const bellColor =
    expiredCount > 0 || expiredAssetCount > 0
      ? "#ef4444"
      : totalBadge > 0
        ? "#f59e0b"
        : "#9ca3af";

  // Dismiss helpers
  const dismissStaff = (i) =>
    setDismissedStaff((prev) => new Set([...prev, i]));
  const dismissOwner = (i) =>
    setDismissedOwner((prev) => new Set([...prev, i]));
  const dismissTenant = (i) =>
    setDismissedTenant((prev) => new Set([...prev, i]));
  const dismissAsset = (i) =>
    setDismissedAsset((prev) => new Set([...prev, i]));
  const dismissTaskAlert = (i) =>
    setDismissedTaskAlert((prev) => new Set([...prev, i]));

  const tabItems = [
    canShowStaff && {
      key: "staff",
      label: (
        <TabLabel
          icon={<FileExclamationOutlined />}
          label="Staff Docs"
          shortLabel="Staff"
          count={visibleStaff.length}
          badgeColor={expiredCount > 0 ? "#ef4444" : "#f59e0b"}
        />
      ),
      children: (
        <div style={{ padding: "0 2px" }}>
          {visibleStaff.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: 6,
                marginBottom: 10,
                flexWrap: "wrap",
              }}
            >
              {expiredCount > 0 && (
                <Tag color="error" icon={<WarningOutlined />}>
                  {expiredCount} Expired
                </Tag>
              )}
              {visibleStaff.length - expiredCount > 0 && (
                <Tag color="warning" icon={<ClockCircleOutlined />}>
                  {visibleStaff.length - expiredCount} Expiring Soon
                </Tag>
              )}
            </div>
          )}
          {visibleStaff.length === 0 ? (
            <AllClear text="All staff documents are up to date" />
          ) : (
            staffAlerts.map((item, i) =>
              dismissedStaff.has(i) ? null : (
                <StaffCard
                  key={i}
                  item={item}
                  onDismiss={() => dismissStaff(i)}
                />
              ),
            )
          )}
        </div>
      ),
    },
    canShowOwner && {
      key: "owner",
      label: (
        <TabLabel
          icon={<DollarOutlined />}
          label="Owner Pay"
          shortLabel="Owner"
          count={visibleOwner.length}
          badgeColor="#1d4ed8"
        />
      ),
      children: (
        <div style={{ padding: "0 2px" }}>
          <SummaryBanner summary={ownerSummary} type="owner" />
          {visibleOwner.length === 0 ? (
            <AllClear text="No owner payments due in next 2 days" />
          ) : (
            <>
              <div
                style={{
                  fontSize: 11,
                  color: "#6b7280",
                  marginBottom: 8,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Upcoming in 2 days <ArrowRightOutlined />
              </div>
              {ownerAlerts.map((item, i) =>
                dismissedOwner.has(i) ? null : (
                  <OwnerCard
                    key={i}
                    item={item}
                    onDismiss={() => dismissOwner(i)}
                  />
                ),
              )}
            </>
          )}
        </div>
      ),
    },
    canShowTenant && {
      key: "tenant",
      label: (
        <TabLabel
          icon={<TeamOutlined />}
          label="Tenant Collect"
          shortLabel="Tenant"
          count={visibleTenant.length}
          badgeColor="#16a34a"
        />
      ),
      children: (
        <div style={{ padding: "0 2px" }}>
          <SummaryBanner summary={tenantSummary} type="tenant" />
          {visibleTenant.length === 0 ? (
            <AllClear text="No tenant collections due in next 2 days" />
          ) : (
            <>
              <div
                style={{
                  fontSize: 11,
                  color: "#6b7280",
                  marginBottom: 8,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Collect in 2 days <ArrowRightOutlined />
              </div>
              {tenantAlerts.map((item, i) =>
                dismissedTenant.has(i) ? null : (
                  <TenantCard
                    key={i}
                    item={item}
                    onDismiss={() => dismissTenant(i)}
                  />
                ),
              )}
            </>
          )}
        </div>
      ),
    },
    canShowAsset && {
      key: "asset",
      label: (
        <TabLabel
          icon={<SafetyCertificateOutlined />}
          label="Company Assets"
          shortLabel="Assets"
          count={visibleAsset.length}
          badgeColor={expiredAssetCount > 0 ? "#ef4444" : "#7c3aed"}
        />
      ),
      children: (
        <div style={{ padding: "0 2px" }}>
          {visibleAsset.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: 6,
                marginBottom: 10,
                flexWrap: "wrap",
              }}
            >
              {expiredAssetCount > 0 && (
                <Tag color="error" icon={<WarningOutlined />}>
                  {expiredAssetCount} Expired
                </Tag>
              )}
              {visibleAsset.length - expiredAssetCount > 0 && (
                <Tag color="purple" icon={<ClockCircleOutlined />}>
                  {visibleAsset.length - expiredAssetCount} Expiring Soon
                </Tag>
              )}
            </div>
          )}
          {visibleAsset.length === 0 ? (
            <AllClear text="All company assets are valid" />
          ) : (
            assetAlerts.map((item, i) =>
              dismissedAsset.has(i) ? null : (
                <AssetCard
                  key={i}
                  item={item}
                  onDismiss={() => dismissAsset(i)}
                />
              ),
            )
          )}
        </div>
      ),
    },
    canShowTaskAlert && {
      key: "taskalert",
      label: (
        <TabLabel
          icon={<AlertOutlined />}
          label="Your Alerts"
          shortLabel=""
          count={visibleTaskAlert.length}
          badgeColor="#f59e0b"
        />
      ),
      children: (
        <div style={{ padding: "0 2px" }}>
          {visibleTaskAlert.length === 0 ? (
            <AllClear text="No task alerts assigned" />
          ) : (
            <>
              <div
                style={{
                  fontSize: 11,
                  color: "#6b7280",
                  marginBottom: 8,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Your Alerts
              </div>
              {taskAlerts.map((item, i) =>
                dismissedTaskAlert.has(i) ? null : (
                  <TaskAlertCard
                    key={i}
                    item={item}
                    onDismiss={() => dismissTaskAlert(i)}
                  />
                ),
              )}
            </>
          )}
        </div>
      ),
    },
  ].filter(Boolean);

  if (tabItems.length === 0) return null;

  return (
    <>
      {/* Bell */}
      <Tooltip title="Notifications" placement="bottom">
        <div
          onClick={() => {
            setOpen(true);
            fetchAll();
          }}
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 40,
            height: 40,
            borderRadius: 12,
            background:
              totalBadge > 0
                ? expiredCount > 0
                  ? "#fff1f0"
                  : "#fffbeb"
                : "#f9fafb",
            border: `1.5px solid ${totalBadge > 0 ? (expiredCount > 0 ? "#fca5a5" : "#fde68a") : "#e5e7eb"}`,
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  flexShrink: 0,
                  background:
                    "linear-gradient(135deg, #1e3a5f 0%, #2d5a8e 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <BellOutlined style={{ color: "#f59e0b", fontSize: 18 }} />
              </div>
              <div>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 15,
                    color: "#111827",
                    lineHeight: 1.2,
                  }}
                >
                  Notifications
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>
                  {totalBadge > 0
                    ? `${totalBadge} alert${totalBadge > 1 ? "s" : ""} require attention`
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
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#fee2e2")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#fff1f0")
                  }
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
        width="min(420px, 100vw)"
        rootClassName="notification-drawer"
        styles={{
          header: {
            borderBottom: "1px solid #f1f5f9",
            padding: "14px 16px",
            background: "#fff",
          },
          body: { padding: "16px", background: "#f8fafc" },
          mask: { backdropFilter: "blur(2px)" },
        }}
        closeIcon={null}
      >
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <Spin size="large" />
            <div style={{ marginTop: 12, color: "#6b7280", fontSize: 13 }}>
              Loading alerts...
            </div>
          </div>
        ) : (
          <Tabs
            className="notification-tabs"
            items={tabItems}
            defaultActiveKey={tabItems[0]?.key}
            size="small"
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: "8px 8px 0",
            }}
            tabBarStyle={{ marginBottom: 10 }}
          />
        )}
      </Drawer>
    </>
  );
};

export default NotificationBell;
