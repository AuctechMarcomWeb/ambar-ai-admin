import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  message,
  Divider,
} from "antd";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS (dummy) ==========
const ASSIGNED_VEHICLES_OPTIONS = ["UP16 AB 1234","HR26 CD 5678","DL01 EF 9012","MH12 GH 3456"];
const STATUS_OPTIONS = ["Active","Inactive"];

const TransporterModal = ({
  visible,
  onClose,
  mode = "add",
  transporterData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && transporterData) {
        form.setFieldsValue({
          transporterName: transporterData.transporterName,
          transporterCode: transporterData.transporterCode,
          contactPerson: transporterData.contactPerson,
          mobileNumber: transporterData.mobileNumber,
          email: transporterData.email,
          gstNumber: transporterData.gstNumber,
          panNumber: transporterData.panNumber,
          address: transporterData.address,
          serviceArea: transporterData.serviceArea,
          bankName: transporterData.bankName,
          accountNumber: transporterData.accountNumber,
          ifscCode: transporterData.ifscCode,
          branchName: transporterData.branchName,
          assignedVehicles: transporterData.assignedVehicles,
          status: transporterData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, transporterData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        transporterName: values.transporterName,
        contactPerson: values.contactPerson,
        mobileNumber: values.mobileNumber,
        email: values.email,
        gstNumber: values.gstNumber,
        panNumber: values.panNumber,
        address: values.address,
        serviceArea: values.serviceArea,
        bankName: values.bankName,
        accountNumber: values.accountNumber,
        ifscCode: values.ifscCode,
        branchName: values.branchName,
        assignedVehicles: values.assignedVehicles || [],
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Transporter added successfully!"
          : "Transporter updated successfully!",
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
        return "Add Transporter";
      case "edit":
        return "Edit Transporter";
      case "view":
        return "View Transporter";
      default:
        return "Transporter";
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
              label="Transporter Name"
              name="transporterName"
              rules={[
                { required: true, message: "Please enter transporter name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter transporter name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Transporter Code"
              name="transporterCode"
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
              label="Address"
              name="address"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter address" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Service Area"
              name="serviceArea"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter service area" size="middle" />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Divider orientation="left" style={{ margin: "4px 0 12px", fontSize: 13 }}>
              Bank Details
            </Divider>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Bank Name"
              name="bankName"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter bank name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Account Number"
              name="accountNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter account number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="IFSC Code"
              name="ifscCode"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter ifsc code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Branch Name"
              name="branchName"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter branch name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Assigned Vehicles"
              name="assignedVehicles"
              style={{ marginBottom: 14 }}
            >
              <Select
                mode="multiple"
                placeholder="Select assigned vehicles"
                size="middle"
                allowClear
              >
                {ASSIGNED_VEHICLES_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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

export default TransporterModal;
