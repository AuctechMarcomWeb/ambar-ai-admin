/* eslint-disable prettier/prettier */
import React from "react";

// Dashboard
import DashboardRouter from "./views/dashboard/DashboardRouter";
import AdminDashboard from "./views/dashboard/admin/AdminDashboard";

// User Management
import UserList from "./views/user/UserList/UserList";
import UserAccess from "./views/user/UserAccess/UserAccess";
import UserMenuAccess from "./views/user/UserMenuAccess";

// Masters
import RoleList from "./views/masters/role/RoleList";
import CompanyList from "./views/masters/company/CompanyList";
import LocationList from "./views/masters/location/LocationList";
import DepartmentList from "./views/masters/department/DepartmentList";
import DesignationList from "./views/masters/designation/DesignationList";
import EmployeeList from "./views/masters/employee/EmployeeList";
import PartyList from "./views/masters/party/PartyList";
import VendorList from "./views/masters/vendor/VendorList";
import TransporterList from "./views/masters/transporter/TransporterList";
import VehicleList from "./views/masters/vehicle/VehicleList";
import DriverList from "./views/masters/driver/DriverList";
import AssetList from "./views/masters/asset/AssetList";
import AssetCategoryList from "./views/masters/assetCategory/AssetCategoryList";
import PurposeOfVisitList from "./views/masters/purposeOfVisit/PurposeOfVisitList";
import MaterialList from "./views/masters/material/MaterialList";
import UomList from "./views/masters/uom/UomList";
import ExpenseCategoryList from "./views/masters/expenseCategory/ExpenseCategoryList";
import ComplianceCategoryList from "./views/masters/complianceCategory/ComplianceCategoryList";
import RouteList from "./views/masters/route/RouteList";
import WorkflowList from "./views/masters/workflow/WorkflowList";
import ProcessingTimeList from "./views/masters/processingTime/ProcessingTimeList";
import NotificationRuleList from "./views/masters/notificationRule/NotificationRuleList";
import SetAlertTimeMaster from "./views/masters/SetAlertTime/SetAlertTime"

// Operational Modules (M2 - M8)
import GateEntryList from "./views/transport/gateEntry/GateEntryList";
import LoadingUnloadingList from "./views/transport/loadingUnloading/LoadingUnloadingList";
import DispatchList from "./views/transport/dispatch/DispatchList";
import TripList from "./views/transport/trip/TripList";
import PodList from "./views/transport/pod/PodList";
import VehicleReturnList from "./views/transport/vehicleReturn/VehicleReturnList";
import TransportExpenseList from "./views/transport/transportExpense/TransportExpenseList";
import TaskList from "./views/workAllocation/task/TaskList";
import DeadlineExtensionList from "./views/workAllocation/deadlineExtension/DeadlineExtensionList";
import PerformanceReportList from "./views/workAllocation/performanceReport/PerformanceReportList";
import ComplianceDocumentList from "./views/compliance/complianceDocument/ComplianceDocumentList";
import RenewalList from "./views/compliance/renewal/RenewalList";
import ReminderScheduleList from "./views/compliance/reminderSchedule/ReminderScheduleList";
import ComplianceReportList from "./views/compliance/complianceReport/ComplianceReportList";
import AlertCenterList from "./views/monitoring/alertCenter/AlertCenterList";
import NotificationLogList from "./views/monitoring/notificationLog/NotificationLogList";
import PurchaseRequestList from "./views/purchase/purchaseRequest/PurchaseRequestList";
import PurchaseOrderList from "./views/purchase/purchaseOrder/PurchaseOrderList";
import GoodsReceiptList from "./views/purchase/goodsReceipt/GoodsReceiptList";
import OutwardRegisterList from "./views/materialOutward/outwardRegister/OutwardRegisterList";
import OutwardFollowupList from "./views/materialOutward/outwardFollowup/OutwardFollowupList";
import MaterialReturnList from "./views/materialOutward/materialReturn/MaterialReturnList";
import AIAssistant from "./views/aiAssistant/AIAssistant";


// Database Management

const routes = [
  // Dashboard
  {
    path: "/dashboard",
    element: DashboardRouter,
  },
  {
    path: "/admin-dashboard",
    element: AdminDashboard,
    permissionKey: "dashboard_admin",
  },

  // User Management (NEW)
  {
    path: "/user-list",
    element: UserList,
    permissionKey: "usermgmt_list",
  },
  {
    path: "/user-access",
    element: UserAccess,
    permissionKey: "usermgmt_access",
  },
  {
    path: "/user-menu-access",
    element: UserMenuAccess,
    permissionKey: "usermgmt_menu",
  },

  // Masters
  {
    path: "/role-master",
    element: RoleList,
    permissionKey: "masters_role",
  },
  {
    path: "/masters/company",
    element: CompanyList,
  },
  {
    path: "/masters/location",
    element: LocationList,
  },
  {
    path: "/masters/department",
    element: DepartmentList,
  },
  {
    path: "/masters/designation",
    element: DesignationList,
  },
  {
    path: "/masters/employee",
    element: EmployeeList,
  },
  {
    path: "/masters/party",
    element: PartyList,
  },
  {
    path: "/masters/vendor",
    element: VendorList,
  },
  {
    path: "/masters/transporter",
    element: TransporterList,
  },
  {
    path: "/masters/vehicle",
    element: VehicleList,
  },
  {
    path: "/masters/driver",
    element: DriverList,
  },
  {
    path: "/masters/purpose-of-visit",
    element: PurposeOfVisitList,
  },
  {
    path: "/masters/asset-category",
    element: AssetCategoryList,
  },
  {
    path: "/masters/asset",
    element: AssetList,
  },
  {
    path: "/masters/material",
    element: MaterialList,
  },
  {
    path: "/masters/uom",
    element: UomList,
  },
  {
    path: "/masters/expense-category",
    element: ExpenseCategoryList,
  },
  {
    path: "/masters/compliance-category",
    element: ComplianceCategoryList,
  },
  {
    path: "/masters/route",
    element: RouteList,
  },
  {
    path: "/masters/workflow",
    element: WorkflowList,
  },
  {
    path: "/masters/processing-time",
    element: ProcessingTimeList,
  },
  {
    path: "/masters/notification-rule",
    element: NotificationRuleList,
  },
  {
    path: "/SetAlertTime",
    element: SetAlertTimeMaster,
    permissionKey: "SetAlertTime",
  },
 
  // ---------- Operational Modules (M2 - M8) ----------
  {
    path: "/transport/gate-entry",
    element: GateEntryList,
  },
  {
    path: "/transport/loading-unloading",
    element: LoadingUnloadingList,
  },
  {
    path: "/transport/dispatch",
    element: DispatchList,
  },
  {
    path: "/transport/trip",
    element: TripList,
  },
  {
    path: "/transport/pod",
    element: PodList,
  },
  {
    path: "/transport/vehicle-return",
    element: VehicleReturnList,
  },
  {
    path: "/transport/expenses",
    element: TransportExpenseList,
  },
  {
    path: "/work/tasks",
    element: TaskList,
  },
  {
    path: "/work/deadline-extensions",
    element: DeadlineExtensionList,
  },
  {
    path: "/work/performance-report",
    element: PerformanceReportList,
  },
  {
    path: "/compliance/documents",
    element: ComplianceDocumentList,
  },
  {
    path: "/compliance/renewals",
    element: RenewalList,
  },
  {
    path: "/compliance/reminder-schedule",
    element: ReminderScheduleList,
  },
  {
    path: "/compliance/expiry-report",
    element: ComplianceReportList,
  },
  {
    path: "/monitoring/alerts",
    element: AlertCenterList,
  },
  {
    path: "/monitoring/notification-log",
    element: NotificationLogList,
  },
  {
    path: "/purchase/requests",
    element: PurchaseRequestList,
  },
  {
    path: "/purchase/orders",
    element: PurchaseOrderList,
  },
  {
    path: "/purchase/receipts",
    element: GoodsReceiptList,
  },
  {
    path: "/material-outward/register",
    element: OutwardRegisterList,
  },
  {
    path: "/material-outward/follow-up",
    element: OutwardFollowupList,
  },
  {
    path: "/material-outward/returns",
    element: MaterialReturnList,
  },
  {
    path: "/ai-assistant",
    element: AIAssistant,
  },
];

export default routes;
