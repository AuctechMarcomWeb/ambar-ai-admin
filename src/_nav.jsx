/* eslint-disable prettier/prettier */
import React, { useContext } from "react";
import { CNavGroup, CNavItem } from "@coreui/react";
import {
  DashboardOutlined,
  TeamOutlined,
  SettingOutlined,
  ApartmentOutlined,
  FileTextOutlined,
  DollarOutlined,
  BankOutlined,
  BarChartOutlined,
  AlertOutlined,
  DatabaseOutlined,
  CarOutlined,
  CheckSquareOutlined,
  SafetyCertificateOutlined,
  ToolOutlined,
  ExportOutlined,
  RobotOutlined,
} from "@ant-design/icons";

import { AppContext } from "./Context/AppContext";

const iconStyle = { fontSize: "20px" };
const yellow = "text-[#fabf22]";

const useNav = () => {
  const { user } = useContext(AppContext);
  const role = user?.roles;

  // console.log("role===========>>>>>>>>>",role)
  
  
  // const normalizedRole = String(role || "")
  //   .trim()
  //   .toLowerCase()
  //   .replace(/[\s_-]/g, "");
  // const isAdminUser =
  // ["SUPERADMIN", "ADMIN"].includes(normalizedRole) || user?.isAdmin === true;
  
  // console.log("isAdminUser===========>>>>>>>>>",isAdminUser)



  const normalizedRoles = (Array.isArray(role) ? role : [role])
  .filter(Boolean)
  .map((r) =>
    String(r).trim().toUpperCase().replace(/[\s_-]/g, "")
  );

const isAdminUser =
  normalizedRoles.some((r) =>
    ["SUPERADMIN", "ADMIN"].includes(r)
  ) || user?.isAdmin === true;

// console.log("isAdminUser===========>>>>>>>>>", isAdminUser);



  const getMenuAccess = () => {
    if (!user?.menuAccess) return {};
    if (typeof user.menuAccess === "object") return user.menuAccess;

    try {
      return JSON.parse(user.menuAccess);
    } catch (error) {
      console.error("Invalid menuAccess JSON:", error);
      return {};
    }
  };

  const menuAccess = getMenuAccess();

  // Permission check disabled — by default sab menu sabko show hoga
  // const hasAccess = (key) => {
  //   if (isAdminUser || role === "") return true;
  //   return menuAccess[key] || false;
  // };
  // eslint-disable-next-line no-unused-vars
  const hasAccess = (key) => true;

  // ---------- DASHBOARD (Default) ----------
  // Always show default dashboard for all users
  const defaultDashboardNav = {
    component: CNavItem,
    name: "Dashboard",
    to: "/dashboard",
    icon: <DashboardOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
  };

  // ---------- ADMIN DASHBOARD ----------
  // Only show if explicitly enabled AND user is NOT admin/superadmin (they already have default dashboard)
  const dashboardNav = hasAccess("dashboard_admin") && {
    // !isAdminUser && {
    component: CNavItem,
    name: "Admin Dashboard",
    to: "/admin-dashboard",
    icon: <DashboardOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
  };

  // ---------- USER MANAGEMENT ----------
  const userManagementItems = [
    // hasAccess("usermgmt_list") && {
    //   component: CNavItem,
    //   name: "User List",
    //   to: "/user-list",
    // },

         {
        component: CNavItem,
        name: "Driver Master",
        to: "/masters/driver",
      },

     {
        component: CNavItem,
        name: "Employee Master",
        to: "/masters/employee",
      },
    // hasAccess("usermgmt_access") && {
    //   component: CNavItem,
    //   name: "User Access",
    //   to: "/user-access",
    // },
    // hasAccess("usermgmt_menu") && {
    //   component: CNavItem,
    //   name: "User Menu Access",
    //   to: "/user-menu-access",
    // },
  ].filter(Boolean);

  const userManagementNav = userManagementItems.length > 0 && {
    component: CNavGroup,
    name: "User Management",
    icon: <TeamOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: userManagementItems,
  };

  // ---------- M1. ADMINISTRATION & COMMON MASTERS ----------
  const adminMastersNav = {
    component: CNavGroup,
    name: "Administration Masters",
    icon: <SettingOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      {
        component: CNavItem,
        name: "Company & Facility",
        to: "/masters/company",
      },
      {
        component: CNavItem,
        name: "Location Master",
        to: "/masters/location",
      },
      {
        component: CNavItem,
        name: "Department Master",
        to: "/masters/department",
      },
      {
        component: CNavItem,
        name: "Designation Master",
        to: "/masters/designation",
      },
     
      {
        component: CNavItem,
        name: "Customer ",
        to: "/masters/party",
      },
      {
        component: CNavItem,
        name: "Vendor & Service Provider",
        to: "/masters/vendor",
      },
      {
        component: CNavItem,
        name: "Transporter Master",
        to: "/masters/transporter",
      },
      {
        component: CNavItem,
        name: "Vehicle Master",
        to: "/masters/vehicle",
      },
 
      {
        component: CNavItem,
        name: "SetAlertTime Master",
        to: "/SetAlertTime",
      },
      {
        component: CNavItem,
        name: "Acknowledgement Time",
        to: "/masters/acknowledgement-time",
      },
    ],
  };

  // ---------- M2. OPERATIONAL MASTERS ----------
  const operationalMastersNav = {
    component: CNavGroup,
    name: "Operational Masters",
    icon: <DatabaseOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      {
        component: CNavItem,
        name: "Asset Category",
        to: "/masters/asset-category",
      },
      {
        component: CNavItem,
        name: "Machinery & Asset",
        to: "/masters/asset",
      },
      {
        component: CNavItem,
        name: "Material Master",
        to: "/masters/material",
      },
      {
        component: CNavItem,
        name: "Unit of Measurement",
        to: "/masters/uom",
      },
    
      {
        component: CNavItem,
        name: "Expense Category",
        to: "/masters/expense-category",
      },
      {
        component: CNavItem,
        name: "Compliance Doc Category",
        to: "/masters/compliance-category",
      },
      {
        component: CNavItem,
        name: "Purpose of Visit",
        to: "/masters/purpose-of-visit",
      },
      // {
      //   component: CNavItem,
      //   name: "Route & Destination",
      //   to: "/masters/route",
      // },
    ],
  };

  // ---------- M3. WORKFLOW & SYSTEM CONFIGURATION MASTERS ----------
  const workflowMastersNav = {
    component: CNavGroup,
    name: "Workflow & Config",
    icon: <ApartmentOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      {
        component: CNavItem,
        name: "Workflow & Approval Chain",
        to: "/masters/workflow",
      },
      {
        component: CNavItem,
        name: "Processing Time",
        to: "/masters/processing-time",
      },
      {
        component: CNavItem,
        name: "Notification & Escalation",
        to: "/masters/notification-rule",
      },
    ],
  };

  // ---------- M2. TRANSPORT & VEHICLE OPERATIONS ----------
  const transportNav = {
    component: CNavGroup,
    name: "Transport & Vehicles",
    icon: <CarOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      {
        component: CNavItem,
        name: "Gate Entry & Exit",
        to: "/transport/gate-entry",
      },
      {
        component: CNavItem,
        name: "Loading & Unloading",
        to: "/transport/loading-unloading",
      },
      {
        component: CNavItem,
        name: "Order & Dispatch",
        to: "/transport/dispatch",
      },
      {
        component: CNavItem,
        name: "Trip & Delivery",
        to: "/transport/trip",
      },
      {
        component: CNavItem,
        name: "Proof of Delivery",
        to: "/transport/pod",
      },
      {
        component: CNavItem,
        name: "Vehicle Return",
        to: "/transport/vehicle-return",
      },
      {
        component: CNavItem,
        name: "Transport Expenses",
        to: "/transport/expenses",
      },
      {
        component: CNavItem,
        name: "Vehicle Master",
        to: "/masters/vehicle",
      },
      {
        component: CNavItem,
        name: "Driver Master",
        to: "/masters/driver",
      },
    ],
  };

  // ---------- M3. WORK ALLOCATION & PERFORMANCE ----------
  const workAllocationNav = {
    component: CNavGroup,
    name: "Work Allocation",
    icon: (
      <CheckSquareOutlined className={`me-3 ${yellow}`} style={iconStyle} />
    ),
    items: [
      {
        component: CNavItem,
        name: "Task Management",
        to: "/work/tasks",
      },
      {
        component: CNavItem,
        name: "Deadline Extensions",
        to: "/work/deadline-extensions",
      },
      {
        component: CNavItem,
        name: "Performance Report",
        to: "/work/performance-report",
      },
    ],
  };

  // ---------- M4. COMPLIANCE, LICENCES & EXPIRY ----------
  const complianceNav = {
    component: CNavGroup,
    name: "Compliance & Expiry",
    icon: (
      <SafetyCertificateOutlined
        className={`me-3 ${yellow}`}
        style={iconStyle}
      />
    ),
    items: [
      {
        component: CNavItem,
        name: "Compliance Documents",
        to: "/compliance/documents",
      },
      {
        component: CNavItem,
        name: "Renewal Tracking",
        to: "/compliance/renewals",
      },
      {
        component: CNavItem,
        name: "Reminder Schedule",
        to: "/compliance/reminder-schedule",
      },
      {
        component: CNavItem,
        name: "Expiry Report",
        to: "/compliance/expiry-report",
      },
    ],
  };

  // ---------- M5. CENTRAL MONITORING, ALERTS & ESCALATION ----------
  const monitoringNav = {
    component: CNavGroup,
    name: "Monitoring & Alerts",
    icon: <AlertOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      {
        component: CNavItem,
        name: "Alert Center",
        to: "/monitoring/alerts",
      },
      {
        component: CNavItem,
        name: "Notification Log",
        to: "/monitoring/notification-log",
      },
      {
        component: CNavItem,
        name: "Alert & Escalation Rules",
        to: "/masters/notification-rule",
      },
    ],
  };

  // ---------- M6. MAINTENANCE & PURCHASE ----------
  const purchaseNav = {
    component: CNavGroup,
    name: "Maintenance & Purchase",
    icon: <ToolOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      {
        component: CNavItem,
        name: "Requests",
        to: "/purchase/requests",
      },
      {
        component: CNavItem,
        name: "Quotations & PO",
        to: "/purchase/orders",
      },
      {
        component: CNavItem,
        name: "Receipt & Closure",
        to: "/purchase/receipts",
      },
    ],
  };

  // ---------- M7. MATERIAL OUTWARD, REPAIR & REWORK ----------
  const materialOutwardNav = {
    component: CNavGroup,
    name: "Material Outward",
    icon: <ExportOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      {
        component: CNavItem,
        name: "Outward Register",
        to: "/material-outward/register",
      },
      {
        component: CNavItem,
        name: "Follow-up",
        to: "/material-outward/follow-up",
      },
      {
        component: CNavItem,
        name: "Return & Closure",
        to: "/material-outward/returns",
      },
    ],
  };

  // ---------- DIRECTOR TRIP REPORTS ----------
  const tripReportsNav = {
    component: CNavGroup,
    name: "Trip Reports",
    icon: <BarChartOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      { component: CNavItem, name: "Expense Report", to: "/reports/expenses" },
      { component: CNavItem, name: "Monthly Expense", to: "/reports/monthly-expenses" },
      { component: CNavItem, name: "Delay Trip Report", to: "/reports/delayed-trips" },
      { component: CNavItem, name: "Trip Performance", to: "/reports/trip-performance" },
    ],
  };

  // ---------- M8. AI ASSISTANT ----------
  const aiAssistantNav = {
    component: CNavItem,
    name: "AI Assistant",
    to: "/ai-assistant",
    icon: <RobotOutlined className={`me-3 ${yellow}`} style={iconStyle} />,
  };

  // ---------- FINAL NAV ARRAY ----------
  const navItems = [
    defaultDashboardNav,
    userManagementNav,
    adminMastersNav,
    operationalMastersNav,
    tripReportsNav,
    // workflowMastersNav,
    // transportNav,
    // workAllocationNav,
    // complianceNav,
    // monitoringNav,
    // purchaseNav,
    // materialOutwardNav,
    // aiAssistantNav,
  ].filter(Boolean);

  const navItems1 = []

  if(isAdminUser){

    return navItems;
  }else{
    return navItems1;

  }



};

export default useNav;
