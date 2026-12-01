import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Button, message } from "antd";
import { SaveOutlined, PlusOutlined } from "@ant-design/icons";
import {
  ROLE_OPTIONS,
  DESIGNATION_OPTIONS,
  DEPARTMENT_OPTIONS,
  COMPANY_OPTIONS,
  FACILITY_OPTIONS,
  REPORTING_SENIOR_OPTIONS,
  APPROVAL_AUTHORITY_OPTIONS,
  RECORD_VISIBILITY_OPTIONS,
  SOURCE_OPTIONS,
} from "../userDummyData";

const { Option } = Select;
const { TextArea } = Input;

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
        userId: user.userId || "",
        name: user.fullName || "",
        username: user.username || "",
        email: user.email || "",
        contact: user.contact || "",
        role: user.role || undefined,
        designation: user.designation || undefined,
        department: user.department || undefined,
        company: user.company || undefined,
        facility: user.facility || undefined,
        reportingSenior: user.reportingSenior || undefined,
        approvalAuthority: user.approvalAuthority || "None",
        recordVisibility: user.recordVisibility || "Own Records",
        operationalResponsibilities: user.operationalResponsibilities || "",
        source: user.source || "",
        loginAccess: user.loginAccess || "Enabled",
        status: user.status || "Active",
      });
    } else if (open && !isEditMode) {
      // Reset form for add mode
      form.resetFields();
    }
  }, [user, open, form, isEditMode]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = (values) => {
    setLoading(true);

    const id = isEditMode ? user?.id : Date.now();
    const payload = {
      id,
      userId: isEditMode
        ? user?.userId
        : `EMP-${String(id).slice(-4)}`,
      fullName: values.name,
      username: values.username || user?.username,
      password: isEditMode ? user?.password : values.password,
      email: values.email,
      contact: values.contact || "",
      role: values.role,
      designation: values.designation,
      department: values.department,
      company: values.company,
      facility: values.facility,
      reportingSenior: values.reportingSenior || "",
      approvalAuthority: values.approvalAuthority || "None",
      recordVisibility: values.recordVisibility || "Own Records",
      operationalResponsibilities: values.operationalResponsibilities || "",
      source: values.source || "Manual",
      loginAccess: isEditMode ? values.loginAccess || "Enabled" : "Enabled",
      status: isEditMode ? values.status || "Active" : "Active",
      lastLogin: isEditMode ? user?.lastLogin : "Never",
      menuAccess: user?.menuAccess || "{}",
    };

    message.success(
      isEditMode ? "User updated successfully!" : "User created successfully!",
    );
    onSuccess(payload); // Update parent list
    onClose();
    form.resetFields();
    setLoading(false);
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
          company: COMPANY_OPTIONS[0],
          approvalAuthority: "None",
          recordVisibility: "Own Records",
        }}
      >
        {isEditMode && (
          <Form.Item
            label="User / Employee ID"
            name="userId"
            style={{ marginBottom: 14 }}
          >
            <Input size="large" disabled />
          </Form.Item>
        )}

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
          label="Mobile Number (OTP Login)"
          name="contact"
          rules={[
            { required: true, message: "Please enter mobile number" },
            { pattern: /^[0-9]{10}$/, message: "Please enter valid 10 digit mobile number" },
          ]}
          style={{ marginBottom: 14 }}
        >
          <Input size="large" placeholder="Enter mobile number" maxLength={10} />
        </Form.Item>

        <Form.Item
          label="Role"
          name="role"
          rules={[{ required: true, message: "Please select role" }]}
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select role" showSearch>
            {ROLE_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Designation"
          name="designation"
          rules={[{ required: true, message: "Please select designation" }]}
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select designation" showSearch>
            {DESIGNATION_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Department"
          name="department"
          rules={[{ required: true, message: "Please select department" }]}
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select department" showSearch>
            {DEPARTMENT_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Company"
          name="company"
          rules={[{ required: true, message: "Please select company" }]}
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select company" showSearch>
            {COMPANY_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Facility / Location"
          name="facility"
          rules={[{ required: true, message: "Please select facility / location" }]}
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select facility / location" showSearch>
            {FACILITY_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Reporting Senior"
          name="reportingSenior"
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select reporting senior" showSearch allowClear>
            {REPORTING_SENIOR_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Approval Authority"
          name="approvalAuthority"
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select approval authority" showSearch>
            {APPROVAL_AUTHORITY_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Record Visibility"
          name="recordVisibility"
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select record visibility" showSearch>
            {RECORD_VISIBILITY_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Operational Responsibilities"
          name="operationalResponsibilities"
          style={{ marginBottom: 14 }}
        >
          <TextArea rows={2} placeholder="Enter operational responsibilities" />
        </Form.Item>

        <Form.Item
          label="Source"
          name="source"
          style={{ marginBottom: 14 }}
        >
          <Select size="large" placeholder="Select source" showSearch>
            {SOURCE_OPTIONS.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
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
