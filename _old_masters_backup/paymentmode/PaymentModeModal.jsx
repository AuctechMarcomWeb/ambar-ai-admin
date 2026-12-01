import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Button, Spin, Row, Col } from "antd";
import { SaveOutlined } from "@ant-design/icons";

const { Option } = Select;

const PaymentModeModal = ({
  visible,
  onCancel,
  onSave,
  editingMode,
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      if (editingMode) {
        form.setFieldsValue({
          name: editingMode.name,
          status: editingMode.status || "Active",
        });
      } else {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, editingMode, form]);

  const handleOk = () => {
    form
      .validateFields()
      .then(async (values) => {
        setIsSubmitting(true);
        if (onSave) {
          await onSave(values);
        }
        setIsSubmitting(false);
        form.resetFields();
      })
      .catch((info) => {
        console.log("Validate Failed:", info);
        setIsSubmitting(false);
      });
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        <span style={{ fontSize: 17, fontWeight: 600 }}>
          {editingMode ? "Edit Payment Mode" : "Add Payment Mode"}
        </span>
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
          onClick={handleOk}
          style={{
            borderRadius: 8,
            height: 40,
            background: "#1677ff",
            borderColor: "#1677ff",
          }}
        >
          {editingMode ? "Update Mode" : "Save Mode"}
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
                    Mode Name 
                  </span>
                }
                name="name"
                rules={[
                  {
                    required: true,
                    message: "Please enter mode name",
                  },
                  {
                    min: 2,
                    message: "Mode name must be at least 2 characters",
                  },
                ]}
                className="mb-2"
              >
                <Input
                  size="large"
                  placeholder="e.g., Cash, Cheque, Bank Transfer"
                  style={{
                    borderRadius: 8,
                    height: 40,
                  }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={24}>
              <Form.Item
                label={
                  <span
                    style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}
                  >
                    Status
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
            </Col>

            {editingMode && editingMode.id && (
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
                    Editing mode ID: <strong>{editingMode.id}</strong>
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

export default PaymentModeModal;
