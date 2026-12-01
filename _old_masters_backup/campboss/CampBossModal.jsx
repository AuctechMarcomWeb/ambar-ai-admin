import React, { useEffect, useState } from "react";
import { Form, Input, Modal, Select, message } from "antd";
import { postRequest, putRequest } from "../../../Helpers";

const { Option } = Select;
const CONTROL_CLASS = "!h-9 !w-full";

const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  if (typeof data === "string") return data;
  if (data?.errors) {
    return Object.values(data.errors).flat().filter(Boolean).join(", ");
  }

  return data?.message || data?.Message || data?.title || fallback;
};

const CampBossModal = ({
  visible,
  onClose,
  onSuccess,
  mode = "add",
  campBoss = null,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const isEditMode = mode === "edit";

  useEffect(() => {
    if (!visible) return;

    form.resetFields();
    form.setFieldsValue({
      name: campBoss?.name || "",
      contact: campBoss?.contact || "",
      email: campBoss?.email || "",
      address: campBoss?.address || "",
      // username: campBoss?.username || "",
      // password: "",
      loginAccess:
        String(campBoss?.loginAccess || "enabled").toLowerCase() === "disabled"
          ? "disabled"
          : "enabled",
      status:
        String(campBoss?.status || "Active").toLowerCase() === "inactive"
          ? "Inactive"
          : "Active",
      remarks: campBoss?.remarks || "",
      emiratesId: campBoss?.emiratesId || "",
      passportNo: campBoss?.passportNo || "",
      nationality: campBoss?.nationality || "",
    });
  }, [visible, campBoss, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        name: values.name.trim(),
        contact: values.contact?.trim() || "",
        email: values.email?.trim() || "",
        address: values.address?.trim() || "",
        // username: values.username.trim(),
        loginAccess: values.loginAccess || "enabled",
        status: values.status || "Active",
        remarks: values.remarks?.trim() || "",
        emiratesId: values.emiratesId?.trim() || "",
        passportNo: values.passportNo?.trim() || "",
        nationality: values.nationality?.trim() || "",
      };

      if (!isEditMode || values.password) {
        payload.password = values.password || "";
      }

      setLoading(true);
      const response = isEditMode
        ? await putRequest({
          url: `Campbosses/${campBoss?.id}`,
          cred: payload,
        })
        : await postRequest({ url: "Campbosses", cred: payload });

      const isSuccess =
        (response?.status >= 200 && response?.status < 300) ||
        response?.data?.success === true ||
        response?.data?.Success === true;

      if (isSuccess) {
        message.success(
          response?.data?.message ||
          response?.data?.Message ||
          `Camp Boss ${isEditMode ? "updated" : "added"} successfully`,
        );
        form.resetFields();
        onSuccess?.();
        onClose();
      } else {
        message.error(
          response?.data?.message ||
          response?.data?.Message ||
          `Failed to ${isEditMode ? "update" : "add"} Camp Boss`,
        );
      }
    } catch (error) {
      if (!error?.errorFields) {
        console.error("Error saving Camp Boss:", error);
        message.error(
          getErrorMessage(
            error,
            `Failed to ${isEditMode ? "update" : "add"} Camp Boss`,
          ),
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={isEditMode ? "Edit Camp Boss" : "Add Camp Boss"}
      open={visible}
      onOk={handleSubmit}
      onCancel={handleClose}
      okText={isEditMode ? "Update" : "Save"}
      confirmLoading={loading}
      width={820}
      centered
      destroyOnClose
      styles={{
        body: {
          maxHeight: "72vh",
          overflowY: "auto",
          paddingTop: 12,
          scrollbarWidth: "none",
        },
      }}
    >
      <Form
        form={form}
        layout="vertical"
        className="[&_.ant-form-item]:!mb-3 [&_.ant-form-item-label]:!pb-1 [&_.ant-form-item-label>label]:!text-xs [&_.ant-form-item-label>label]:!font-semibold [&_.ant-form-item-label>label]:!text-slate-600"
      >
        <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
          <div className="mb-2 border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-500 md:col-span-2">
            Personal Details
          </div>

          <Form.Item
            label="Camp Boss Name"
            name="name"
            rules={[
              { required: true, message: "Please enter Camp Boss name" },
              { max: 100, message: "Name cannot exceed 100 characters" },
            ]}
          >
            <Input className={CONTROL_CLASS} placeholder="Enter full name" />
          </Form.Item>

          <Form.Item
            label="Contact Number"
            name="contact"
            rules={[
              {
                pattern: /^[0-9+\-\s()]{7,20}$/,
                message: "Please enter a valid contact number",
              },
            ]}
          >
            <Input className={CONTROL_CLASS} placeholder="Enter contact number" />
          </Form.Item>

          <Form.Item
            label="Email Address"
            name="email"
            rules={[{ type: "email", message: "Please enter a valid email" }]}
          >
            <Input className={CONTROL_CLASS} placeholder="Enter email address" />
          </Form.Item>

          <Form.Item label="Nationality" name="nationality">
            <Input className={CONTROL_CLASS} placeholder="Enter nationality" />
          </Form.Item>

          <Form.Item label="Emirates ID" name="emiratesId">
            <Input className={CONTROL_CLASS} placeholder="Enter Emirates ID" />
          </Form.Item>

          <Form.Item label="Passport Number" name="passportNo">
            <Input className={CONTROL_CLASS} placeholder="Enter passport number" />
          </Form.Item>

          <Form.Item label="Address" name="address" className="md:col-span-2">
            <Input.TextArea rows={2} placeholder="Enter address" />
          </Form.Item>

          <div className="mb-2 mt-1 border-b border-slate-200 pb-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-500 md:col-span-2">
            Login & Status
          </div>

          {/* <Form.Item
            label="Username"
            name="username"
            rules={[
              { required: true, message: "Please enter username" },
              { min: 3, message: "Username must be at least 3 characters" },
            ]}
          >
            <Input className={CONTROL_CLASS} placeholder="Enter username" />
          </Form.Item> */}

          {/* <Form.Item
            label={isEditMode ? "New Password (Optional)" : "Password"}
            name="password"
            rules={[
              {
                required: !isEditMode,
                message: "Please enter password",
              },
              { min: 6, message: "Password must be at least 6 characters" },
            ]}
          >
            <Input.Password
              className={CONTROL_CLASS}
              placeholder={isEditMode ? "Leave blank to keep current" : "Enter password"}
            />
          </Form.Item> */}

          <Form.Item
            label="Login Access"
            name="loginAccess"
            rules={[{ required: true, message: "Please select login access" }]}
          >
            <Select className={CONTROL_CLASS}>
              <Option value="enabled">Enabled</Option>
              <Option value="disabled">Disabled</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Status"
            name="status"
            rules={[{ required: true, message: "Please select status" }]}
          >
            <Select className={CONTROL_CLASS}>
              <Option value="Active">Active</Option>
              <Option value="Inactive">Inactive</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Remarks" name="remarks" className="md:col-span-2">
            <Input.TextArea rows={2} placeholder="Enter remarks" />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
};

export default CampBossModal;
