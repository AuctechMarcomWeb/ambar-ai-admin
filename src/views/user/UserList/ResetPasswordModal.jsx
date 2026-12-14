import React, { useState } from "react";
import { Modal, Form, Input, Typography, Button, message } from "antd";
import { KeyOutlined } from "@ant-design/icons";
import { patchRequest } from "../../../Helpers";

const { Text } = Typography;

const ResetPasswordModal = ({ open, onClose, user, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      // ── API: PATCH /users/:id/reset-password (admin resets on behalf)
      await patchRequest({
        url:  `users/${user.id}/reset-password`,
        cred: { newPassword: values.newPassword },
      });
      message.success("Password reset successfully!");
      form.resetFields();
      onSuccess?.();
      onClose?.();
    } catch (err) {
      message.error(
        err?.response?.data?.message || "Failed to reset password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={() => { form.resetFields(); onClose?.(); }}
      footer={null}
      centered
      width={500}
      destroyOnClose
      title={<div style={{ fontSize: 22, fontWeight: 700 }}>Reset Password</div>}
    >
      <div style={{ marginTop: 8 }}>
        <Text style={{ fontSize: 15, color: "#555" }}>
          Changing password for <strong>{user?.name || "User"}</strong>
          {user?.empId && ` (${user.empId})`}
        </Text>

        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 18 }}>

          <Form.Item label="New Password" name="newPassword" style={{ marginBottom: 12 }}
            rules={[
              { required: true, message: "Please enter new password" },
              { min: 8, message: "Minimum 8 characters" },
              {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
                message: "Must have uppercase, lowercase, number and special char",
              },
            ]}>
            <Input.Password size="large" placeholder="Enter new password" autoComplete="new-password" />
          </Form.Item>

          <Form.Item label="Confirm Password" name="confirmPassword"
            dependencies={["newPassword"]} style={{ marginBottom: 16 }}
            rules={[
              { required: true, message: "Please confirm password" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPassword") === value) return Promise.resolve();
                  return Promise.reject(new Error("Passwords do not match"));
                },
              }),
            ]}>
            <Input.Password size="large" placeholder="Confirm password" autoComplete="new-password" />
          </Form.Item>

          <div className="flex justify-end gap-3 mt-2">
            <Button size="large" onClick={() => { form.resetFields(); onClose?.(); }}>Cancel</Button>
            <Button type="primary" htmlType="submit" size="large" loading={loading}
              icon={<KeyOutlined />}
              style={{ backgroundColor: "#eab308", borderColor: "#eab308", fontWeight: 600 }}>
              Reset Password
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};

export default ResetPasswordModal;
