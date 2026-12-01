import React, { useEffect, useMemo, useState } from "react";
import { Select, Button, Switch, message, Row, Col, Spin, Collapse } from "antd";
import {
  CheckOutlined,
  FolderOpenOutlined,
  MenuUnfoldOutlined,
  SaveOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { getRequest, patchRequest } from "../../Helpers";

const { Option } = Select;
const { Panel } = Collapse;

const MODULES = [
  {
    key: "dashboard",
    label: "Dashboard",
    items: [
      { key: "dashboard_admin", label: "Admin Dashboard" },
      { key: "dashboard_mis", label: "MIS Dashboard" },
    ],
  },
  {
    key: "masters",
    label: "Masters",
    items: [
      { key: "masters_partner", label: "Partner Master" },
      { key: "masters_owner", label: "Owner Master" },
      { key: "masters_campboss", label: "Camp Boss Master" },
      { key: "masters_floor", label: "Floor Master" },
      { key: "masters_roomstatus", label: "Room Status Master" },
      { key: "masters_paymentmode", label: "Payment Mode Master" },
      { key: "masters_fundpool", label: "Fund Pool Master" },
      // { key: "masters_staff", label: "Staff Master" },
      { key: "masters_role", label: "Role Master" },
      // { key: "masters_designation", label: "Designation Master" },
      // {
      //   key: "masters_taskalert",
      //   label: "Task Alert Master",
      // },
      { key: "masters_accountshead", label: "Accounts Head Master" },
      { key: "masters_otherperson", label: "Other Person Master" },
      // { key: "masters_company", label: "Company Master" },
      // { key: "masters_companyassets", label: "Company Assets Master" },
      { key: "masters_waivermanagement", label: "Waiver Management" },
    ],
  },

  {
    key: "adminHr",
    label: "Admin & HR",
    items: [
      { key: "masters_staff", label: "Staff Master" },
      { key: "masters_company", label: "Company Master" },
      { key: "masters_designation", label: "Designation Master" },
      { key: "masters_companyassets", label: "Company Assets Master" },
      { key: "masters_taskalert", label: "Task Alert Master" },
      {
        key: "Alert Sections",
        label: "Alerts",
        items: [
          { key: "alerts_staff", label: "Staff Document Alerts" },
          { key: "alerts_owner", label: "Owner Payment Alerts" },
          { key: "alerts_tenant", label: "Tenant Collection Alerts" },
          { key: "alerts_companyassets", label: "Company Asset Alerts" },
          { key: "alerts_taskalert", label: "Task Alerts" },
          { key: "notice_alerts", label: "Notice Alerts" },
        ],
      },
    ],
  },

  {
    key: "inventory",
    label: "Inventory",
    items: [
      { key: "inventory_camp", label: "Camp Master" },
      { key: "inventory_rooms", label: "Rooms" },
      { key: "inventory_owner_contract", label: "Owner Contract" },
      { key: "inventory_owner_payment", label: "Owner Payment" },

    ],
  },


  {
    key: "contracts",
    label: "Contracts",
    items: [
      { key: "contracts_tenant", label: "Tenant Master" },
      { key: "contracts_new", label: "New Contract" },
      { key: "contracts_update", label: "Update Contract" },
      { key: "contracts_view", label: "View Contract" },
      { key: "contracts_renewal", label: "Contract Renewal" },
      { key: "contracts_cancellation", label: "Contract Cancellation" },
    ],
  },
  {
    key: "payments",
    label: "Collection",
    items: [
      { key: "payments_receive", label: "Receive Payment" },
      { key: "payments_ledger", label: "Contract Ledger" },
      { key: "payments_advanced", label: "Advanced Rent" },

    ],
  },
  {
    key: "payout",
    label: "Payout",
    items: [
      { key: "masters_outsource", label: "Out Source Master" },
      { key: "payout_generate", label: "Generate Payout" },
      { key: "payout_view", label: "View Generated Payout" },
    ],
  },
  {
    key: "accounts",
    label: "Account Management",
    items: [
      // { key: "accounts_income", label: "Income" },
      { key: "accounts_expense", label: "Vouchers" },

      // ---------- VOUCHER REPORTS ----------
      { key: "reports_daybook", label: "Day Book" },
      { key: "reports_voucher_register", label: "Voucher Register" },
      { key: "reports_income_register", label: "Income Register" },
      { key: "reports_expense_register", label: "Expense Register" },
      { key: "reports_account_ledger", label: "Account Head Ledger" },
      // { key: "reports_camp_wise", label: "Camp Wise Report" },
      // { key: "reports_property_wise", label: "Pool Wise Report" },
      { key: "reports_monthly_profit", label: "Monthly Profit" },
      { key: "reports_financial_year", label: "Financial Year Summary" },
      { key: "reports_payment_mode", label: "Payment Mode Report" },
    ],
  },
  {
    key: "reports",
    label: "Reports",
    items: [
      // { key: "reports_inventory", label: "Inventory Report" },
      // { key: "reports_tenant", label: "Tenant Report" },
      { key: "reports_partner", label: "Partner Report" },

      { key: "reports_camp", label: "Camp Report" },
      { key: "reports_owner", label: "Owner Report" },
      { key: "reports_transaction", label: "Transaction Statement" },
      { key: "reports_ledger", label: "Tenant Ledger" },
      { key: "reports_campscollection", label: "Camps Collection Report" },
      { key: "reports_campwiseexpense", label: "Camp Wise Expense Report" },
      { key: "reports_due", label: "Due Payment List " },
      { key: "reports_waiver", label: "Waiver Report" },
      { key: "reports_fundpool", label: "Fund Pool Report" },
      { key: "payout_partner_report", label: "Partner Payout Report" },
      {
        key: "payout_campwise_partner_balance",
        label: "Campwise Partner Balance Report",
      },
       { key: "reports_monthly-rental", label: "Monthly Rental Report" },
    {
      key: "reports_month-wise-expenses",
      label: "Month-Wise Expenses Report",
    },
    ],
  },
  {
    key: "usermgmt",
    label: "User Management",
    items: [
      { key: "usermgmt_list", label: "User List" },
      { key: "usermgmt_access", label: "User Access" },
      { key: "usermgmt_menu", label: "User Menu Access" },
    ],
  },
  // {
  //   key: "payout",
  //   label: "Payout",
  //   items: [
  //     { key: "payout_generate", label: "Generate Payout" },
  //     { key: "payout_view", label: "View Generated Payout" },
  //   ],
  // },
  // {
  //   key: "alerts",
  //   label: "Alerts",
  //   items: [
  //     { key: "notice_alerts", label: "Notice and Alert" },

  //     { key: "alerts_staff", label: "Staff Document Alerts" },
  //     { key: "alerts_owner", label: "Owner Payment Alerts" },
  //     { key: "alerts_tenant", label: "Tenant Collection Alerts" },
  //     { key: "alerts_companyassets", label: "Company Asset Alerts" },
  //     { key: "alerts_taskalert", label: "Task Alerts" },
  //   ],
  // },
];


const ALERT_KEYS = [
  "notice_alerts",
  "alerts",
  "alerts_staff",
  "alerts_owner",
  "alerts_tenant",
  "alerts_companyassets",
  "alerts_taskalert",
];


const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]/g, "");

const normalizeDesignation = (designation) =>
  String(designation || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_\-&]/g, "");

const canShowAlerts = (role) =>
  ["superadmin", "tenant", "staff", "partner"].includes(normalizeRole(role));


const canShowDashboard = (designation, role) => {
  const normalizedDesignation = normalizeDesignation(designation);
  const normalizedRole = normalizeRole(role);

  return (
    normalizedDesignation === "accountsmanager" ||
    normalizedRole === "admin" ||
    normalizedRole === "superadmin"
  );
};

const clearAlertAccess = (access) => {
  const updated = { ...access };
  ALERT_KEYS.forEach((key) => {
    updated[key] = false;
  });
  return updated;
};

const buildAllKeys = () => {
  const keys = {};

  MODULES.forEach((mod) => {
    keys[mod.key] = false;
    mod.items.forEach((item) => {
      keys[item.key] = false;
      // Handle nested items (like Alerts inside Admin & HR)
      if (item.items && Array.isArray(item.items)) {
        item.items.forEach((subItem) => {
          keys[subItem.key] = false;
        });
      }
    });
  });

  return keys;
};

const EMPTY_ACCESS = buildAllKeys();

const buildEnabledAccess = () => {
  const access = buildAllKeys();
  Object.keys(access).forEach((key) => {
    access[key] = true;
  });
  return access;
};

const parseMenuAccess = (menuAccess, role) => {
  const normalizedRole = normalizeRole(role);
  const defaultAccess = ["admin", "superadmin"].includes(normalizedRole)
    ? buildEnabledAccess()
    : buildAllKeys();

  if (!menuAccess) {
    return canShowAlerts(role)
      ? defaultAccess
      : clearAlertAccess(defaultAccess);
  }

  try {
    const parsed =
      typeof menuAccess === "string" ? JSON.parse(menuAccess) : menuAccess;

    if (Array.isArray(parsed)) {
      const access = parsed.reduce(
        (access, key) => ({
          ...access,
          [key]: true,
        }),
        buildAllKeys(),
      );

      return canShowAlerts(role) ? access : clearAlertAccess(access);
    }

    if (parsed && typeof parsed === "object") {
      const access = {
        ...buildAllKeys(),
        ...parsed,
      };

      return canShowAlerts(role) ? access : clearAlertAccess(access);
    }
  } catch (error) {
    if (typeof menuAccess === "string") {
      const access = menuAccess
        .split(",")
        .map((key) => key.trim())
        .filter(Boolean)
        .reduce(
          (access, key) => ({
            ...access,
            [key]: true,
          }),
          buildAllKeys(),
        );

      return canShowAlerts(role) ? access : clearAlertAccess(access);
    }
  }

  return canShowAlerts(role) ? defaultAccess : clearAlertAccess(defaultAccess);
};

const mapUser = (user) => ({
  id: user.id,
  userId: user.userId || "-",
  name: user.name || user.fullName || "-",
  role: user.role || "-",
  designation: user.designation || "-",
  loginAccess:
    String(user.loginAccess || "").toLowerCase() === "enabled"
      ? "Enabled"
      : "Disabled",
  status: user.status || "Inactive",
  menuAccess: user.menuAccess || "",
});

const UserMenuAccess = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [accessMap, setAccessMap] = useState({});
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [saving, setSaving] = useState(false);

  const currentUser = useMemo(
    () => users.find((user) => user.id === selectedUserId),
    [selectedUserId, users],
  );

  const userAccess = accessMap[selectedUserId] || EMPTY_ACCESS;
  const visibleModules = useMemo(
    () => {
      const normalizedDesig = normalizeDesignation(currentUser?.designation);
      const isAdminHr = normalizedDesig === "adminhr";

      const isAccountsManager = normalizedDesig === "accountsmanager";
      const normalizedRole = normalizeRole(currentUser?.role);

      const canShowPayout =
        isAccountsManager || normalizedRole === "superadmin";
      return MODULES.filter((mod) => {
        // Hide alerts module if user role doesn't allow it
        if (mod.key === "alerts" && !canShowAlerts(currentUser?.role)) {
          return false;
        }
        if (mod.key === "payout" && !canShowPayout) {
          return false;
        }
        // Admin&HR: hide dashboard, adminHr section, usermgmt
        if (isAdminHr && (mod.key === "dashboard" || mod.key === "usermgmt")) {
          return false;
        }
        // Accounts Manager: hide adminHr section and usermgmt, but keep dashboard
        if (isAccountsManager && (mod.key === "usermgmt" || mod.key === "adminHr")) {
          return false;
        }
        // Show dashboard module ONLY if designation is "Accounts Manager" OR role is Admin/SuperAdmin
        if (
          mod.key === "dashboard" &&
          !canShowDashboard(currentUser?.designation, currentUser?.role)
        ) {
          return false;
        }
        return true;
      });
    },
    [currentUser?.role, currentUser?.designation],
  );

  useEffect(() => {
    if (!selectedUserId || canShowAlerts(currentUser?.role)) return;

    setAccessMap((prev) => ({
      ...prev,
      [selectedUserId]: clearAlertAccess(
        prev[selectedUserId] || buildAllKeys(),
      ),
    }));
  }, [currentUser?.role, selectedUserId]);

  const fetchUsers = async () => {
    setLoadingUsers(true);

    try {
      const params = new URLSearchParams({
        PageNumber: "1",
        PageSize: "1000",
        ViewStatus: true,
      });

      const response = await getRequest(`Users?${params.toString()}`);

      if (response?.data?.success) {
        const apiUsers = Array.isArray(response.data.data)
          ? response.data.data
          : [];
        const mappedUsers = apiUsers
          .map(mapUser)
          .filter((user) => user.loginAccess === "Enabled" && user.status === "Active");
        const initialAccess = {};

        mappedUsers.forEach((user) => {
          initialAccess[user.id] = parseMenuAccess(user.menuAccess, user.role);
        });

        setUsers(mappedUsers);
        setAccessMap(initialAccess);

        if (mappedUsers.length) {
          setSelectedUserId((currentId) =>
            mappedUsers.some((user) => user.id === currentId)
              ? currentId
              : mappedUsers[0].id,
          );
        } else {
          setSelectedUserId(null);
        }
      } else {
        message.error(response?.data?.message || "Failed to fetch users");
      }
    } catch (error) {
      console.error(error);
      message.error(error?.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateUserAccess = (updatedAccess) => {
    setAccessMap((prev) => ({
      ...prev,
      [selectedUserId]: updatedAccess,
    }));
  };

  const toggleItem = (key, parentItemKey = null) => {
    const updated = {
      ...buildAllKeys(),
      ...userAccess,
      [key]: !userAccess[key],
    };

    // If toggling a nested item, update parent item status
    if (parentItemKey) {
      const parentModule = visibleModules.find((mod) =>
        mod.items.some((item) => item.key === parentItemKey)
      );

      if (parentModule) {
        const parentItem = parentModule.items.find(item => item.key === parentItemKey);
        if (parentItem && parentItem.items) {
          // Check if all nested items are enabled
          const allNestedEnabled = parentItem.items.every(
            (subItem) => updated[subItem.key]
          );
          updated[parentItemKey] = allNestedEnabled;
        }
      }
    }

    const parentModule = visibleModules.find((mod) =>
      mod.items.some((item) => item.key === key || (item.items && item.items.some(sub => sub.key === key)))
    );

    if (parentModule) {
      updated[parentModule.key] = parentModule.items.every((item) => {
        if (item.items) {
          return item.items.every(subItem => updated[subItem.key]);
        }
        return updated[item.key];
      });
    }

    updateUserAccess(updated);
  };

  const toggleModule = (mod) => {
    const newVal = !isModuleOn(mod);
    const updated = {
      ...buildAllKeys(),
      ...userAccess,
      [mod.key]: newVal,
    };

    mod.items.forEach((item) => {
      updated[item.key] = newVal;
      // Handle nested items
      if (item.items && Array.isArray(item.items)) {
        item.items.forEach((subItem) => {
          updated[subItem.key] = newVal;
        });
      }
    });

    updateUserAccess(updated);
  };

  const isModuleOn = (mod) => {
    if (!mod.items.length) return !!userAccess[mod.key];

    return mod.items.every((item) => {
      if (item.items && Array.isArray(item.items)) {
        return item.items.every(subItem => userAccess[subItem.key]);
      }
      return userAccess[item.key];
    });
  };

  const isModulePartial = (mod) => {
    const hasAnyEnabled = mod.items.some((item) => {
      if (item.items && Array.isArray(item.items)) {
        return item.items.some(subItem => userAccess[subItem.key]);
      }
      return userAccess[item.key];
    });

    return hasAnyEnabled && !isModuleOn(mod);
  };

  const handleSelectAll = () => {
    const updated = buildAllKeys();

    visibleModules.forEach((mod) => {
      updated[mod.key] = true;
      mod.items.forEach((item) => {
        updated[item.key] = true;
        // Handle nested items
        if (item.items && Array.isArray(item.items)) {
          item.items.forEach((subItem) => {
            updated[subItem.key] = true;
          });
        }
      });
    });

    updateUserAccess(
      canShowAlerts(currentUser?.role) ? updated : clearAlertAccess(updated),
    );
  };

  const handleSave = async () => {
    if (!selectedUserId) {
      message.warning("Please select a user");
      return;
    }

    const normalizedAccess = {
      ...buildAllKeys(),
      ...userAccess,
    };

    visibleModules.forEach((mod) => {
      normalizedAccess[mod.key] = isModuleOn(mod);
    });

    if (!canShowAlerts(currentUser?.role)) {
      Object.assign(normalizedAccess, clearAlertAccess(normalizedAccess));
    }

    setSaving(true);

    try {
      const response = await patchRequest({
        url: `Users/${selectedUserId}/menu-access`,
        cred: {
          menuAccess: JSON.stringify(normalizedAccess),
        },
      });

      if (response?.data?.success) {
        setAccessMap((prev) => ({
          ...prev,
          [selectedUserId]: normalizedAccess,
        }));

        message.success(
          response?.data?.message || "Menu access updated successfully",
        );
      } else {
        message.error(response?.data?.message || "Failed to save menu access");
      }
    } catch (error) {
      console.error("Error saving menu access:", error);

      message.error(
        error?.response?.data?.message || "Failed to save menu access",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div style={{ padding: "24px", background: "#f0f2f5", minHeight: "100vh" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <MenuUnfoldOutlined style={{ fontSize: 22, color: "#333" }} />
          <span style={{ fontSize: 22, fontWeight: 700, color: "#1a1a2e" }}>
            User Menu Access
          </span>
        </div>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={handleSave}
          loading={saving}
          disabled={!selectedUserId}
          size="large"
          style={{
            background: "#1677ff",
            borderColor: "#1677ff",
            borderRadius: 6,
            fontWeight: 600,
          }}
        >
          Save All Changes
        </Button>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: 10,
          padding: "20px 24px",
          marginBottom: 24,
          display: "flex",
          alignItems: "flex-end",
          gap: 24,
          flexWrap: "wrap",
          boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
        }}
      >
        <div style={{ minWidth: 260 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#333",
              marginBottom: 6,
            }}
          >
            Select User
          </div>
          <Select
            value={selectedUserId}
            onChange={setSelectedUserId}
            style={{ width: "100%" }}
            size="large"
            showSearch
            loading={loadingUsers}
            placeholder="Select user"
            optionLabelProp="label"
            filterOption={(input, option) =>
              String(option?.searchText || "")
                .toLowerCase()
                .includes(input.toLowerCase())
            }
            notFoundContent={
              loadingUsers ? <Spin size="small" /> : "No users found"
            }
          >
            {users.map((user) => (
              <Option
                key={user.id}
                value={user.id}
                label={user.name}
                searchText={`${user.name} ${user.role} ${user.designation}`}
              >
                <div style={{ display: "flex", flexDirection: "column", lineHeight: "1.3", padding: "2px 0" }}>
                  <span style={{ fontWeight: 600, color: "#000000", fontSize: 13.5 }}>
                    {user.name}
                  </span>
                  <span style={{ fontSize: 11.5, color: "#000000", marginTop: 1 }}>
                    {user.role}
                    {user.designation && user.designation !== "-" && (
                      <span style={{ marginLeft: 6, color: "#6d2e2e" }}>· {user.designation}</span>
                    )}
                  </span>
                </div>
              </Option>
            ))}
          </Select>
        </div>

        <div style={{ minWidth: 160 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#333",
              marginBottom: 6,
            }}
          >
            Role
          </div>
          <Select
            value={currentUser?.role || undefined}
            disabled
            size="large"
            style={{ width: "100%" }}
            placeholder="—"
          >
            {currentUser?.role && (
              <Option value={currentUser.role}>{currentUser.role}</Option>
            )}
          </Select>
        </div>

        <div style={{ minWidth: 160 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#333",
              marginBottom: 6,
            }}
          >
            Designation
          </div>
          <Select
            value={currentUser?.designation && currentUser.designation !== "-" ? currentUser.designation : undefined}
            disabled
            size="large"
            style={{ width: "100%" }}
            placeholder="—"
          >
            {currentUser?.designation && currentUser.designation !== "-" && (
              <Option value={currentUser.designation}>{currentUser.designation}</Option>
            )}
          </Select>
        </div>

        <div style={{ minWidth: 160 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#333",
              marginBottom: 6,
            }}
          >
            Login Access
          </div>
          <Select
            value={currentUser?.loginAccess || undefined}
            disabled
            size="large"
            style={{ width: "100%" }}
            placeholder="—"
          >
            {currentUser?.loginAccess && (
              <Option value={currentUser.loginAccess}>{currentUser.loginAccess}</Option>
            )}
          </Select>
        </div>

        <div>
          <Button
            onClick={handleSelectAll}
            disabled={!selectedUserId}
            size="large"
            icon={<CheckOutlined />}
            style={{
              borderColor: "#1890ff",
              color: "#1890ff",
              borderRadius: 6,
              fontWeight: 600,
              marginTop: 2,
            }}
          >
            Select All
          </Button>
        </div>
      </div>

      {loadingUsers && !users.length ? (
        <div style={{ padding: "48px 0", textAlign: "center" }}>
          <Spin size="large" />
        </div>
      ) : (
        <Row gutter={[20, 20]}>
          {visibleModules.map((mod) => {
            const parentOn = isModuleOn(mod);
            const parentPartial = isModulePartial(mod);

            return (
              <Col xs={24} sm={12} lg={8} key={mod.key}>
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 10,
                    padding: "18px 20px",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
                    height: "100%",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 14,
                      paddingBottom: 12,
                      borderBottom: "1px solid #f0f0f0",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <FolderOpenOutlined
                        style={{ fontSize: 18, color: "#c89d4a" }}
                      />
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: 15,
                          color: "#1a1a2e",
                        }}
                      >
                        {mod.label}
                      </span>
                    </div>
                    <Switch
                      size="small"
                      checked={parentOn}
                      disabled={!selectedUserId}
                      onChange={() => toggleModule(mod)}
                      style={
                        parentOn || parentPartial
                          ? { backgroundColor: "#1890ff" }
                          : {}
                      }
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {mod.items.map((item) => {
                      // Check if this item has nested items (like Alerts)
                      if (item.items && Array.isArray(item.items)) {
                        const allNestedChecked = item.items.every(subItem => userAccess[subItem.key]);
                        const someNestedChecked = item.items.some(subItem => userAccess[subItem.key]);

                        return (
                          <div key={item.key}>
                            <Collapse
                              ghost
                              expandIconPosition="end"
                              style={{ background: 'transparent' }}
                            >
                              <Panel
                                header={
                                  <div
                                    style={{
                                      display: "flex",
                                      justifyContent: "space-between",
                                      alignItems: "center",
                                      paddingRight: 8,
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: 13.5,
                                        color: "#444",
                                        fontWeight: someNestedChecked ? 600 : 400,
                                      }}
                                    >
                                      {item.label}
                                    </span>
                                    <Switch
                                      size="small"
                                      checked={allNestedChecked}
                                      disabled={!selectedUserId}
                                      onChange={(checked) => {
                                        const updated = { ...userAccess };
                                        item.items.forEach(subItem => {
                                          updated[subItem.key] = checked;
                                        });
                                        updated[item.key] = checked;
                                        updateUserAccess(updated);
                                      }}
                                      onClick={(e) => e.stopPropagation()}
                                      style={
                                        allNestedChecked || someNestedChecked
                                          ? { backgroundColor: "#1890ff" }
                                          : {}
                                      }
                                    />
                                  </div>
                                }
                                key={item.key}
                                style={{
                                  border: '1px solid #f0f0f0',
                                  borderRadius: 6,
                                  marginBottom: 8,
                                }}
                              >
                                <div style={{
                                  paddingLeft: 16,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 8,
                                }}>
                                  {item.items.map((subItem) => (
                                    <div
                                      key={subItem.key}
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontSize: 13,
                                          color: "#666",
                                        }}
                                      >
                                        {subItem.label}
                                      </span>
                                      <Switch
                                        size="small"
                                        checked={!!userAccess[subItem.key]}
                                        disabled={!selectedUserId}
                                        onChange={() => toggleItem(subItem.key, item.key)}
                                        style={
                                          userAccess[subItem.key]
                                            ? { backgroundColor: "#1890ff" }
                                            : {}
                                        }
                                      />
                                    </div>
                                  ))}
                                </div>
                              </Panel>
                            </Collapse>
                          </div>
                        );
                      }

                      // Regular item without nesting
                      return (
                        <div
                          key={item.key}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span
                            style={{
                              fontSize: 13.5,
                              color: "#444",
                              paddingLeft: 4,
                            }}
                          >
                            {item.label}
                          </span>
                          <Switch
                            size="small"
                            checked={!!userAccess[item.key]}
                            disabled={!selectedUserId}
                            onChange={() => toggleItem(item.key)}
                            style={
                              userAccess[item.key]
                                ? { backgroundColor: "#1890ff" }
                                : {}
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Col>
            );
          })}
        </Row>
      )}
    </div>
  );
};

export default UserMenuAccess;
