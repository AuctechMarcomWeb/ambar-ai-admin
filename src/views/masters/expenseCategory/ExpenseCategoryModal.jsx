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

// ========== DROPDOWN OPTIONS (dummy) ==========
const EXPENSE_TYPE_OPTIONS = ["Transport","Operational","Maintenance","Administrative"];
const APPROVAL_REQUIRED_OPTIONS = ["Yes","No"];
const APPROVAL_AUTHORITY_OPTIONS = ["Admin","Director","Manager","HOD","Employee","Transport Manager","Purchase Team","Rahul Sharma","Priya Verma","Amit Kumar","Neha Singh","Vikas Gupta","Suresh Yadav"];
const STATUS_OPTIONS = ["Active","Inactive"];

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
          categoryId: expenseCategoryData.categoryId,
          categoryName: expenseCategoryData.categoryName,
          categoryCode: expenseCategoryData.categoryCode,
          expenseType: expenseCategoryData.expenseType,
          description: expenseCategoryData.description,
          approvalRequired: expenseCategoryData.approvalRequired,
          approvalAuthority: expenseCategoryData.approvalAuthority,
          status: expenseCategoryData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, expenseCategoryData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        categoryName: values.categoryName,
        categoryCode: values.categoryCode,
        expenseType: values.expenseType,
        description: values.description,
        approvalRequired: values.approvalRequired,
        approvalAuthority: values.approvalAuthority,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Expense Category added successfully!"
          : "Expense Category updated successfully!",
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
              label="Expense Type"
              name="expenseType"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select expense type" size="middle" showSearch allowClear>
                {EXPENSE_TYPE_OPTIONS.map((item) => (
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
              label="Approval Required"
              name="approvalRequired"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {APPROVAL_REQUIRED_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approval Authority"
              name="approvalAuthority"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select approval authority" size="middle" showSearch allowClear>
                {APPROVAL_AUTHORITY_OPTIONS.map((item) => (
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

export default ExpenseCategoryModal;
