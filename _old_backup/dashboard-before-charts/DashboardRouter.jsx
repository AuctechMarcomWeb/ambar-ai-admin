/* eslint-disable prettier/prettier */
import React, { useContext, useState } from "react";
import { Select } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { AppContext } from "../../Context/AppContext";
import { ROLES, ROLE_LABELS, normalizeRole } from "../../constants/roles";

import AdminDashboard from "./admin/AdminDashboard";
import DirectorDashboard from "./director/DirectorDashboard";
import SuperAdminDashboard from "./superAdmin/SuperAdminDashboard";
import HodDashboard from "./hod/HodDashboard";
import TransportManagerDashboard from "./transportManager/TransportManagerDashboard";
import DispatchDashboard from "./dispatch/DispatchDashboard";
import GateDashboard from "./gate/GateDashboard";
import LoadingDashboard from "./loading/LoadingDashboard";
import EmployeeDashboard from "./employee/EmployeeDashboard";
import DriverTransporterDashboard from "./driverTransporter/DriverTransporterDashboard";

// Role -> dashboard
const DASHBOARDS = {
  [ROLES.DIRECTOR]: DirectorDashboard,
  [ROLES.SUPERADMIN]: SuperAdminDashboard,
  [ROLES.ADMIN]: AdminDashboard,
  [ROLES.HOD]: HodDashboard,
  [ROLES.TRANSPORT_MANAGER]: TransportManagerDashboard,
  [ROLES.DISPATCH]: DispatchDashboard,
  [ROLES.GATE]: GateDashboard,
  [ROLES.LOADING]: LoadingDashboard,
  [ROLES.EMPLOYEE]: EmployeeDashboard,
  [ROLES.DRIVER_TRANSPORTER]: DriverTransporterDashboard,
};

// Dummy mode: allow previewing every role's dashboard (remove when real login is ready)
const ROLE_PREVIEW = true;
const PREVIEW_KEY = "amber_dashboard_role";

const DashboardRouter = () => {
  const { user } = useContext(AppContext);
  const userRole = normalizeRole(user?.role) || ROLES.ADMIN;

  const [previewRole, setPreviewRole] = useState(
    () => (ROLE_PREVIEW && localStorage.getItem(PREVIEW_KEY)) || userRole,
  );

  const activeRole = ROLE_PREVIEW && DASHBOARDS[previewRole] ? previewRole : userRole;
  const Dashboard = DASHBOARDS[activeRole] || AdminDashboard;

  const handleChange = (value) => {
    setPreviewRole(value);
    localStorage.setItem(PREVIEW_KEY, value);
  };

  return (
    <>
      {ROLE_PREVIEW && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 8,
            padding: "4px 5px 8px",
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: "#667085" }}>
            <EyeOutlined /> View as role
          </span>
          <Select
            value={activeRole}
            onChange={handleChange}
            size="small"
            style={{ width: 220 }}
            options={Object.values(ROLES).map((role) => ({
              value: role,
              label: ROLE_LABELS[role],
            }))}
          />
        </div>
      )}
      <Dashboard />
    </>
  );
};

export default DashboardRouter;
