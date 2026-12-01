import React, { useState } from "react";
import { Modal, Form, Input, Typography, Button, message } from "antd";
import { KeyOutlined } from "@ant-design/icons";
import { postRequest, putRequest } from "../../../Helpers";

const { Text } = Typography;

const ResetPasswordModal = ({ open, onClose, user, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      // API Call to reset password
      const response = await postRequest({
        url: `Users/${user?.id}/reset-password`,
        cred: {
          newPassword: values.newPassword,
        },
      });

      if (response?.data?.success) {
        message.success("Password reset successfully!");
        form.resetFields();
        onSuccess?.(); // Refresh parent list
        onClose?.();
      } else {
        message.error(response?.data?.message || "Failed to reset password");
      }
    } catch (error) {
      console.error("Error resetting password:", error);
      message.error(
        error?.response?.data?.message || "Failed to reset password",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={() => {
        form.resetFields();
        onClose?.();
      }}
      footer={null}
      centered
      width={500}
      destroyOnClose
      closable
      title={
        <div style={{ fontSize: 26, fontWeight: 700 }}>Reset Password</div>
      }
    >
      <div style={{ marginTop: 8 }}>
        <Text style={{ fontSize: 15, color: "#555" }}>
          You are changing the password for{" "}
          <strong>{user?.fullName || "User"}</strong>
          {user?.username && ` (${user.username})`}
        </Text>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          style={{ marginTop: 18 }}
        >
          <Form.Item
            label="New Password"
            name="newPassword"
            style={{ marginBottom: 12 }}
            rules={[
              {
                required: true,
                message: "Please enter new password",
              },
              {
                min: 6,
                message: "Password must be at least 6 characters",
              },
            ]}
          >
            <Input.Password
              size="large"
              placeholder="Enter new password"
              autoComplete="new-password"
            />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirmPassword"
            dependencies={["newPassword"]}
            style={{ marginBottom: 16 }}
            rules={[
              {
                required: true,
                message: "Please confirm password",
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPassword") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match"));
                },
              }),
            ]}
          >
            <Input.Password
              size="large"
              placeholder="Confirm password"
              autoComplete="new-password"
            />
          </Form.Item>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 8,
            }}
          >
            <Button
              size="large"
              onClick={() => {
                form.resetFields();
                onClose?.();
              }}
            >
              Cancel
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
              icon={<KeyOutlined />}
              style={{
                backgroundColor: "#eab308",
                borderColor: "#eab308",
                fontWeight: 600,
              }}
            >
              Reset Password
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};

export default ResetPasswordModal;
