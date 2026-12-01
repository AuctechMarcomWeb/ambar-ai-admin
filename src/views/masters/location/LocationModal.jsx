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
const COMPANY_OPTIONS = ["Amber Industries Pvt Ltd","Amber Logistics Ltd","Amber Foods Pvt Ltd"];
const LOCATION_TYPE_OPTIONS = ["Factory","Warehouse","Office"];
const STATE_OPTIONS = ["Delhi","Gujarat","Haryana","Karnataka","Maharashtra","Rajasthan","Tamil Nadu","Uttar Pradesh","West Bengal"];
const STATUS_OPTIONS = ["Active","Inactive"];

const LocationModal = ({
  visible,
  onClose,
  mode = "add",
  locationData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && locationData) {
        form.setFieldsValue({
          locationName: locationData.locationName,
          locationCode: locationData.locationCode,
          company: locationData.company,
          locationType: locationData.locationType,
          address: locationData.address,
          state: locationData.state,
          city: locationData.city,
          pincode: locationData.pincode,
          contactPerson: locationData.contactPerson,
          contactNumber: locationData.contactNumber,
          email: locationData.email,
          status: locationData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, locationData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        locationName: values.locationName,
        locationCode: values.locationCode,
        company: values.company,
        locationType: values.locationType,
        address: values.address,
        state: values.state,
        city: values.city,
        pincode: values.pincode,
        contactPerson: values.contactPerson,
        contactNumber: values.contactNumber,
        email: values.email,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Location added successfully!"
          : "Location updated successfully!",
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
        return "Add Location";
      case "edit":
        return "Edit Location";
      case "view":
        return "View Location";
      default:
        return "Location";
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
              label="Location Name"
              name="locationName"
              rules={[
                { required: true, message: "Please enter location name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter location name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Location Code"
              name="locationCode"
              rules={[
                { required: true, message: "Please enter location code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter location code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Company"
              name="company"
              rules={[
                { required: true, message: "Please select company" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select company" size="middle" showSearch allowClear>
                {COMPANY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Location Type"
              name="locationType"
              rules={[
                { required: true, message: "Please select location type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select location type" size="middle" showSearch allowClear>
                {LOCATION_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Address"
              name="address"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter address" />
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
              label="Contact Person"
              name="contactPerson"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter contact person" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Contact Number"
              name="contactNumber"
              rules={[
                { pattern: /^[0-9]{10}$/, message: "Please enter valid 10 digit number" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter contact number" size="middle" maxLength={10} />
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

export default LocationModal;
