import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, message } from "antd";
import { postRequest, putRequest } from "../../../Helpers";

const { Option } = Select;

const OwnerModal = ({
  visible,
  onClose,
  mode = "add",
  ownerData = null,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && ownerData) {
        form.setFieldsValue({
          code: ownerData.code,
          name: ownerData.name,
          contact: ownerData.contact,
          email: ownerData.email,
          status: ownerData.status || "Active",
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, ownerData, form]);

  // ========== API CALLS ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      let response;

      if (mode === "add") {
        // POST - Create new owner
        response = await postRequest({
          url: "Owners",
          cred: {
            name: values.name,
            contact: values.contact || "",
            email: values.email || "",
            status: values.status || "Active",
          },
        });
      } else if (mode === "edit") {
        // PUT - Update existing owner
        response = await putRequest({
          url: `Owners/${ownerData?.id}`,
          cred: {
            name: values.name,
            contact: values.contact || "",
            email: values.email || "",
            status: values.status || "Active",
          },
        });
      }

      if (response?.data?.success) {
        message.success(
          mode === "add"
            ? "Owner added successfully!"
            : "Owner updated successfully!",
        );
        form.resetFields();
        onSuccess?.(); // Refresh parent list
        onClose();
      } else {
        message.error(
          response?.data?.message ||
            (mode === "add" ? "Failed to add owner" : "Failed to update owner"),
        );
      }
    } catch (error) {
      console.error("Error saving owner:", error);
      message.error(
        error?.response?.data?.message ||
          (mode === "add" ? "Failed to add owner" : "Failed to update owner"),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const isViewMode = mode === "view";
  const isEditMode = mode === "edit";
  const isAddMode = mode === "add";

  const getTitle = () => {
    if (isAddMode) return "Add Owner";
    if (isEditMode) return "Edit Owner";
    return "View Owner Details";
  };

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onOk={handleSubmit}
      onCancel={handleCancel}
      width={700}
      centered
      destroyOnClose
      confirmLoading={loading}
      okText={isAddMode ? "Save" : "Update"}
      cancelText={isViewMode ? "Close" : "Cancel"}
      okButtonProps={{
        style: { display: isViewMode ? "none" : "inline-block" },
      }}
      styles={{
        body: {
          maxHeight: "70vh",
          overflowY: "auto",
          paddingTop: 12,

          // Hide scrollbar
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE/Edge
        },
      }}
    >
      <Form
        form={form}
        layout="vertical"
        disabled={isViewMode}
        style={{ marginTop: 10 }}
      >
        <Row gutter={[16, 0]}>
          {!isAddMode && (
            <Col xs={24} md={12}>
              <Form.Item
                label="Owner/Landlord Code"
                name="code"
                style={{ marginBottom: 14 }}
              >
                <Input
                  disabled
                  placeholder="Backend Generated"
                  style={{ background: "#f5f5f5" }}
                  size="middle"
                />
              </Form.Item>
            </Col>
          )}

          <Col xs={24} md={12}>
            <Form.Item
              label="Owner/Landlord Name"
              name="name"
              rules={[
                { required: true, message: "Please enter owner name" },
                { max: 100, message: "Name cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter owner name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Contact Number"
              name="contact"
              rules={[
                {
                  pattern: /^[0-9+\-\s]{7,15}$/,
                  message: "Please enter valid contact number",
                },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter contact number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Email Address"
              name="email"
              rules={[{ type: "email", message: "Please enter valid email" }]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter email address" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} md={12}>
            <Form.Item
              label="Status"
              name="status"
              rules={[{ required: true, message: "Please select status" }]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select status" size="middle">
                <Option value="Active">Active</Option>
                <Option value="Inactive">Inactive</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default OwnerModal;
