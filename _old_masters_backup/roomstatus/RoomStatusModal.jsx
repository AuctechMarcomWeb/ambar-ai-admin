import React, { useState, useEffect } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  message,
  Spin,
  Row,
  Col,
} from "antd";
import { CloseOutlined, SaveOutlined } from "@ant-design/icons";

const { Option } = Select;

const RoomStatusModal = ({
  visible,
  onClose,
  mode = "add",
  statusData = null,
  onSave,
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible && mode === "edit" && statusData) {
      form.setFieldsValue({
        name: statusData.name,
        status: statusData.status || "Active",
      });
    } else if (visible && mode === "add") {
      form.resetFields();
      form.setFieldsValue({
        status: "Active",
      });
    }
  }, [visible, mode, statusData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setIsSubmitting(true);

      if (onSave) {
        await onSave(values);
      }

      setIsSubmitting(false);
      form.resetFields();
    } catch (error) {
      setIsSubmitting(false);
      console.log("Validation failed:", error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const getTitle = () => {
    return mode === "add" ? "Add New Room Status" : "Edit Room Status";
  };

  return (
    <Modal
      title={
        <span style={{ fontSize: 17, fontWeight: 600 }}>{getTitle()}</span>
      }
      open={visible}
      onCancel={handleCancel}
      width={650}
      centered
      destroyOnClose
      confirmLoading={isSubmitting || loading}
      footer={[
        <Button
          key="cancel"
          onClick={handleCancel}
          style={{ borderRadius: 8, height: 40 }}
        >
          Cancel
        </Button>,
        <Button
          key="save"
          type="primary"
          icon={<SaveOutlined />}
          loading={isSubmitting || loading}
          onClick={handleSubmit}
          style={{
            borderRadius: 8,
            height: 40,
            background: "#1677ff",
            borderColor: "#1677ff",
          }}
        >
          {mode === "add" ? "Add Status" : "Update Status"}
        </Button>,
      ]}
    >
      <Spin spinning={isSubmitting || loading}>
        <Form form={form} layout="vertical" className="mt-1">
          <Row gutter={[16, 0]}>
            <Col xs={24} md={24}>
              <Form.Item
                label={
                  <span
                    style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}
                  >
                    Status Name
                  </span>
                }
                name="name"
                rules={[
                  {
                    required: true,
                    message: "Please enter status name",
                  },
                  {
                    min: 2,
                    message: "Status name must be at least 2 characters",
                  },
                ]}
                className="mb-2"
              >
                <Input
                  size="large"
                  placeholder="Enter status name (e.g., Vacant, Occupied)"
                  style={{
                    borderRadius: 8,
                    height: 40,
                  }}
                />
              </Form.Item>
            </Col>

            {/* <Col xs={24} md={24}>
              <Form.Item
                label={
                  <span
                    style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}
                  >
                    Status <span style={{ color: "#ef4444" }}>*</span>
                  </span>
                }
                name="status"
                rules={[
                  {
                    required: true,
                    message: "Please select status",
                  },
                ]}
                className="mb-1"
              >
                <Select
                  size="large"
                  placeholder="Select Status"
                  style={{
                    borderRadius: 8,
                    height: 40,
                  }}
                >
                  <Option value="Active">
                    <span
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: "#22c55e",
                        }}
                      ></span>
                      Active
                    </span>
                  </Option>
                  <Option value="Inactive">
                    <span
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: "#9ca3af",
                        }}
                      ></span>
                      Inactive
                    </span>
                  </Option>
                </Select>
              </Form.Item>
            </Col> */}

            {mode === "edit" && statusData?.id && (
              <Col xs={24}>
                <div
                  style={{
                    padding: "8px 12px",
                    background: "#f0f9ff",
                    borderRadius: 8,
                    borderLeft: "3px solid #2B6D8F",
                    marginTop: 4,
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      color: "#1e293b",
                    }}
                  >
                    Editing status ID:{" "}
                    <strong>{statusData.statusId || statusData.id}</strong>
                  </span>
                </div>
              </Col>
            )}
          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default RoomStatusModal;
