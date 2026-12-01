import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  InputNumber,
  message,
} from "antd";
import { postRequest, putRequest } from "../../../Helpers";

const { Option } = Select;

const FloorModal = ({
  visible,
  onClose,
  mode = "add",
  floorData = null,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && floorData) {
        form.setFieldsValue({
          name: floorData.name,
          number: floorData.floorNumber,
          status: floorData.status || "Active",
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          number: 0,
          status: "Active",
        });
      }
    }
  }, [visible, mode, floorData, form]);

  // ========== API CALLS ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      let response;

      if (mode === "add") {
        response = await postRequest({
          url: "Floors",
          cred: {
            name: values.name,
            number: values.number || 0,
            status: values.status || "Active",
          },
        });
      } else if (mode === "edit") {
        response = await putRequest({
          url: `Floors/${floorData?.id}`,
          cred: {
            name: values.name,
            number: values.number || 0,
            status: values.status || "Active",
          },
        });
      }

      if (response?.data?.success) {
        message.success(
          mode === "add"
            ? "Floor added successfully!"
            : "Floor updated successfully!",
        );
        form.resetFields();
        onSuccess?.();
        onClose();
      } else {
        message.error(
          response?.data?.message ||
            (mode === "add" ? "Failed to add floor" : "Failed to update floor"),
        );
      }
    } catch (error) {
      console.error("Error saving floor:", error);
      message.error(
        error?.response?.data?.message ||
          (mode === "add" ? "Failed to add floor" : "Failed to update floor"),
      );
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
        return "Add Floor";
      case "edit":
        return "Edit Floor";
      case "view":
        return "View Floor";
      default:
        return "Floor";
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
  destroyOnClose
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
              label="Floor Name"
              name="name"
              rules={[
                { required: true, message: "Please enter floor name" },
                { max: 100, message: "Name cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter floor name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Floor Number"
              name="number"
              rules={[
                { required: true, message: "Please enter floor number" },
                {
                  type: "number",
                  min: 0,
                  message: "Floor number must be 0 or greater",
                },
              ]}
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter floor number"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Status"
              name="status"
              rules={[{ required: true, message: "Please select status" }]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select Status" size="middle">
                <Option value="Active">Active</Option>
                <Option value="Inactive">Inactive</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default FloorModal;
