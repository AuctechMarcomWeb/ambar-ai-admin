import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col } from "antd";

const { Option } = Select;

const PartnerModal = ({
  visible,
  onClose,
  mode = "add",
  partnerData = null,
  onSave,
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      if (mode === "edit" && partnerData) {
        form.setFieldsValue({
          code: partnerData.code,
          name: partnerData.name,
          contact: partnerData.contact,
          mobile: partnerData.mobile,
          email: partnerData.email,
          status: partnerData.status || "Active",
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, partnerData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      await onSave?.(values);
      setSubmitting(false);
      form.resetFields();
    } catch (error) {
      setSubmitting(false);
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
    if (isAddMode) return "Add New Partner";
    if (isEditMode) return "Edit Partner";
    return "View Partner Details";
  };

  return (
    <>
      <Modal
        title={getTitle()}
        open={visible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        okText={isAddMode ? "Save Partner" : "Update Partner"}
        cancelText={isViewMode ? "Close" : "Cancel"}
        width={550}
        centered
        confirmLoading={loading || submitting}
        okButtonProps={{
          style: { display: isViewMode ? "none" : "inline-block" },
        }}
        styles={{
          body: {
            maxHeight: "70vh",
            paddingTop: 12,
          },
        }}
        className="hide-scrollbar" 
      >
        <Form form={form} layout="vertical" disabled={isViewMode}>
          {/* Row 1: Partner Name & Contact Person */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Partner Name"
                name="name"
                style={{ marginBottom: 16 }}
                rules={[
                  { required: true, message: "Please enter partner name" },
                  { max: 100, message: "Name cannot exceed 100 characters" },
                ]}
              >
                <Input placeholder="Enter partner name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Contact Person"
                name="contact"
                style={{ marginBottom: 16 }}
                rules={[
                  {
                    required: true,
                    message: "Please enter contact person name",
                  },
                ]}
              >
                <Input placeholder="Enter contact person name" />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 2: Mobile Number & Email Address */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Mobile Number"
                name="mobile"
                style={{ marginBottom: 16 }}
                rules={[
                  { required: true, message: "Please enter mobile number" },
                  {
                    pattern: /^[0-9+\-\s]{7,15}$/,
                    message: "Please enter a valid mobile number",
                  },
                ]}
              >
                <Input placeholder="971501234567" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Email Address"
                name="email"
                style={{ marginBottom: 16 }}
                rules={[
                  { required: true, message: "Please enter email" },
                  { type: "email", message: "Please enter valid email" },
                ]}
              >
                <Input placeholder="partner@example.com" />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 3: Status */}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Status"
                name="status"
                style={{ marginBottom: 16 }}
                rules={[{ required: true, message: "Please select status" }]}
              >
                <Select placeholder="Select Status">
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default PartnerModal;
