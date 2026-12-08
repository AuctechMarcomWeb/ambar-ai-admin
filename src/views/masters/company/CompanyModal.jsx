import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin } from "antd";

const { Option } = Select;

// Backend accepted states list (extend as needed)
const STATE_OPTIONS = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal",
];

const CompanyModal = ({ visible, onClose, mode = "add", companyData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;

    if ((mode === "edit" || mode === "view") && companyData) {
      form.setFieldsValue({
        companyName: companyData.companyName,
        companyCode: companyData.companyCode,
        contactNumber: companyData.contactNumber,
        state: companyData.state,
        city: companyData.city,
        // Status: backend returns "ACTIVE"/"INACTIVE"
        status: companyData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, companyData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        const payload = {
          companyName: values.companyName.trim(),
          companyCode: values.companyCode.trim().toUpperCase(),
          contactNumber: values.contactNumber.trim(),
          state: values.state,
          city: values.city.trim(),
          status: values.status,
        };
        await onSave(payload, mode, null);

      } else {
        const existing = companyData;
        const updatePayload = {};

        if (values.companyName.trim() !== existing.companyName)
          updatePayload.companyName = values.companyName.trim();
        if (values.companyCode.trim().toUpperCase() !== existing.companyCode)
          updatePayload.companyCode = values.companyCode.trim().toUpperCase();
        if (values.contactNumber.trim() !== existing.contactNumber)
          updatePayload.contactNumber = values.contactNumber.trim();
        if (values.state !== existing.state)
          updatePayload.state = values.state;
        if (values.city.trim() !== existing.city)
          updatePayload.city = values.city.trim();

        const statusChanged = values.status !== existing.status;

        await onSave(
          { updatePayload, statusPayload: statusChanged ? values.status : null },
          mode,
          existing.id,
        );
      }

      form.resetFields();
      onClose();
    } catch (err) {
      // API error shown in parent
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const isView = mode === "view";

  const title = mode === "add" ? "Add Company" : mode === "edit" ? "Edit Company" : "View Company";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={700}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "70vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* Company Name */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Company Name"
                name="companyName"
                rules={[
                  { required: true, message: "Company name is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 150, message: "Maximum 150 characters" },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input placeholder="e.g. Ambee Industries Pvt Ltd" size="middle" />
              </Form.Item>
            </Col>

            {/* Company Code */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Company Code"
                name="companyCode"
                rules={[
                  { required: true, message: "Company code is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 20, message: "Maximum 20 characters" },
                  {
                    pattern: /^[A-Za-z0-9-]+$/,
                    message: "Only letters, numbers and hyphen allowed",
                  },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input
                  placeholder="e.g. AMBI"
                  size="middle"
                  style={{ textTransform: "uppercase" }}
                />
              </Form.Item>
            </Col>

            {/* Contact Number */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Contact Number"
                name="contactNumber"
                rules={[
                  { required: true, message: "Contact number is required" },
                  {
                    pattern: /^\+?\d{7,15}$/,
                    message: "Enter a valid phone number (7–15 digits)",
                  },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input placeholder="e.g. 9876543210" size="middle" maxLength={15} />
              </Form.Item>
            </Col>

            {/* State */}
            <Col xs={24} md={12}>
              <Form.Item
                label="State"
                name="state"
                rules={[{ required: true, message: "State is required" }]}
                style={{ marginBottom: 14 }}
              >
                <Select placeholder="Select state" size="middle" showSearch allowClear>
                  {STATE_OPTIONS.map((s) => (
                    <Option key={s} value={s}>{s}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* City */}
            <Col xs={24} md={12}>
              <Form.Item
                label="City"
                name="city"
                rules={[
                  { required: true, message: "City is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 100, message: "Maximum 100 characters" },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input placeholder="e.g. Indore" size="middle" />
              </Form.Item>
            </Col>

            {/* Status */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Status"
                name="status"
                rules={[{ required: true, message: "Status is required" }]}
                style={{ marginBottom: 14 }}
              >
                <Select placeholder="Select status" size="middle">
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default CompanyModal;
