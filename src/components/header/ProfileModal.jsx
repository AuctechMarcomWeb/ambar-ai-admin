/* eslint-disable prettier/prettier */
import React, { useEffect } from "react";
import { Modal, Avatar, Row, Col, Tag, Spin, Divider } from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  IdcardOutlined,
  UserSwitchOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CrownOutlined,
} from "@ant-design/icons";

const ProfileModal = ({ open, onCancel, userData, loading = false }) => {
  // Get initials for avatar
  const getInitials = (name) => {
    if (!name || name === "—") return "U";
    const names = name.split(" ");
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (
      names[0].charAt(0) + names[names.length - 1].charAt(0)
    ).toUpperCase();
  };

  // Get color based on role
  const getAvatarColor = (role) => {
    const colors = {
      SuperAdmin: "#1a2a44",
      Admin: "#1a2a44",
      Manager: "#1890ff",
      Staff: "#52c41a",
      Partner: "#faad14",
      Tenant: "#722ed1",
      Owner: "#eb2f96",
    };
    return colors[role] || "#1a2a44";
  };

  // Get role icon
  const getRoleIcon = (role) => {
    if (role === "Admin" || role === "SuperAdmin") {
      return <CrownOutlined style={{ color: "#faad14" }} />;
    }
    return <UserSwitchOutlined />;
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Never";
    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Modal
      open={open}
      footer={null}
      width={480}
      centered
      closable={true}
      onCancel={onCancel}
      title={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 18,
            fontWeight: 700,
            color: "#1a1a2e",
          }}
        >
          <UserOutlined
            style={{
              color: "#c89d4a",
              fontSize: 20,
            }}
          />
          Profile Details
        </div>
      }
      styles={{
        body: {
          padding: "20px 24px 24px",
        },
      }}
    >
      <Spin spinning={loading}>
        {/* Avatar Section */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <div style={{ position: "relative" }}>
            <Avatar
              size={100}
              style={{
                backgroundColor: getAvatarColor(userData?.role),
                fontSize: 40,
                fontWeight: 700,
                boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                border: "4px solid #fff",
              }}
            >
              {getInitials(userData?.name)}
            </Avatar>
            {(userData?.role === "Admin" || userData?.role === "SuperAdmin") && (
              <div
                style={{
                  position: "absolute",
                  bottom: -2,
                  right: -2,
                  background: "#faad14",
                  borderRadius: "50%",
                  width: 28,
                  height: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "2px solid #fff",
                }}
              >
                <CrownOutlined style={{ color: "#fff", fontSize: 14 }} />
              </div>
            )}
          </div>

          <div
            style={{
              marginTop: 12,
              fontSize: 20,
              fontWeight: 700,
              color: "#1a1a2e",
            }}
          >
            {userData?.name || "User"}
          </div>

          <div
            style={{
              fontSize: 14,
              color: "#8c8c8c",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {getRoleIcon(userData?.role)}
            <span>{userData?.role || "—"}</span>
          </div>

          <div
            style={{
              marginTop: 10,
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <Tag
              color={userData?.status === "Active" ? "success" : "error"}
              style={{
                borderRadius: 20,
                padding: "4px 16px",
                fontWeight: 600,
                fontSize: 12,
                margin: 0,
              }}
              icon={
                userData?.status === "Active" ? (
                  <CheckCircleOutlined />
                ) : (
                  <CloseCircleOutlined />
                )
              }
            >
              {userData?.status || "—"}
            </Tag>
            {userData?.loginAccess === "enabled" ? (
              <Tag
                color="green"
                style={{
                  borderRadius: 20,
                  padding: "4px 16px",
                  fontWeight: 600,
                  fontSize: 12,
                  margin: 0,
                }}
                icon={<CheckCircleOutlined />}
              >
                Login Enabled
              </Tag>
            ) : (
              <Tag
                color="red"
                style={{
                  borderRadius: 20,
                  padding: "4px 16px",
                  fontWeight: 600,
                  fontSize: 12,
                  margin: 0,
                }}
                icon={<CloseCircleOutlined />}
              >
                Login Disabled
              </Tag>
            )}
            {userData?.isAdmin && (
              <Tag
                color="gold"
                style={{
                  borderRadius: 20,
                  padding: "4px 16px",
                  fontWeight: 600,
                  fontSize: 12,
                  margin: 0,
                }}
                icon={<CrownOutlined />}
              >
                Admin
              </Tag>
            )}
          </div>
        </div>

        <Divider style={{ margin: "12px 0 16px 0" }} />

        {/* Info Cards */}
        <Row gutter={[12, 12]}>
          {/* User ID */}
          <Col span={12}>
            <div
              style={{
                background: "#f8fafc",
                borderRadius: 10,
                padding: "10px 14px",
                border: "1px solid #f0f2f5",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#9ca3af",
                  letterSpacing: "0.5px",
                  marginBottom: 2,
                }}
              >
                <IdcardOutlined style={{ marginRight: 4 }} />
                User ID
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#1a1a2e",
                }}
              >
                {userData?.userId || "—"}
              </div>
            </div>
          </Col>

          {/* Username */}
          <Col span={12}>
            <div
              style={{
                background: "#f8fafc",
                borderRadius: 10,
                padding: "10px 14px",
                border: "1px solid #f0f2f5",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#9ca3af",
                  letterSpacing: "0.5px",
                  marginBottom: 2,
                }}
              >
                <UserOutlined style={{ marginRight: 4 }} />
                Username
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#1a1a2e",
                }}
              >
                {userData?.username || "—"}
              </div>
            </div>
          </Col>

          {/* Email */}
          <Col span={24}>
            <div
              style={{
                background: "#f8fafc",
                borderRadius: 10,
                padding: "10px 14px",
                border: "1px solid #f0f2f5",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#9ca3af",
                  letterSpacing: "0.5px",
                  marginBottom: 2,
                }}
              >
                <MailOutlined style={{ marginRight: 4 }} />
                Email Address
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#1a1a2e",
                }}
              >
                {userData?.email || "—"}
              </div>
            </div>
          </Col>

          {/* Contact */}
          <Col span={24}>
            <div
              style={{
                background: "#f8fafc",
                borderRadius: 10,
                padding: "10px 14px",
                border: "1px solid #f0f2f5",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#9ca3af",
                  letterSpacing: "0.5px",
                  marginBottom: 2,
                }}
              >
                <PhoneOutlined style={{ marginRight: 4 }} />
                Contact Number
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#1a1a2e",
                }}
              >
                {userData?.contact || "—"}
              </div>
            </div>
          </Col>

          {/* Last Login */}
          <Col span={24}>
            <div
              style={{
                background: "#f8fafc",
                borderRadius: 10,
                padding: "10px 14px",
                border: "1px solid #f0f2f5",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#9ca3af",
                  letterSpacing: "0.5px",
                  marginBottom: 2,
                }}
              >
                <ClockCircleOutlined style={{ marginRight: 4 }} />
                Last Login
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#1a1a2e",
                }}
              >
                {formatDate(userData?.lastLogin)}
              </div>
            </div>
          </Col>
        </Row>
      </Spin>
    </Modal>
  );
};

export default ProfileModal;
