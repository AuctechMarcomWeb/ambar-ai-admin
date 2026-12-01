import React, { useEffect, useMemo, useState } from "react";
import { Select, Button, Switch, message, Row, Col, Spin, Tooltip } from "antd";
import {
  CheckOutlined,
  FolderOpenOutlined,
  MenuUnfoldOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import { DUMMY_USERS } from "./userDummyData";

const { Option } = Select;

// ========== ACTIONS (per menu) ==========
// "view" uses the menu key itself, other actions use `${menuKey}_${action}`
const ACTIONS = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "approve", label: "Approve / Verify" },
];
const ALL_ACTIONS = ACTIONS.map((a) => a.key);
const VIEW_ONLY = ["view"];
// Default (masters, config, user management): no approval step
const NO_APPROVE = ["view", "create", "edit", "delete"];
// Approve / Verify only where the proposal requires approval / verification
const WITH_APPROVE = ALL_ACTIONS;

const actionKey = (itemKey, action) =>
  action === "view" ? itemKey : `${itemKey}_${action}`;

// Menu modules - same as sidebar (_nav.jsx)
const MODULES = [
  {
    key: "dashboard",
    label: "Dashboard",
    items: [
      { key: "dashboard_main", label: "Dashboard", actions: VIEW_ONLY },
      { key: "dashboard_admin", label: "Admin Dashboard", actions: VIEW_ONLY },
    ],
  },
  {
    key: "transport",
    label: "Transport & Vehicles",
    items: [
      {
        key: "transport_gate_entry",
        label: "Gate Entry & Exit",
        actions: WITH_APPROVE,
      },
      {
        key: "transport_loading",
        label: "Loading & Unloading",
        actions: WITH_APPROVE,
      },
      {
        key: "transport_dispatch",
        label: "Order & Dispatch",
        actions: WITH_APPROVE,
      },
      { key: "transport_trip", label: "Trip & Delivery" },
      {
        key: "transport_pod",
        label: "Proof of Delivery",
        actions: WITH_APPROVE,
      },
      {
        key: "transport_vehicle_return",
        label: "Vehicle Return",
        actions: WITH_APPROVE,
      },
      {
        key: "transport_expenses",
        label: "Transport Expenses",
        actions: WITH_APPROVE,
      },
      { key: "masters_vehicle", label: "Vehicle Master" },
      { key: "masters_driver", label: "Driver Master" },
    ],
  },
  {
    key: "work",
    label: "Work Allocation",
    items: [
      { key: "work_tasks", label: "Task Management", actions: WITH_APPROVE },
      {
        key: "work_deadline_extensions",
        label: "Deadline Extensions",
        actions: WITH_APPROVE,
      },
      {
        key: "work_performance_report",
        label: "Performance Report",
        actions: VIEW_ONLY,
      },
    ],
  },
  {
    key: "compliance",
    label: "Compliance & Expiry",
    items: [
      { key: "compliance_documents", label: "Compliance Documents" },
      {
        key: "compliance_renewals",
        label: "Renewal Tracking",
        actions: WITH_APPROVE,
      },
      { key: "compliance_reminder_schedule", label: "Reminder Schedule" },
      {
        key: "compliance_expiry_report",
        label: "Expiry Report",
        actions: VIEW_ONLY,
      },
    ],
  },
  {
    key: "monitoring",
    label: "Monitoring & Alerts",
    items: [
      {
        key: "monitoring_alerts",
        label: "Alert Center",
        actions: WITH_APPROVE,
      },
      {
        key: "monitoring_notification_log",
        label: "Notification Log",
        actions: VIEW_ONLY,
      },
      { key: "masters_notification_rule", label: "Alert & Escalation Rules" },
    ],
  },
  {
    key: "purchase",
    label: "Maintenance & Purchase",
    items: [
      { key: "purchase_requests", label: "Requests", actions: WITH_APPROVE },
      {
        key: "purchase_orders",
        label: "Quotations & PO",
        actions: WITH_APPROVE,
      },
      {
        key: "purchase_receipts",
        label: "Receipt & Closure",
        actions: WITH_APPROVE,
      },
    ],
  },
  {
    key: "material_outward",
    label: "Material Outward",
    items: [
      {
        key: "outward_register",
        label: "Outward Register",
        actions: WITH_APPROVE,
      },
      { key: "outward_follow_up", label: "Follow-up" },
      {
        key: "outward_returns",
        label: "Return & Closure",
        actions: WITH_APPROVE,
      },
    ],
  },
  {
    key: "ai",
    label: "AI Assistant",
    items: [
      {
        key: "ai_assistant",
        label: "AI Assistant (Directors)",
        actions: VIEW_ONLY,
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
      { key: "masters_role", label: "Role Master" },
    ],
  },
  {
    key: "admin_masters",
    label: "Administration Masters",
    items: [
      { key: "masters_company", label: "Company & Facility" },
      { key: "masters_location", label: "Location Master" },
      { key: "masters_department", label: "Department Master" },
      { key: "masters_designation", label: "Designation Master" },
      { key: "masters_employee", label: "Employee Master" },
      { key: "masters_party", label: "Customer & Supplier" },
      { key: "masters_vendor", label: "Vendor & Service Provider" },
      { key: "masters_transporter", label: "Transporter Master" },
      { key: "masters_vehicle", label: "Vehicle Master" },
      { key: "masters_driver", label: "Driver Master" },
    ],
  },
  {
    key: "operational_masters",
    label: "Operational Masters",
    items: [
      { key: "masters_asset", label: "Machinery & Asset" },
      { key: "masters_material", label: "Material Master" },
      { key: "masters_uom", label: "Unit of Measurement" },
      { key: "masters_expense_category", label: "Expense Category" },
      { key: "masters_compliance_category", label: "Compliance Doc Category" },
      { key: "masters_route", label: "Route & Destination" },
    ],
  },
  {
    key: "workflow_masters",
    label: "Workflow & Config",
    items: [
      { key: "masters_workflow", label: "Workflow & Approval Chain" },
      { key: "masters_processing_time", label: "Processing Time" },
      { key: "masters_notification_rule", label: "Notification & Escalation" },
    ],
  },
];

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]/g, "");

// Director & System Administrator get full access by default
const isFullAccessRole = (role) =>
  ["director", "systemadministrator"].includes(normalizeRole(role));

const itemActions = (item) => item.actions || NO_APPROVE;

const buildAllKeys = () => {
  const keys = {};

  MODULES.forEach((mod) => {
    keys[mod.key] = false;
    mod.items.forEach((item) => {
      itemActions(item).forEach((action) => {
        keys[actionKey(item.key, action)] = false;
      });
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
  const defaultAccess = isFullAccessRole(role)
    ? buildEnabledAccess()
    : buildAllKeys();

  if (!menuAccess) return defaultAccess;

  try {
    const parsed =
      typeof menuAccess === "string" ? JSON.parse(menuAccess) : menuAccess;

    if (parsed && typeof parsed === "object" && Object.keys(parsed).length) {
      return { ...buildAllKeys(), ...parsed };
    }
  } catch (error) {
    console.error("Invalid menuAccess:", error);
  }

  return defaultAccess;
};

const mapUser = (user) => ({
  id: user.id,
  userId: user.userId || "-",
  name: user.fullName || user.name || "-",
  role: user.role || "-",
  designation: user.designation || "-",
  department: user.department || "-",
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
  const visibleModules = MODULES;

  // ---------- Load users (dummy data, no API) ----------
  const fetchUsers = () => {
    setLoadingUsers(true);

    const mappedUsers = DUMMY_USERS.map(mapUser).filter(
      (user) => user.loginAccess === "Enabled" && user.status === "Active",
    );
    const initialAccess = {};

    mappedUsers.forEach((user) => {
      initialAccess[user.id] = parseMenuAccess(user.menuAccess, user.role);
    });

    setUsers(mappedUsers);
    setAccessMap(initialAccess);
    setSelectedUserId(mappedUsers.length ? mappedUsers[0].id : null);
    setLoadingUsers(false);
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

  // Same menu can appear in 2 modules (e.g. Vehicle Master) - keys are shared
  const toggleAction = (item, action) => {
    const key = actionKey(item.key, action);
    const newVal = !userAccess[key];
    const updated = { ...buildAllKeys(), ...userAccess, [key]: newVal };

    if (action === "view" && !newVal) {
      // View off -> all other actions off
      itemActions(item).forEach((a) => {
        updated[actionKey(item.key, a)] = false;
      });
    }
    if (action !== "view" && newVal) {
      // Any action on -> View on
      updated[item.key] = true;
    }

    updateUserAccess(updated);
  };

  const isItemOn = (item) =>
    itemActions(item).every((a) => userAccess[actionKey(item.key, a)]);

  const toggleItemAll = (item) => {
    const newVal = !isItemOn(item);
    const updated = { ...buildAllKeys(), ...userAccess };
    itemActions(item).forEach((a) => {
      updated[actionKey(item.key, a)] = newVal;
    });
    updateUserAccess(updated);
  };

  const isModuleOn = (mod) => mod.items.every(isItemOn);

  const isModulePartial = (mod) =>
    !isModuleOn(mod) &&
    mod.items.some((item) =>
      itemActions(item).some((a) => userAccess[actionKey(item.key, a)]),
    );

  const toggleModule = (mod) => {
    const newVal = !isModuleOn(mod);
    const updated = { ...buildAllKeys(), ...userAccess, [mod.key]: newVal };
    mod.items.forEach((item) => {
      itemActions(item).forEach((a) => {
        updated[actionKey(item.key, a)] = newVal;
      });
    });
    updateUserAccess(updated);
  };

  const handleSelectAll = () => {
    updateUserAccess(buildEnabledAccess());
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

    // Save locally (dummy, no API)
    setSaving(true);
    setAccessMap((prev) => ({
      ...prev,
      [selectedUserId]: normalizedAccess,
    }));
    message.success("Menu access updated successfully");
    setSaving(false);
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
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    lineHeight: "1.3",
                    padding: "2px 0",
                  }}
                >
                  <span
                    style={{
                      fontWeight: 600,
                      color: "#000000",
                      fontSize: 13.5,
                    }}
                  >
                    {user.name}
                  </span>
                  <span
                    style={{ fontSize: 11.5, color: "#000000", marginTop: 1 }}
                  >
                    {user.role}
                    {user.designation && user.designation !== "-" && (
                      <span style={{ marginLeft: 6, color: "#6d2e2e" }}>
                        · {user.designation}
                      </span>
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
            value={
              currentUser?.designation && currentUser.designation !== "-"
                ? currentUser.designation
                : undefined
            }
            disabled
            size="large"
            style={{ width: "100%" }}
            placeholder="—"
          >
            {currentUser?.designation && currentUser.designation !== "-" && (
              <Option value={currentUser.designation}>
                {currentUser.designation}
              </Option>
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
              <Option value={currentUser.loginAccess}>
                {currentUser.loginAccess}
              </Option>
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

      {/* Legend */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 16,
          fontSize: 12.5,
          color: "#555",
        }}
      >
        <span>
          <b>View</b> - menu dikhega
        </span>
        <span>
          <b>Create / Edit / Delete</b> - record add, change, delete
        </span>
        <span>
          <b>Approve / Verify</b> - approval, verification, release
        </span>
        <span style={{ color: "#999" }}>— = not applicable</span>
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
              <Col xs={24} xl={12} key={mod.key}>
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 10,
                    padding: "18px 20px",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
                    height: "100%",
                  }}
                >
                  {/* Module header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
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
                    <Tooltip title="All actions for this module">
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
                    </Tooltip>
                  </div>

                  {/* Action matrix */}
                  <div style={{ overflowX: "auto" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        minWidth: 520,
                      }}
                    >
                      <thead>
                        <tr>
                          <th
                            style={{
                              textAlign: "left",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#9ca3af",
                              textTransform: "uppercase",
                              padding: "6px 4px",
                            }}
                          >
                            Menu
                          </th>
                          {ACTIONS.map((action) => (
                            <th
                              key={action.key}
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: "#9ca3af",
                                textTransform: "uppercase",
                                padding: "6px 4px",
                                textAlign: "center",
                                width: action.key === "approve" ? 90 : 62,
                              }}
                            >
                              {action.label}
                            </th>
                          ))}
                          <th
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#9ca3af",
                              textTransform: "uppercase",
                              padding: "6px 4px",
                              textAlign: "center",
                              width: 50,
                            }}
                          >
                            All
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {mod.items.map((item) => {
                          const allowed = itemActions(item);
                          const itemOn = isItemOn(item);

                          return (
                            <tr
                              key={item.key}
                              style={{ borderTop: "1px solid #f5f5f5" }}
                            >
                              <td
                                style={{
                                  fontSize: 13.5,
                                  color: "#444",
                                  padding: "8px 4px",
                                  fontWeight: userAccess[item.key] ? 600 : 400,
                                }}
                              >
                                {item.label}
                              </td>
                              {ACTIONS.map((action) => {
                                const key = actionKey(item.key, action.key);
                                return (
                                  <td
                                    key={action.key}
                                    style={{
                                      textAlign: "center",
                                      padding: "8px 4px",
                                    }}
                                  >
                                    {allowed.includes(action.key) ? (
                                      <Switch
                                        size="small"
                                        checked={!!userAccess[key]}
                                        disabled={!selectedUserId}
                                        onChange={() =>
                                          toggleAction(item, action.key)
                                        }
                                        style={
                                          userAccess[key]
                                            ? { backgroundColor: "#1890ff" }
                                            : {}
                                        }
                                      />
                                    ) : (
                                      <span style={{ color: "#ccc" }}>—</span>
                                    )}
                                  </td>
                                );
                              })}
                              <td
                                style={{
                                  textAlign: "center",
                                  padding: "8px 4px",
                                }}
                              >
                                <Tooltip title="All actions for this menu">
                                  <Switch
                                    size="small"
                                    checked={itemOn}
                                    disabled={!selectedUserId}
                                    onChange={() => toggleItemAll(item)}
                                    style={
                                      itemOn
                                        ? { backgroundColor: "#52c41a" }
                                        : {}
                                    }
                                  />
                                </Tooltip>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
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
