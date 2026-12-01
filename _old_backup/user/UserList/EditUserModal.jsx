import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Button, message } from "antd";
import { SaveOutlined, PlusOutlined } from "@ant-design/icons";
import { putRequest, postRequest } from "../../../Helpers";

const { Option } = Select;

const normalizeRoleValue = (value) =>
  String(value || "").trim().toLowerCase() === "other accounts"
    ? "Other Person"
    : value;

const isAdminRole = (role) =>
  ["admin", "superadmin"].includes(
    String(role || "")
      .trim()
      .toLowerCase()
      .replace(/[\s_-]/g, ""),
  );

const UserFormModal = ({
  open,
  onClose,
  user,
  onSuccess,
  mode = "add", // "add" or "edit"
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const isEditMode = mode === "edit";

  // Set form values when editing
  useEffect(() => {
    if (user && open && isEditMode) {
      form.setFieldsValue({
        name: user.fullName || "",
        username: user.username || "",
        email: user.email || "",
        contact: user.contact || "",
        role: normalizeRoleValue(user.role) || "",
        source: user.source || "",
        loginAccess: user.loginAccess || "Enabled",
        status: user.status || "Active",
      });
    } else if (open && !isEditMode) {
      // Reset form for add mode
      form.resetFields();
    }
  }, [user, open, form, isEditMode]);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      let payload;
      let response;

      if (isEditMode) {
        // EDIT: Prepare update payload
        payload = {
          name: values.name,
          username: values.username || user?.username,
          email: values.email,
          contact: values.contact || "",
          role: values.role,
          source: values.source || user?.source || "",
          sourceId: user?.sourceId || 0,
          isAdmin: isAdminRole(values.role),
          loginAccess: values.loginAccess?.toLowerCase() || "enabled",
          status: values.status || "Active",
          menuAccess: user?.menuAccess || "{}",
          password: user?.password || "Pass@123",
        };

        response = await putRequest({
          url: `Users/${user?.id}`,
          cred: payload,
        });

        if (response?.data?.success) {
          message.success("User updated successfully!");
        }
      } else {
        // ADD: Prepare create payload
        payload = {
          name: values.name,
          username: values.username,
          password: values.password || "Pass@123",
          email: values.email,
          contact: values.contact || "",
          role: values.role,
          source: values.source || "Manual",
          sourceId: 0,
          isAdmin: isAdminRole(values.role),
          loginAccess: "enabled",
          status: "Active",
          menuAccess: "{}",
        };

        response = await postRequest({
          url: "Users",
          cred: payload,
        });

        if (response?.data?.success) {
          message.success("User created successfully!");
        }
      }

      if (response?.data?.success) {
        onSuccess(); // Refresh parent list
        onClose();
        form.resetFields();
      } else {
        message.error(
          response?.data?.message ||
            `Failed to ${isEditMode ? "update" : "create"} user`,
        );
      }
    } catch (error) {
      console.error(
        `Error ${isEditMode ? "updating" : "creating"} user:`,
        error,
      );
      message.error(
        error?.response?.data?.message ||
          `Failed to ${isEditMode ? "update" : "create"} user`,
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
        onClose();
      }}
      footer={null}
      width={750}
      centered
      destroyOnClose
      styles={{
        body: {
          maxHeight: "70vh",
          overflowY: "auto",
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE & Edge
        },
      }}
      title={
        <div style={{ fontSize: 18, fontWeight: 700 }}>
          {isEditMode ? (
            <>
              <SaveOutlined style={{ marginRight: 8 }} />
              Edit User Details
            </>
          ) : (
            <>
              <PlusOutlined style={{ marginRight: 8 }} />
              Add New User
            </>
          )}
        </div>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          loginAccess: "Enabled",
          status: "Active",
          source: "Manual",
        }}
      >
        <Form.Item
          label="Full Name"
          name="name"
          rules={[{ required: true, message: "Please enter full name" }]}
          style={{ marginBottom: 14 }}
        >
          <Input size="large" placeholder="Enter full name" />
        </Form.Item>

        <Form.Item
          label="Username"
          name="username"
          rules={[
            { required: true, message: "Please enter username" },
            { min: 3, message: "Username must be at least 3 characters" },
          ]}
          style={{ marginBottom: 14 }}
        >
          <Input
            size="large"
            placeholder="Enter username"
            disabled={isEditMode} // Username can't be changed in edit mode
          />
        </Form.Item>

        {!isEditMode && (
          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: "Please enter password" },
              { min: 6, message: "Password must be at least 6 characters" },
            ]}
            style={{ marginBottom: 14 }}
          >
            <Input.Password size="large" placeholder="Enter password" />
          </Form.Item>
        )}

        <Form.Item
          label="Email Address"
          name="email"
          rules={[
            { required: true, message: "Please enter email" },
            { type: "email", message: "Please enter valid email" },
          ]}
          style={{ marginBottom: 14 }}
        >
          <Input size="large" placeholder="Enter email" />
        </Form.Item>

        <Form.Item
          label="Contact Number"
          name="contact"
          style={{ marginBottom: 14 }}
        >
          <Input size="large" placeholder="Enter contact number" />
        </Form.Item>

        <Form.Item
          label="Role"
          name="role"
          rules={[{ required: true, message: "Please select role" }]}
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select role">
            <Option value="SuperAdmin">SuperAdmin</Option>
            <Option value="Admin">Admin</Option>
            <Option value="Partner">Partner</Option>
            <Option value="Owner">Owner</Option>
            <Option value="Tenant">Tenant</Option>
            <Option value="Staff">Staff</Option>
            <Option value="Other Person">Other Person</Option>
          </Select>
        </Form.Item>

        <Form.Item label="Source" name="source" style={{ marginBottom: 14 }}>
          <Select size="large" placeholder="Select source">
            <Option value="Manual">Manual</Option>
            <Option value="Partner Master">Partner Master</Option>
            <Option value="Owner Master">Owner Master</Option>
            <Option value="Tenant Master">Tenant Master</Option>
            <Option value="Staff Master">Staff Master</Option>
            <Option value="Other Person Master">Other Person Master</Option>
          </Select>
        </Form.Item>

        {isEditMode && (
          <>
            <Form.Item
              label="Login Access"
              name="loginAccess"
              style={{ marginBottom: 14 }}
            >
              <Select size="large" placeholder="Select login access">
                <Option value="Enabled">Enabled</Option>
                <Option value="Disabled">Disabled</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Status"
              name="status"
              style={{ marginBottom: 20 }}
            >
              <Select size="large" placeholder="Select status">
                <Option value="Active">Active</Option>
                <Option value="Inactive">Inactive</Option>
              </Select>
            </Form.Item>
          </>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            borderTop: "1px solid #f0f0f0",
            paddingTop: 16,
          }}
        >
          <Button
            size="large"
            onClick={() => {
              form.resetFields();
              onClose();
            }}
          >
            Cancel
          </Button>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={loading}
            icon={
              !loading && (isEditMode ? <SaveOutlined /> : <PlusOutlined />)
            }
          >
            {loading
              ? isEditMode
                ? "Saving..."
                : "Creating..."
              : isEditMode
                ? "Save Changes"
                : "Create User"}
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default UserFormModal;
