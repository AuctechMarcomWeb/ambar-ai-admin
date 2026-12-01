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
    const savedUser = localStorage.getItem("TMFS");
    // if (!savedUser) return
    const parsedUser = JSON.parse(savedUser);
    setUserData(parsedUser);

    // Dummy mode: Auth/profile API removed (backend not connected).
    // Without a user, AppContent shows only a loading spinner on every page.
    const profile = {
      name: parsedUser?.name || "Admin",
      fullName: parsedUser?.fullName || "Admin",
      role: "SuperAdmin",
      isAdmin: true,
      menuAccess: "{}",
    };
    setUser(profile);
    setRole(profile.role);

    // 🔐 Fetch logged-in user profile (API - enable when backend is ready)
    // getRequest("Auth/profile")
    //   .then((res) => {
    //     const profile = res?.data?.data;
    //     setUser(profile);
    //     setRole(profile?.role);
    //   })
    //   .catch((error) => {
    //     if (error.response?.status === 401) {
    //       deleteCookie("TMFS");
    //       deleteCookie("username");
    //       navigate("/login");
    //     } else {
    //       console.error("API Error:", error);
    //     }
    //   });
  }, [navigate, setUser]);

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
