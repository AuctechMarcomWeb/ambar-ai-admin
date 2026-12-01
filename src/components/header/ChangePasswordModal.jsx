/* eslint-disable prettier/prettier */
import React, { useState } from "react";
import { Modal, Form, Input } from "antd";
import {
  LockOutlined,
  KeyOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import toast from "react-hot-toast";
import { postRequest } from "../../Helpers";

const ChangePasswordModal = ({ open, onCancel }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();

      setLoading(true);

      const res = await postRequest({
        url: "Auth/change-password",
        cred: {
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
          confirmPassword: values.confirmPassword,
        },
      });

      toast.success(res?.data?.message || "Password changed successfully");

      form.resetFields();
      onCancel();
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to change password",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <LockOutlined style={{ color: "#1a2a44" }} />
          <span>Change Password</span>
        </div>
      }
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="Update Password"
      cancelText="Cancel"
      confirmLoading={loading}
      width={440}
      okButtonProps={{
        style: {
          backgroundColor: "#1a2a44",
          borderColor: "#1a2a44",
        },
      }}
      // bodyStyle={{ padding: "16px 24px 8px 24px" }}
    >
      <Form form={form} layout="vertical" style={{ marginBottom: 0 }}>
        <Form.Item
          name="currentPassword"
          label="Current Password"
          rules={[
            {
              required: true,
              message: "Please enter current password",
            },
          ]}
          style={{ marginBottom: 12 }}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Enter current password"
            size="middle"
          />
        </Form.Item>

        <Form.Item
          name="newPassword"
          label="New Password"
          rules={[
            {
              required: true,
              message: "Please enter new password",
            },
            {
              min: 8,
              message: "Password must be at least 8 characters",
            },
          ]}
          style={{ marginBottom: 12 }}
        >
          <Input.Password
            prefix={<KeyOutlined />}
            placeholder="Enter new password"
            size="middle"
          />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm Password"
          dependencies={["newPassword"]}
          rules={[
            {
              required: true,
              message: "Please confirm your password",
            },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("newPassword") === value) {
                  return Promise.resolve();
                }

                return Promise.reject(
                  new Error("The two passwords do not match"),
                );
              },
            }),
          ]}
          style={{ marginBottom: 8 }}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Confirm new password"
            size="middle"
          />
        </Form.Item>

        <div
          style={{
            fontSize: "12px",
            color: "#888",
            marginTop: "4px",
            marginBottom: "4px",
          }}
        ></div>
      </Form>
    </Modal>
  );
};

export default ChangePasswordModal;
