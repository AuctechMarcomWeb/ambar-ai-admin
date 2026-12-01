import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  message,
  InputNumber,
} from "antd";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS (dummy) ==========
const PARTY_TYPE_OPTIONS = ["Customer","Supplier"];
const STATE_OPTIONS = ["Delhi","Gujarat","Haryana","Karnataka","Maharashtra","Rajasthan","Tamil Nadu","Uttar Pradesh","West Bengal"];
const STATUS_OPTIONS = ["Active","Inactive"];

const PartyModal = ({
  visible,
  onClose,
  mode = "add",
  partyData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && partyData) {
        form.setFieldsValue({
          partyType: partyData.partyType,
          partyName: partyData.partyName,
          partyCode: partyData.partyCode,
          contactPerson: partyData.contactPerson,
          mobileNumber: partyData.mobileNumber,
          email: partyData.email,
          gstNumber: partyData.gstNumber,
          panNumber: partyData.panNumber,
          billingAddress: partyData.billingAddress,
          shippingAddress: partyData.shippingAddress,
          state: partyData.state,
          city: partyData.city,
          pincode: partyData.pincode,
          status: partyData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, partyData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        partyType: values.partyType,
        partyName: values.partyName,
        contactPerson: values.contactPerson,
        mobileNumber: values.mobileNumber,
        email: values.email,
        gstNumber: values.gstNumber,
        panNumber: values.panNumber,
        billingAddress: values.billingAddress,
        shippingAddress: values.shippingAddress,
        state: values.state,
        city: values.city,
        pincode: values.pincode,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Party added successfully!"
          : "Party updated successfully!",
      );
      form.resetFields();
      onClose();
    } catch (error) {
      console.error("Validation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const isViewMode = mode === "view";

  const getTitle = () => {
    switch (mode) {
      case "add":
        return "Add Party";
      case "edit":
        return "Edit Party";
      case "view":
        return "View Party";
      default:
        return "Party";
    }
  };

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onCancel={handleCancel}
      onOk={handleSubmit}
      width={800}
      centered
      destroyOnHidden
      confirmLoading={loading}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isViewMode ? "Close" : "Cancel"}
      okButtonProps={{
        style: { display: isViewMode ? "none" : "inline-block" },
      }}
      className="hide-scrollbar"
      styles={{
        body: {
          maxHeight: "70vh",
          overflowY: "auto",
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE & Edge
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
          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Party Type"
              name="partyType"
              rules={[
                { required: true, message: "Please select party type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select party type" size="middle" showSearch allowClear>
                {PARTY_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Party Name"
              name="partyName"
              rules={[
                { required: true, message: "Please enter party name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter party name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Party Code"
              name="partyCode"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Contact Person"
              name="contactPerson"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter contact person" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Mobile Number"
              name="mobileNumber"
              rules={[
                { required: true, message: "Please enter mobile number" },
                { pattern: /^[0-9]{10}$/, message: "Please enter valid 10 digit number" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter mobile number" size="middle" maxLength={10} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { type: "email", message: "Please enter valid email" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter email" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="GST Number"
              name="gstNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter gst number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="PAN Number"
              name="panNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter pan number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Billing Address"
              name="billingAddress"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter billing address" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Shipping Address"
              name="shippingAddress"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter shipping address" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="State"
              name="state"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select state" size="middle" showSearch allowClear>
                {STATE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="City"
              name="city"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter city" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Pincode"
              name="pincode"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter pincode"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Status"
              name="status"
              rules={[
                { required: true, message: "Please select status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select status" size="middle" showSearch>
                {STATUS_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default PartyModal;
