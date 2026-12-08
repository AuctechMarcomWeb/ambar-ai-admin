import React, { useEffect, useState, useContext } from "react";
import { AppContent, AppSidebar, AppFooter, AppHeader } from "../components";
import { getRequest } from "../Helpers";
import { useNavigate } from "react-router-dom";
import { deleteCookie } from "../Hooks/cookie";
import { AppContext } from "../Context/AppContext";
import { useRoles } from "../Context/AuthContext";

const DefaultLayout = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const { setRole } = useRoles();
  const { setUser } = useContext(AppContext);

  useEffect(() => {
    // Profile ek baar fetch karo — empty dependency array ensures single call
    getRequest("auth/profile")
      .then((res) => {
        const profile = res?.data?.data;
        setUserData(profile);
        setUser(profile);
        setRole(profile?.roles?.[0] || profile?.role || "");
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          deleteCookie("AmberAI");
          deleteCookie("username");
          navigate("/login");
        } else {
          console.error("Profile fetch error:", error.message);
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // ← empty array: runs once on mount only

  return (
    <div>
      <AppSidebar userData={userData} />

      <div
        className="wrapper d-flex flex-column min-vh-100"
        style={{ position: "relative", zIndex: 1 }}
      >
        <AppHeader userData={userData} />

        <div className="body flex-grow-1">
          <AppContent userData={userData} />
        </div>

        <AppFooter userData={userData} />
      </div>
    </div>
  );
};

export default DefaultLayout;
