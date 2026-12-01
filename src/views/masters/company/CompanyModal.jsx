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
  Upload,
  Button,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS (dummy) ==========
const STATE_OPTIONS = ["Delhi","Gujarat","Haryana","Karnataka","Maharashtra","Rajasthan","Tamil Nadu","Uttar Pradesh","West Bengal"];
const STATUS_OPTIONS = ["Active","Inactive"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const CompanyModal = ({
  visible,
  onClose,
  mode = "add",
  companyData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && companyData) {
        form.setFieldsValue({
          companyName: companyData.companyName,
          companyCode: companyData.companyCode,
          companyLogo: toFileList(companyData.companyLogo),
          gstNumber: companyData.gstNumber,
          panNumber: companyData.panNumber,
          email: companyData.email,
          contactNumber: companyData.contactNumber,
          address: companyData.address,
          state: companyData.state,
          city: companyData.city,
          pincode: companyData.pincode,
          status: companyData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, companyData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        companyName: values.companyName,
        companyCode: values.companyCode,
        companyLogo: (values.companyLogo || []).map((file) => file.name).join(", "),
        gstNumber: values.gstNumber,
        panNumber: values.panNumber,
        email: values.email,
        contactNumber: values.contactNumber,
        address: values.address,
        state: values.state,
        city: values.city,
        pincode: values.pincode,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Company added successfully!"
          : "Company updated successfully!",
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
        return "Add Company";
      case "edit":
        return "Edit Company";
      case "view":
        return "View Company";
      default:
        return "Company";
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
              label="Company Name"
              name="companyName"
              rules={[
                { required: true, message: "Please enter company name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter company name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Company Code"
              name="companyCode"
              rules={[
                { required: true, message: "Please enter company code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter company code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Company Logo"
              name="companyLogo"
              valuePropName="fileList"
              getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
              style={{ marginBottom: 14 }}
            >
              <Upload
                beforeUpload={() => false}
                maxCount={1}
              >
                <Button icon={<UploadOutlined />}>Choose File</Button>
              </Upload>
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
              label="Contact Number"
              name="contactNumber"
              rules={[
                { required: true, message: "Please enter contact number" },
                { pattern: /^[0-9]{10}$/, message: "Please enter valid 10 digit number" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter contact number" size="middle" maxLength={10} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Address"
              name="address"
              rules={[
                { required: true, message: "Please enter address" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter address" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="State"
              name="state"
              rules={[
                { required: true, message: "Please select state" },
              ]}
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
              rules={[
                { required: true, message: "Please enter city" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter city" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Pincode"
              name="pincode"
              rules={[
                { required: true, message: "Please enter pincode" },
              ]}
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

export default CompanyModal;
