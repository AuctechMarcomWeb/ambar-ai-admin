import React, { useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CContainer,
  CHeader,
  CHeaderNav,
  CHeaderToggler,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilMenu } from "@coreui/icons";
import { AppHeaderDropdown } from "./header/index";
import { AppContext } from "../Context/AppContext";
import NotificationBell from "./NotificationBell";
import MenuSearch from "./MenuSearch";
import logo from "../assets/auctech-logo.png";

const getMenuAccess = (menuAccess) => {
  if (!menuAccess) return {};
  if (typeof menuAccess === "object") return menuAccess;

  try {
    return JSON.parse(menuAccess);
  } catch {
    return {};
  }
};

const AppHeader = () => {
  const dispatch = useDispatch();
  const sidebarShow = useSelector((state) => state.sidebarShow);
  const { user } = useContext(AppContext);
  const role = user?.role || user?.user?.role || "";
  const normalizedRole = String(role)
    .trim()
    .toLowerCase()
    .replace(/[\s_-]/g, "");
  const menuAccess = getMenuAccess(user?.menuAccess);
  const isAdmin = normalizedRole === "superadmin";
  const hasAllAlertAccess = Boolean(menuAccess.alerts);
  const alertAccess = {
    staff: isAdmin || hasAllAlertAccess || Boolean(menuAccess.alerts_staff),
    owner: isAdmin || hasAllAlertAccess || Boolean(menuAccess.alerts_owner),
    tenant: isAdmin || hasAllAlertAccess || Boolean(menuAccess.alerts_tenant),
    asset:
      isAdmin || hasAllAlertAccess || Boolean(menuAccess.alerts_companyassets),
    taskAlert:
      isAdmin || hasAllAlertAccess || Boolean(menuAccess.alerts_taskalert),
  };
  const canSeeNotifications =
    isAdmin || Object.values(alertAccess).some(Boolean);

  return (
    <CHeader
      position="sticky"
      className="p-0"
      style={{
        background: "#fff",
        borderBottom: "1px solid #e5e7eb",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      }}
    >
      <CContainer
        fluid
        className="d-flex flex-wrap align-items-center justify-content-between px-2 px-sm-3"
        style={{ minHeight: 56 }}
      >
        <div className="d-flex align-items-center gap-2" style={{ flex: "0 0 auto" }}>
          <CHeaderToggler
            aria-label="Toggle navigation"
            onClick={() => dispatch({ type: "set", sidebarShow: !sidebarShow })}
            style={{ color: "#111827", marginInlineStart: 0, flexShrink: 0 }}
          >
            <CIcon icon={cilMenu} size="lg" />
          </CHeaderToggler>

          <div className="app-header-mobile-logo">
            <img src={logo} alt="Company logo" />
          </div>
        </div>

        {/* Search Bar - Center */}
        {/* <div className="app-header-search-wrapper">
          <MenuSearch />
        </div> */}

        {/* Right Side Actions */}
        <CHeaderNav className="d-flex align-items-center gap-2 gap-sm-3">
          {canSeeNotifications && <NotificationBell alertAccess={alertAccess} />}
          <div className="app-header-profile d-flex align-items-center min-w-0">
            <AppHeaderDropdown />
          </div>
        </CHeaderNav>
      </CContainer>

      <style>{`
        .app-header-profile { max-width: min(260px, calc(100vw - 110px)); }
        .app-header-profile > * { min-width: 0; }
        .app-header-mobile-logo { display: none; }
        .app-header-search-wrapper { 
          flex: 1; 
          display: flex; 
          justify-content: center;
          align-items: center;
          max-width: 600px;
          margin: 0 16px;
        }
        
        @media (max-width: 1200px) {
          .app-header-search-wrapper { 
            max-width: 500px;
            margin: 0 12px;
          }
        }

        @media (max-width: 991px) {
          .app-header-search-wrapper { 
            max-width: 400px;
            margin: 0 8px;
          }
        }

        @media (max-width: 767px) {
          .app-header-search-wrapper { 
            order: 3;
            flex: 1 1 100%;
            max-width: 100%;
            margin: 8px 0 0 0;
          }
        }
        
        @media (max-width: 575.98px) {
          .app-header-profile { display: flex !important; max-width: none; }
          .app-header-profile .d-flex > div:first-child { display: none !important; }
          .app-header-profile .d-flex { gap: 4px !important; }
          .app-header-mobile-logo { 
            display: flex; 
            position: relative;
            left: 0;
            top: 0;
            width: 120px; 
            height: 40px; 
            transform: none;
            align-items: center; 
            justify-content: center; 
            pointer-events: none; 
          }
          .app-header-mobile-logo img { 
            display: block; 
            width: 100%; 
            height: 100%; 
            object-fit: contain; 
          }
          .app-header-search-wrapper { 
            margin: 6px 0 0 0;
          }
        }
      `}</style>
    </CHeader>
  );
};

export default AppHeader;
