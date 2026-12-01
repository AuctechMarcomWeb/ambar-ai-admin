import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  message,
} from "antd";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS (dummy) ==========
const DEPARTMENT_HEAD_OPTIONS = ["Rahul Sharma","Priya Verma","Amit Kumar","Neha Singh","Vikas Gupta","Suresh Yadav"];
const STATUS_OPTIONS = ["Active","Inactive"];

const DepartmentModal = ({
  visible,
  onClose,
  mode = "add",
  departmentData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && departmentData) {
        form.setFieldsValue({
          departmentName: departmentData.departmentName,
          departmentCode: departmentData.departmentCode,
          departmentHead: departmentData.departmentHead,
          description: departmentData.description,
          status: departmentData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, departmentData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        departmentName: values.departmentName,
        departmentCode: values.departmentCode,
        departmentHead: values.departmentHead,
        description: values.description,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Department added successfully!"
          : "Department updated successfully!",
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
        return "Add Department";
      case "edit":
        return "Edit Department";
      case "view":
        return "View Department";
      default:
        return "Department";
    }
  };

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onCancel={handleCancel}
      onOk={handleSubmit}
      width={550}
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
              label="Department Name"
              name="departmentName"
              rules={[
                { required: true, message: "Please enter department name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter department name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Department Code"
              name="departmentCode"
              rules={[
                { required: true, message: "Please enter department code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter department code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Department Head"
              name="departmentHead"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select department head" size="middle" showSearch allowClear>
                {DEPARTMENT_HEAD_OPTIONS.map((item) => (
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

export default DepartmentModal;
