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

// ========== DROPDOWN OPTIONS (dummy) ==========
const UNIT_TYPE_OPTIONS = ["Weight","Volume","Length","Count"];
const STATUS_OPTIONS = ["Active","Inactive"];

const UomModal = ({
  visible,
  onClose,
  mode = "add",
  unitData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && unitData) {
        form.setFieldsValue({
          unitName: unitData.unitName,
          unitCode: unitData.unitCode,
          unitType: unitData.unitType,
          description: unitData.description,
          status: unitData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, unitData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        unitName: values.unitName,
        unitCode: values.unitCode,
        unitType: values.unitType,
        description: values.description,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Unit added successfully!"
          : "Unit updated successfully!",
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
        return "Add Unit";
      case "edit":
        return "Edit Unit";
      case "view":
        return "View Unit";
      default:
        return "Unit";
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
              label="Unit Name"
              name="unitName"
              rules={[
                { required: true, message: "Please enter unit name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter unit name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Unit Code"
              name="unitCode"
              rules={[
                { required: true, message: "Please enter unit code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter unit code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Unit Type"
              name="unitType"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select unit type" size="middle" showSearch allowClear>
                {UNIT_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Description"
              name="description"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter description" size="middle" />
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

export default UomModal;
