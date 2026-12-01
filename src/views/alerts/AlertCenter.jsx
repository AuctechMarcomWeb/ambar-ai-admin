import React, { useState, useEffect, useContext, useRef } from "react";
import { Bell, Users, ShieldCheck, FileWarning, Banknote } from "lucide-react";
import { getRequest } from "../../Helpers";
import { AppContext } from "../../Context/AppContext";

import TaskAlerts from "./tasks/TaskAlerts";
import TenantCollectionAlerts from "./tenantCollections/TenantCollectionAlerts";
import CompanyAssetAlerts from "./companyAssets/CompanyAssetAlerts";
import OwnerPaymentAlerts from "./ownerPayments/OwnerPaymentAlerts";
import StaffDocumentAlerts from "./staffDocuments/StaffDocumentAlerts";

/* ── map alertName → days key ── */
const ALERT_NAME_MAP = {
  "Tenant Collection": "tenant",
  "Owner Payment": "owner",
  "Company Asset": "company",
  "Staff Document": "staff",
};

const DEFAULT_DAYS = { tenant: 7, owner: 7, company: 30, staff: 30 };

const AlertCenter = () => {
  const { user } = useContext(AppContext);

  const menuAccess = React.useMemo(() => {
    try {
      if (!user?.menuAccess) return {};
      return typeof user.menuAccess === "string"
        ? JSON.parse(user.menuAccess)
        : user.menuAccess;
    } catch { return {}; }
  }, [user?.menuAccess]);

  const isSuperAdmin = String(user?.role || "").trim().toLowerCase() === "superadmin";

  const [daysAhead, setDaysAhead] = useState(DEFAULT_DAYS);
  const [activeTab, setActiveTab] = useState(null);
  const [counts, setCounts] = useState({ task: 0, tenant: 0, owner: 0, company: 0, staff: 0 });
  const [errorMessage, setErrorMessage] = useState("");

  /* ── single load function — no closures, no stale state ── */
  const load = async () => {
    setErrorMessage("");

    // STEP 1: fetch AlertTime config
    let days = { ...DEFAULT_DAYS };
    try {
      const res = await getRequest("AlertTime?PageNumber=1&PageSize=100");
      if (res?.data?.success && Array.isArray(res.data.data)) {
        res.data.data.forEach((item) => {
          const key = ALERT_NAME_MAP[item.alertName];
          if (key && item.status === "Active" && item.days > 0) {
            days[key] = item.days;
          }
        });
        setDaysAhead({ ...days });
      }
    } catch (e) {
      console.error("AlertTime fetch error:", e);
    }

    // STEP 2: use those days directly in all alert API calls
    const isAdmin = String(user?.role || "").trim().toLowerCase() === "superadmin";
    const sourceId = user?.sourceId ?? user?.SourceId ?? user?.sourceID;
    const isTenant = String(user?.role || "").trim().toLowerCase() === "tenant";

    // Task
    try {
      const url = isAdmin ? "TaskAlert/alerts" : `TaskAlert/alerts?assignPersonId=${sourceId || ""}`;
      const r = await getRequest(url);
      if (r?.data?.success) setCounts(p => ({ ...p, task: r.data.data?.length || 0 }));
    } catch (e) { console.error(e); }

    // Tenant
    try {
      const url = isTenant
        ? `dashboard/tenant-payment-alerts?tenantId=${sourceId}&daysAhead=${days.tenant}`
        : `dashboard/tenant-payment-alerts?daysAhead=${days.tenant}`;
      const r = await getRequest(url);
      if (r?.data?.success) setCounts(p => ({ ...p, tenant: r.data.data?.alerts?.length || 0 }));
    } catch (e) { console.error(e); }

    // Owner
    try {
      const r = await getRequest(`dashboard/owner-payment-alerts?daysAhead=${days.owner}`);
      if (r?.data?.success) setCounts(p => ({ ...p, owner: r.data.data?.alerts?.length || 0 }));
    } catch (e) { console.error(e); }

    // Company
    try {
      const r = await getRequest(`dashboard/company-asset-alerts?daysAhead=${days.company}`);
      if (r?.data?.success) setCounts(p => ({ ...p, company: r.data.data?.alerts?.length || 0 }));
    } catch (e) { console.error(e); }

    // Staff
    try {
      const r = await getRequest(`dashboard/staff-expiry-alerts?daysAhead=${days.staff}`);
      if (r?.data?.success) setCounts(p => ({ ...p, staff: r.data.data?.alerts?.length || 0 }));
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user]);

  /* ── tabs ── */
  const allTabsConfig = [
    { key: "task",    menuKey: "alerts_taskalert",   labelFull: "Task Alerts",        labelShort: "Tasks",   icon: Bell,     badgeColor: "bg-[#C74634]", component: <TaskAlerts /> },
    { key: "tenant",  menuKey: "alerts_tenant",      labelFull: "Tenant Collections", labelShort: "Tenant",  icon: Users,    badgeColor: "bg-[#2E8B57]", component: <TenantCollectionAlerts daysAhead={daysAhead.tenant} /> },
    { key: "owner",   menuKey: "alerts_owner",       labelFull: "Owner Payments",     labelShort: "Owner",   icon: Banknote, badgeColor: "bg-[#2B6D8F]", component: <OwnerPaymentAlerts daysAhead={daysAhead.owner} /> },
    { key: "company", menuKey: "alerts_companyassets",labelFull: "Company Assets",    labelShort: "Company", icon: ShieldCheck, badgeColor: "bg-[#7C3AED]", component: <CompanyAssetAlerts daysAhead={daysAhead.company} /> },
    { key: "staff",   menuKey: "alerts_staff",       labelFull: "Staff Documents",    labelShort: "Staff",   icon: FileWarning, badgeColor: "bg-[#EA580C]", component: <StaffDocumentAlerts daysAhead={daysAhead.staff} /> },
  ];

  const tabsConfig = isSuperAdmin
    ? allTabsConfig
    : allTabsConfig.filter((t) => menuAccess[t.menuKey] === true);

  useEffect(() => {
    if (tabsConfig.length > 0) {
      setActiveTab((prev) => tabsConfig.some((t) => t.key === prev) ? prev : tabsConfig[0].key);
    }
  }, [tabsConfig.length]);

  return (
    <div className="min-h-screen bg-slate-100 p-2 sm:p-4">
      {errorMessage && (
        <div className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700">{errorMessage}</div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Header */}
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#c89a3d] to-[#a67c2e]">
              <Bell className="h-5 w-5 text-white" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900">Notice & Alerts Center</h4>
              <p className="text-sm text-gray-500">Monitor all alerts and notifications in one place</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 bg-gray-50 p-3">
          {tabsConfig.length === 0 ? (
            <p className="px-2 py-1 text-sm text-gray-500">No alert sections are assigned to your account.</p>
          ) : (
            <div className="hide-scrollbar flex gap-2 overflow-x-auto">
              {tabsConfig.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex cursor-pointer items-center gap-2 whitespace-nowrap !rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "border-blue-300 bg-blue-100 text-blue-600 shadow-sm"
                        : "border-gray-200 bg-white text-slate-600 hover:border-amber-600 hover:bg-slate-50 hover:text-amber-600"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.labelFull}</span>
                    <span className="inline sm:hidden">{tab.labelShort}</span>
                    <span className={`ml-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold text-white ${tab.badgeColor}`}>
                      {counts[tab.key] || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          {tabsConfig.find((t) => t.key === activeTab)?.component}
        </div>
      </div>
    </div>
  );
};

export default AlertCenter;
