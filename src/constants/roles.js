// ============================================
// ROLES (same as backend enum Role)
// ============================================
export const ROLES = {
  DIRECTOR: "DIRECTOR",
  SUPERADMIN: "SUPERADMIN",
  ADMIN: "ADMIN",
  HOD: "HOD",
  TRANSPORT_MANAGER: "TRANSPORT_MANAGER",
  DISPATCH: "DISPATCH",
  GATE: "GATE",
  LOADING: "LOADING",
  EMPLOYEE: "EMPLOYEE",
  DRIVER_TRANSPORTER: "DRIVER_TRANSPORTER",
  FLEET_CONTROLLER: "FLEET_CONTROLLER",
};

export const ROLE_LABELS = {
  DIRECTOR: "Director",
  SUPERADMIN: "Super Admin",
  ADMIN: "Admin",
  HOD: "HOD / Reporting Senior",
  TRANSPORT_MANAGER: "Transport Manager",
  DISPATCH: "Dispatch Personnel",
  GATE: "Gate & Security Staff",
  LOADING: "Loading & Unloading Staff",
  EMPLOYEE: "Employee / Operator",
  DRIVER_TRANSPORTER: "Driver / Transporter",
  FLEET_CONTROLLER: "Fleet Controller",
};

// Any role text ("SuperAdmin", "Transport Manager", "Gate & Security Staff"...) -> enum value
const ALIASES = {
  DIRECTOR: ["director"],
  SUPERADMIN: ["superadmin", "systemadministrator", "sysadmin"],
  ADMIN: ["admin"],
  HOD: ["hod", "reportingsenior", "headofdepartment"],
  TRANSPORT_MANAGER: ["transportmanager"],
  DISPATCH: ["dispatch", "dispatchpersonnel"],
  GATE: ["gate", "gatesecuritystaff", "gatesecurity", "security"],
  LOADING: ["loading", "loadingunloadingstaff", "loadingunloading"],
  EMPLOYEE: ["employee", "employeeoperator", "operator", "staff"],
  DRIVER_TRANSPORTER: ["drivertransporter", "driver", "transporter"],
  FLEET_CONTROLLER: ["fleetcontroller", "fleet"],
};

export const normalizeRole = (role) => {
  const text = String(role || "").toLowerCase().replace(/[^a-z]/g, "");
  if (!text) return null;
  const match = Object.entries(ALIASES).find(([, list]) => list.includes(text));
  return match ? match[0] : null;
};
