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
  Radio,
} from "antd";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS (dummy) ==========
const APPLICABLE_TO_OPTIONS = ["Vehicle","Employee","Asset","Facility"];
const RENEWAL_REQUIRED_OPTIONS = ["Yes","No"];
const REMINDER_FREQUENCY_OPTIONS = ["Once","Hourly","Daily","Weekly","Monthly"];
const STATUS_OPTIONS = ["Active","Inactive"];

const ComplianceCategoryModal = ({
  visible,
  onClose,
  mode = "add",
  complianceCategoryData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && complianceCategoryData) {
        form.setFieldsValue({
          categoryId: complianceCategoryData.categoryId,
          categoryName: complianceCategoryData.categoryName,
          categoryCode: complianceCategoryData.categoryCode,
          applicableTo: complianceCategoryData.applicableTo,
          description: complianceCategoryData.description,
          renewalRequired: complianceCategoryData.renewalRequired,
          defaultReminderDays: complianceCategoryData.defaultReminderDays,
          reminderFrequency: complianceCategoryData.reminderFrequency,
          status: complianceCategoryData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, complianceCategoryData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        categoryName: values.categoryName,
        categoryCode: values.categoryCode,
        applicableTo: values.applicableTo,
        description: values.description,
        renewalRequired: values.renewalRequired,
        defaultReminderDays: values.defaultReminderDays,
        reminderFrequency: values.reminderFrequency,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Compliance Category added successfully!"
          : "Compliance Category updated successfully!",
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
        return "Add Compliance Category";
      case "edit":
        return "Edit Compliance Category";
      case "view":
        return "View Compliance Category";
      default:
        return "Compliance Category";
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
              label="Category ID"
              name="categoryId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Category Name"
              name="categoryName"
              rules={[
                { required: true, message: "Please enter category name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter category name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Category Code"
              name="categoryCode"
              rules={[
                { required: true, message: "Please enter category code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter category code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Applicable To"
              name="applicableTo"
              rules={[
                { required: true, message: "Please select applicable to" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select applicable to" size="middle" showSearch allowClear>
                {APPLICABLE_TO_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Description"
              name="description"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter description" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Renewal Required"
              name="renewalRequired"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {RENEWAL_REQUIRED_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Default Reminder Days"
              name="defaultReminderDays"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter default reminder days"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Reminder Frequency"
              name="reminderFrequency"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select reminder frequency" size="middle" showSearch allowClear>
                {REMINDER_FREQUENCY_OPTIONS.map((item) => (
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

export default ComplianceCategoryModal;
