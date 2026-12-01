/* eslint-disable prettier/prettier */
import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Avatar, Row, Col, Spin, message } from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  IdcardOutlined,
  UserSwitchOutlined,
} from "@ant-design/icons";
import { putRequest } from "../../Helpers";

const UpdateProfile = ({ open, onCancel, userData, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && userData) {
      form.setFieldsValue({
        userId: userData?.userId || "—",
        name: userData?.name || "",
        email: userData?.email || "",
        contact: userData?.contact || "",
        role: userData?.role || "—",
        username: userData?.username || "—",
      });
    }
  }, [open, userData, form]);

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
      Admin: "#1a2a44",
      Manager: "#1890ff",
      Staff: "#52c41a",
      Partner: "#faad14",
      Tenant: "#722ed1",
      Owner: "#eb2f96",
    };
    return colors[role] || "#1a2a44";
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();

      setLoading(true);

      const payload = {
        name: values.name,
        contact: values.contact,
        email: values.email,
      };

      const res = await putRequest({
        url: "Auth/profile",
        cred: payload,
      });

      if (res?.data?.success) {
        message.success(res?.data?.message || "Profile updated successfully");
        onSuccess?.(); // Refresh parent data
        onCancel();
      } else {
        message.error(res?.data?.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      message.error(
        error?.response?.data?.message || "Failed to update profile",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      confirmLoading={loading}
      okText="Update Profile"
      cancelText="Cancel"
      width={580}
      centered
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
          Update Profile
        </div>
      }
      okButtonProps={{
        style: {
          background: "#1a2a44",
          borderColor: "#1a2a44",
          borderRadius: 8,
          fontWeight: 600,
        },
      }}
      cancelButtonProps={{
        style: {
          borderRadius: 8,
          fontWeight: 600,
        },
      }}
      styles={{
        body: {
          //   padding: "16px 24px 8px",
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
            marginBottom: 2,
          }}
        >
          <Avatar
            size={80}
            style={{
              backgroundColor: getAvatarColor(userData?.role),
              fontSize: 32,
              fontWeight: 700,
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              border: "4px solid #fff",
            }}
          >
            {getInitials(userData?.name)}
          </Avatar>
          <div
            style={{
              marginTop: 8,
              fontSize: 14,
              fontWeight: 600,
              color: "#1a1a2e",
            }}
          >
            {userData?.name || "User"}
          </div>
          <div style={{ fontSize: 12, color: "#8c8c8c" }}>
            {userData?.role || "—"}
          </div>
        </div>

        <Form form={form} layout="vertical" size="middle">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="User ID"
                name="userId"
                style={{ marginBottom: 12 }}
              >
                <Input
                  disabled
                  prefix={<IdcardOutlined />}
                  style={{ background: "#f5f5f5" }}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item label="Role" name="role" style={{ marginBottom: 12 }}>
                <Input
                  disabled
                  prefix={<UserSwitchOutlined />}
                  style={{ background: "#f5f5f5" }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Username"
            name="username"
            style={{ marginBottom: 12 }}
          >
            <Input
              disabled
              prefix={<UserOutlined />}
              style={{ background: "#f5f5f5" }}
            />
          </Form.Item>

          <Form.Item
            label="Full Name"
            name="name"
            style={{ marginBottom: 12 }}
            rules={[
              {
                required: true,
                message: "Please enter your name",
              },
              {
                max: 100,
                message: "Name cannot exceed 100 characters",
              },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Enter full name"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Email Address"
            name="email"
            style={{ marginBottom: 12 }}
            rules={[
              {
                required: true,
                message: "Please enter email",
              },
              {
                type: "email",
                message: "Invalid email address",
              },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="Enter email address"
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Contact Number"
            name="contact"
            style={{ marginBottom: 4 }}
            rules={[
              {
                required: true,
                message: "Please enter contact number",
              },
              {
                pattern: /^[0-9+\-\s]{7,15}$/,
                message: "Please enter a valid contact number",
              },
            ]}
          >
            <Input
              prefix={<PhoneOutlined />}
              placeholder="Enter contact number"
              size="large"
            />
          </Form.Item>
        </Form>
      </Spin>
    </Modal>
  );
};

export default UpdateProfile;
