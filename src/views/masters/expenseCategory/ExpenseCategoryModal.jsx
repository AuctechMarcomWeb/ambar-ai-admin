import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  message,
  Radio,
} from "antd";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS ==========
const EXPENSE_TYPE_OPTIONS = ["TRANSPORT", "OPERATIONAL", "MAINTENANCE", "ADMINISTRATIVE"];
const STATUS_OPTIONS = ["ACTIVE", "INACTIVE"];

const ExpenseCategoryModal = ({
  visible,
  onClose,
  mode = "add",
  expenseCategoryData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && expenseCategoryData) {
        form.setFieldsValue({
          categoryName: expenseCategoryData.categoryName,
          categoryCode: expenseCategoryData.categoryCode,
          expenseType: expenseCategoryData.expenseType,
          description: expenseCategoryData.description,
          approvalRequired: expenseCategoryData.approvalRequired,
          status: expenseCategoryData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "ACTIVE",
          approvalRequired: false,
        });
      }
    }
  }, [visible, mode, expenseCategoryData, form]);

  // ========== SAVE ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        const payload = {
          categoryName: values.categoryName.trim(),
          categoryCode: values.categoryCode.toUpperCase().trim(),
          expenseType: values.expenseType,
          approvalRequired: values.approvalRequired || false,
          description: values.description || null,
          status: values.status,
        };
        await onSave(payload, mode, null);
      } else {
        const existing = expenseCategoryData;
        const updatePayload = {};

        if (values.categoryName.trim() !== existing.categoryName) updatePayload.categoryName = values.categoryName.trim();
        if (values.categoryCode.toUpperCase().trim() !== existing.categoryCode) updatePayload.categoryCode = values.categoryCode.toUpperCase().trim();
        if (values.expenseType !== existing.expenseType) updatePayload.expenseType = values.expenseType;
        if (values.approvalRequired !== existing.approvalRequired) updatePayload.approvalRequired = values.approvalRequired;
        if ((values.description || null) !== (existing.description || null)) updatePayload.description = values.description || null;

        if (Object.keys(updatePayload).length === 0) {
          message.info("No changes detected");
          onClose();
          return;
        }

        await onSave(updatePayload, mode, existing.id);
      }

      form.resetFields();
      onClose();
    } catch (error) {
      console.error("Submit error:", error);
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
        return "Add Expense Category";
      case "edit":
        return "Edit Expense Category";
      case "view":
        return "View Expense Category";
      default:
        return "Expense Category";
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
              label="Category Name"
              name="categoryName"
              rules={[
                { required: true, message: "Please enter category name" },
                { min: 2, message: "Minimum 2 characters" },
                { max: 200, message: "Cannot exceed 200 characters" },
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
                { min: 2, message: "Minimum 2 characters" },
                { max: 20, message: "Cannot exceed 20 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input 
                placeholder="e.g. DSL, TOL" 
                size="middle" 
                style={{ textTransform: "uppercase" }}
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expense Type"
              name="expenseType"
              rules={[{ required: true, message: "Please select expense type" }]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select expense type" size="middle" showSearch>
                {EXPENSE_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item.charAt(0) + item.slice(1).toLowerCase()}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approval Required"
              name="approvalRequired"
              valuePropName="checked"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                <Radio value={true}>Yes</Radio>
                <Radio value={false}>No</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Description"
              name="description"
              rules={[{ max: 500, message: "Cannot exceed 500 characters" }]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={3} placeholder="Enter description (optional)" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Status"
              name="status"
              rules={[{ required: true, message: "Please select status" }]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select status" size="middle">
                {STATUS_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item === "ACTIVE" ? "Active" : "Inactive"}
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

export default ExpenseCategoryModal;
