/* eslint-disable prettier/prettier */
import React, { useContext, useState } from "react";
import { Dropdown, Space, Avatar } from "antd";
import {
  LogoutOutlined,
  DownOutlined,
  UserOutlined,
  KeyOutlined,
  SettingOutlined,
  BellOutlined,
  QuestionCircleOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { deleteCookie } from "../../Hooks/cookie";
import { useNavigate } from "react-router-dom";
import { useRoles } from "../../Context/AuthContext";
import { AppContext } from "../../Context/AppContext";
import ProfileModal from "./ProfileModal";
import ChangePasswordModal from "./ChangePasswordModal";
import UpdateProfile from "./UpdateProfile";

// Import Modals

const AppHeaderDropdown = () => {
  const navigate = useNavigate();
  const { user } = useContext(AppContext);
  const { role } = useRoles();

  // Modal states
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isUpdateProfileOpen, setIsUpdateProfileOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
    useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const name = user?.name || user?.user?.name || "Admin";
  const displayRole = role || user?.role || "Admin";
  const userId = user?.userId || user?.user?.userId || "USR-000001";
  const firstLetter = name.charAt(0).toUpperCase();
  const logOut = () => {
    deleteCookie("AmberAI");
    localStorage.removeItem("AmberAI");
    navigate("/login");
    window.location.reload();
  };

  // Modal Handlers
  const showProfileModal = () => setIsProfileModalOpen(true);
  const showUpdateProfile = () => setIsUpdateProfileOpen(true);

  const closeProfileModal = () => setIsProfileModalOpen(false);
  const closeUpdateProfile = () => setIsUpdateProfileOpen(false);

  const showChangePasswordModal = () => setIsChangePasswordModalOpen(true);
  const closeChangePasswordModal = () => setIsChangePasswordModalOpen(false);

  const showSettingsModal = () => setIsSettingsModalOpen(true);
  const closeSettingsModal = () => setIsSettingsModalOpen(false);

  // API Call Handlers
  const handleProfileUpdate = (values) => {
    console.log("Profile updated:", values);
    // Add your update API call here
    closeProfileModal();
  };

  const handlePasswordChange = (values) => {
    console.log("Password changed:", values);
    // Add your change password API call here
    closeChangePasswordModal();
  };

  const handleSettingsUpdate = (values) => {
    console.log("Settings updated:", values);
    // Add your settings update API call here
    closeSettingsModal();
  };

  const items = [
    // ===== User Header =====
    {
      key: "info",
      disabled: true,
      label: (
        <div
          style={{
            background: "#232846",
            margin: "-12px -12px 0",
            padding: "10px",
            textAlign: "center",
            borderTopLeftRadius: "10px",
            borderTopRightRadius: "10px",
          }}
        >
          <Avatar
            size={46}
            style={{
              background: "#D4A63F",
              color: "#fff",
              fontSize: 15,
              fontWeight: 700,
              marginBottom: 5,
            }}
          >
            {firstLetter}
          </Avatar>

          <div
            style={{
              color: "#fff",
              fontSize: 14,
              fontWeight: 600,
              lineHeight: "22px",
            }}
          >
            {name}
          </div>

          <div
            style={{
              color: "#D4A63F",
              fontSize: 14,
              fontWeight: 500,
              letterSpacing: 1.5,
            }}
          >
            {displayRole}
          </div>
        </div>
      ),
    },

    {
      type: "divider",
    },

    // ===== View Profile =====
    {
      key: "profile",
      icon: (
        <UserOutlined
          style={{
            fontSize: 14,
            color: "#2B2D42",
          }}
        />
      ),
      label: (
        <span
          style={{
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          View Profile
        </span>
      ),
      onClick: showProfileModal,
    },

    // ===== Update Profile =====
    {
      key: "update-profile",
      icon: (
        <UserOutlined
          style={{
            fontSize: 14,
            color: "#198754",
          }}
        />
      ),
      label: (
        <span
          style={{
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Update Profile
        </span>
      ),
      onClick: showUpdateProfile,
    },

    // ===== Change Password =====
    {
      key: "change-password",
      icon: (
        <KeyOutlined
          style={{
            fontSize: 14,
            color: "#C9972D",
          }}
        />
      ),
      label: (
        <span
          style={{
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Change Password
        </span>
      ),
      onClick: showChangePasswordModal,
    },

    {
      type: "divider",
    },

    // ===== Logout =====
    {
      key: "logout",
      danger: true,
      icon: (
        <LogoutOutlined
          style={{
            fontSize: 14,
          }}
        />
      ),
      label: (
        <span
          style={{
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Logout
        </span>
      ),
      onClick: logOut,
    },
  ];

  return (
    <>
      <Dropdown
        menu={{ items }}
        trigger={["click"]}
        placement="bottomRight"
        overlayStyle={{
          width: 200,
          borderRadius: 16,
        }}
      >
        <div
          className="d-flex align-items-center gap-2"
          style={{ cursor: "pointer", userSelect: "none" }}
        >
          {/* Name */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              lineHeight: 1.2,
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#1f2937",
              }}
            >
              {name}
            </span>

            <span
              style={{
                color: "#888",
                fontSize: 12,
                letterSpacing: 1,
              }}
            >
              {displayRole}
            </span>
          </div>
          {/* Avatar */}
          <Avatar
            size={40}
            style={{
              background: "#13233f",
              border: "3px solid #d4a63f",
              color: "#fff",
              fontWeight: 500,
              fontSize: 20,
            }}
          >
            {firstLetter}
          </Avatar>
          <DownOutlined
            style={{
              color: "#000000",
              fontSize: 16,
            }}
          />
        </div>
      </Dropdown>

      {/* All Modals */}
      <ProfileModal
        open={isProfileModalOpen}
        onOk={handleProfileUpdate}
        onCancel={closeProfileModal}
        userData={user}
      />
      <UpdateProfile
        open={isUpdateProfileOpen}
        onOk={handleProfileUpdate}
        onCancel={closeUpdateProfile}
        userData={user}
      />
      <ChangePasswordModal
        open={isChangePasswordModalOpen}
        onOk={handlePasswordChange}
        onCancel={closeChangePasswordModal}
      />
    </>
  );
};

export default AppHeaderDropdown;
