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
const DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const STATUS_OPTIONS = ["Active","Inactive"];

const DesignationModal = ({
  visible,
  onClose,
  mode = "add",
  designationData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && designationData) {
        form.setFieldsValue({
          designationName: designationData.designationName,
          designationCode: designationData.designationCode,
          department: designationData.department,
          description: designationData.description,
          status: designationData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, designationData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        designationName: values.designationName,
        designationCode: values.designationCode,
        department: values.department,
        description: values.description,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Designation added successfully!"
          : "Designation updated successfully!",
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
        return "Add Designation";
      case "edit":
        return "Edit Designation";
      case "view":
        return "View Designation";
      default:
        return "Designation";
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
              label="Designation Name"
              name="designationName"
              rules={[
                { required: true, message: "Please enter designation name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter designation name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Designation Code"
              name="designationCode"
              rules={[
                { required: true, message: "Please enter designation code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter designation code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Department"
              name="department"
              rules={[
                { required: true, message: "Please select department" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select department" size="middle" showSearch allowClear>
                {DEPARTMENT_OPTIONS.map((item) => (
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

export default DesignationModal;
