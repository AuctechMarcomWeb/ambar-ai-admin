import React, { useEffect } from "react";
import { Modal, Form, Input, Button } from "antd";

const ResetPasswordModal = ({ visible, onCancel, onSave, user }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (visible) {
      form.resetFields();
    }
  }, [visible, form]);

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        onSave(values.newPassword);
        form.resetFields();
      })
      .catch((info) => console.log("Validate Failed:", info));
  };

  if (!user) return null;

  return (
    <Modal
      title="Reset Password"
      open={visible}
      onCancel={onCancel}
      width={450}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancel
        </Button>,
        <Button key="reset" type="primary" onClick={handleOk}>
          Reset Password
        </Button>,
      ]}
      destroyOnClose
    >
      <div className="mb-2">
        <strong>{user.fullName}</strong> ({user.userId})
      </div>
      <Form form={form} layout="vertical">
        <Form.Item
          name="newPassword"
          label="New Password"
          rules={[
            { required: true, message: "Please enter new password" },
            { min: 6, message: "Password must be at least 6 characters" },
          ]}
        >
          <Input.Password placeholder="Enter new password" />
        </Form.Item>
        <Form.Item
          name="confirmPassword"
          label="Confirm Password"
          style={{ marginTop: -12 }}
          dependencies={["newPassword"]}
          rules={[
            { required: true, message: "Please confirm password" },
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
          <Input.Password placeholder="Confirm password" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ResetPasswordModal;
