/* eslint-disable prettier/prettier */
import React from "react";

// ─────────────────────────────────────────────────────────────────────────────
// All routes use React.lazy so each page chunk is loaded only when navigated to.
// This converts 50+ eager imports into on-demand splits — initial load drops
// from ~27 MB JS to only the chunks needed for the current page.
// ─────────────────────────────────────────────────────────────────────────────

const lazy = (fn) => React.lazy(fn);

// Dashboard
const DashboardRouter   = lazy(() => import("./views/dashboard/DashboardRouter"));
const AdminDashboard    = lazy(() => import("./views/dashboard/admin/AdminDashboard"));

// User Management
const UserList          = lazy(() => import("./views/user/UserList/UserList"));
const UserAccess        = lazy(() => import("./views/user/UserAccess/UserAccess"));
const UserMenuAccess    = lazy(() => import("./views/user/UserMenuAccess"));

// Masters
const RoleList              = lazy(() => import("./views/masters/role/RoleList"));
const CompanyList           = lazy(() => import("./views/masters/company/CompanyList"));
const LocationList          = lazy(() => import("./views/masters/location/LocationList"));
const DepartmentList        = lazy(() => import("./views/masters/department/DepartmentList"));
const DesignationList       = lazy(() => import("./views/masters/designation/DesignationList"));
const EmployeeList          = lazy(() => import("./views/masters/employee/EmployeeList"));
const PartyList             = lazy(() => import("./views/masters/party/PartyList"));
const VendorList            = lazy(() => import("./views/masters/vendor/VendorList"));
const TransporterList       = lazy(() => import("./views/masters/transporter/TransporterList"));
const VehicleList           = lazy(() => import("./views/masters/vehicle/VehicleList"));
const DriverList            = lazy(() => import("./views/masters/driver/DriverList"));
const AssetList             = lazy(() => import("./views/masters/asset/AssetList"));
const AssetCategoryList     = lazy(() => import("./views/masters/assetCategory/AssetCategoryList"));
const PurposeOfVisitList    = lazy(() => import("./views/masters/purposeOfVisit/PurposeOfVisitList"));
const MaterialList          = lazy(() => import("./views/masters/material/MaterialList"));
const ExpenseCategoryList   = lazy(() => import("./views/masters/expenseCategory/ExpenseCategoryList"));
const ComplianceCategoryList= lazy(() => import("./views/masters/complianceCategory/ComplianceCategoryList"));
const UomList               = lazy(() => import("./views/masters/uom/UomList"));
const RouteList             = lazy(() => import("./views/masters/route/RouteList"));
const WorkflowList          = lazy(() => import("./views/masters/workflow/WorkflowList"));
const ProcessingTimeList    = lazy(() => import("./views/masters/processingTime/ProcessingTimeList"));
const NotificationRuleList  = lazy(() => import("./views/masters/notificationRule/NotificationRuleList"));
const SetAlertTimeMaster    = lazy(() => import("./views/masters/SetAlertTime/SetAlertTime"));
const AcknowledgementTimeMaster = lazy(() => import("./views/masters/acknowledgementTime/AcknowledgementTimeMaster"));

// Operational Modules
const GateEntryList         = lazy(() => import("./views/transport/gateEntry/GateEntryList"));
const LoadingUnloadingList  = lazy(() => import("./views/transport/loadingUnloading/LoadingUnloadingList"));
const DispatchList          = lazy(() => import("./views/transport/dispatch/DispatchList"));
const TripList              = lazy(() => import("./views/transport/trip/TripList"));
const PodList               = lazy(() => import("./views/transport/pod/PodList"));
const VehicleReturnList     = lazy(() => import("./views/transport/vehicleReturn/VehicleReturnList"));
const TransportExpenseList  = lazy(() => import("./views/transport/transportExpense/TransportExpenseList"));
const TaskList              = lazy(() => import("./views/workAllocation/task/TaskList"));
const DeadlineExtensionList = lazy(() => import("./views/workAllocation/deadlineExtension/DeadlineExtensionList"));
const PerformanceReportList = lazy(() => import("./views/workAllocation/performanceReport/PerformanceReportList"));
const ComplianceDocumentList= lazy(() => import("./views/compliance/complianceDocument/ComplianceDocumentList"));
const RenewalList           = lazy(() => import("./views/compliance/renewal/RenewalList"));
const ReminderScheduleList  = lazy(() => import("./views/compliance/reminderSchedule/ReminderScheduleList"));
const ComplianceReportList  = lazy(() => import("./views/compliance/complianceReport/ComplianceReportList"));
const AlertCenterList       = lazy(() => import("./views/monitoring/alertCenter/AlertCenterList"));
const NotificationLogList   = lazy(() => import("./views/monitoring/notificationLog/NotificationLogList"));
// Director trip reports
const ExpenseReport         = lazy(() => import("./views/reports/ExpenseReport"));
const MonthlyExpenseReport  = lazy(() => import("./views/reports/MonthlyExpenseReport"));
const DelayedTripsReport    = lazy(() => import("./views/reports/DelayedTripsReport"));
const TripPerformanceReport = lazy(() => import("./views/reports/TripPerformanceReport"));
const PurchaseRequestList   = lazy(() => import("./views/purchase/purchaseRequest/PurchaseRequestList"));
const PurchaseOrderList     = lazy(() => import("./views/purchase/purchaseOrder/PurchaseOrderList"));
const GoodsReceiptList      = lazy(() => import("./views/purchase/goodsReceipt/GoodsReceiptList"));
const OutwardRegisterList   = lazy(() => import("./views/materialOutward/outwardRegister/OutwardRegisterList"));
const OutwardFollowupList   = lazy(() => import("./views/materialOutward/outwardFollowup/OutwardFollowupList"));
const MaterialReturnList    = lazy(() => import("./views/materialOutward/materialReturn/MaterialReturnList"));
const AIAssistant           = lazy(() => import("./views/aiAssistant/AIAssistant"));

const routes = [
  // Dashboard
  { path: "/dashboard",        element: DashboardRouter },
  { path: "/admin-dashboard",  element: AdminDashboard,  permissionKey: "dashboard_admin" },

  // User Management
  { path: "/user-list",        element: UserList,         permissionKey: "usermgmt_list" },
  { path: "/user-access",      element: UserAccess,       permissionKey: "usermgmt_access" },
  { path: "/user-menu-access", element: UserMenuAccess,   permissionKey: "usermgmt_menu" },

  // Masters
  { path: "/role-master",                     element: RoleList,              permissionKey: "masters_role" },
  { path: "/masters/company",                 element: CompanyList },
  { path: "/masters/location",                element: LocationList },
  { path: "/masters/department",              element: DepartmentList },
  { path: "/masters/designation",             element: DesignationList },
  { path: "/masters/employee",                element: EmployeeList },
  { path: "/masters/party",                   element: PartyList },
  { path: "/masters/vendor",                  element: VendorList },
  { path: "/masters/transporter",             element: TransporterList },
  { path: "/masters/vehicle",                 element: VehicleList },
  { path: "/masters/driver",                  element: DriverList },
  { path: "/masters/purpose-of-visit",        element: PurposeOfVisitList },
  { path: "/masters/asset-category",          element: AssetCategoryList },
  { path: "/masters/uom",                     element: UomList },
  { path: "/masters/asset",                   element: AssetList },
  { path: "/masters/material",                element: MaterialList },
  { path: "/masters/expense-category",        element: ExpenseCategoryList },
  { path: "/masters/compliance-category",     element: ComplianceCategoryList },
  { path: "/masters/route",                   element: RouteList },
  { path: "/masters/workflow",                element: WorkflowList },
  { path: "/masters/processing-time",         element: ProcessingTimeList },
  { path: "/masters/notification-rule",       element: NotificationRuleList },
  { path: "/masters/acknowledgement-time",    element: AcknowledgementTimeMaster },
  { path: "/SetAlertTime",                    element: SetAlertTimeMaster,    permissionKey: "SetAlertTime" },

  // Transport
  { path: "/transport/gate-entry",            element: GateEntryList },
  { path: "/transport/loading-unloading",     element: LoadingUnloadingList },
  { path: "/transport/dispatch",              element: DispatchList },
  { path: "/transport/trip",                  element: TripList },
  { path: "/transport/pod",                   element: PodList },
  { path: "/transport/vehicle-return",        element: VehicleReturnList },
  { path: "/transport/expenses",              element: TransportExpenseList },

  // Director trip reports
  { path: "/reports/expenses",                element: ExpenseReport },
  { path: "/reports/monthly-expenses",        element: MonthlyExpenseReport },
  { path: "/reports/delayed-trips",           element: DelayedTripsReport },
  { path: "/reports/trip-performance",        element: TripPerformanceReport },

  // Work Allocation
  { path: "/work/tasks",                      element: TaskList },
  { path: "/work/deadline-extensions",        element: DeadlineExtensionList },
  { path: "/work/performance-report",         element: PerformanceReportList },

  // Compliance
  { path: "/compliance/documents",            element: ComplianceDocumentList },
  { path: "/compliance/renewals",             element: RenewalList },
  { path: "/compliance/reminder-schedule",    element: ReminderScheduleList },
  { path: "/compliance/expiry-report",        element: ComplianceReportList },

  // Monitoring
  { path: "/monitoring/alerts",               element: AlertCenterList },
  { path: "/monitoring/notification-log",     element: NotificationLogList },

  // Purchase
  { path: "/purchase/requests",               element: PurchaseRequestList },
  { path: "/purchase/orders",                 element: PurchaseOrderList },
  { path: "/purchase/receipts",               element: GoodsReceiptList },

  // Material Outward
  { path: "/material-outward/register",       element: OutwardRegisterList },
  { path: "/material-outward/follow-up",      element: OutwardFollowupList },
  { path: "/material-outward/returns",        element: MaterialReturnList },

  // AI
  { path: "/ai-assistant",                    element: AIAssistant },
];

export default routes;
