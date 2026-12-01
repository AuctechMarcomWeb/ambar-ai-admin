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
const VENDOR_TYPE_OPTIONS = ["Machine Repair","Maintenance Service","Spare Parts Supplier","Civil Contractor","Other"];
const SERVICE_CATEGORY_OPTIONS = ["Electrical","Mechanical","Civil","IT","Housekeeping"];
const PAYMENT_TERMS_OPTIONS = ["Advance","Net 15 Days","Net 30 Days","Net 45 Days","On Delivery"];
const STATUS_OPTIONS = ["Active","Inactive"];

const VendorModal = ({
  visible,
  onClose,
  mode = "add",
  vendorData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && vendorData) {
        form.setFieldsValue({
          vendorName: vendorData.vendorName,
          vendorCode: vendorData.vendorCode,
          vendorType: vendorData.vendorType,
          contactPerson: vendorData.contactPerson,
          mobileNumber: vendorData.mobileNumber,
          email: vendorData.email,
          gstNumber: vendorData.gstNumber,
          panNumber: vendorData.panNumber,
          serviceCategory: vendorData.serviceCategory,
          address: vendorData.address,
          bankName: vendorData.bankName,
          accountNumber: vendorData.accountNumber,
          ifscCode: vendorData.ifscCode,
          branchName: vendorData.branchName,
          paymentTerms: vendorData.paymentTerms,
          status: vendorData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, vendorData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        vendorName: values.vendorName,
        vendorType: values.vendorType,
        contactPerson: values.contactPerson,
        mobileNumber: values.mobileNumber,
        email: values.email,
        gstNumber: values.gstNumber,
        panNumber: values.panNumber,
        serviceCategory: values.serviceCategory,
        address: values.address,
        bankName: values.bankName,
        accountNumber: values.accountNumber,
        ifscCode: values.ifscCode,
        branchName: values.branchName,
        paymentTerms: values.paymentTerms,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Vendor added successfully!"
          : "Vendor updated successfully!",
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
        return "Add Vendor";
      case "edit":
        return "Edit Vendor";
      case "view":
        return "View Vendor";
      default:
        return "Vendor";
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
              label="Vendor Name"
              name="vendorName"
              rules={[
                { required: true, message: "Please enter vendor name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter vendor name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Vendor Code"
              name="vendorCode"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Vendor Type"
              name="vendorType"
              rules={[
                { required: true, message: "Please select vendor type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select vendor type" size="middle" showSearch allowClear>
                {VENDOR_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Service Category"
              name="serviceCategory"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select service category" size="middle" showSearch allowClear>
                {SERVICE_CATEGORY_OPTIONS.map((item) => (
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
              label="Payment Terms"
              name="paymentTerms"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select payment terms" size="middle" showSearch allowClear>
                {PAYMENT_TERMS_OPTIONS.map((item) => (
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

export default VendorModal;
