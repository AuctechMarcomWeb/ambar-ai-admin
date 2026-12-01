import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Button, Spin, Row, Col } from "antd";
import { SaveOutlined, CloseOutlined } from "@ant-design/icons";

const { Option } = Select;

const getTypeColor = (type) => {
  const colorMap = {
    Income: "#22c55e",
    Expense: "#ef4444",
  };

  return colorMap[type] || "#64748b";
};

const getStatusColor = (status) =>
  status === "Active" ? "#22c55e" : "#9ca3af";

const DotLabel = ({ color, label }) => (
  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
    <span
      style={{
        display: "inline-block",
        width: 7,
        height: 7,
        borderRadius: "50%",
        background: color,
      }}
    />
    {label}
  </span>
);

const AccountHeadModal = ({
  visible,
  onCancel,
  onSave,
  editingHead,
  accountTypes = [],
  statuses = [],
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) return;

    if (editingHead) {
      form.setFieldsValue({
        code: editingHead.code,
        name: editingHead.name,
        type: editingHead.type,
        status: editingHead.status || "Active",
      });
      return;
    }

    form.resetFields();
    form.setFieldsValue({
      status: "Active",
      type: "Income",
    });
  }, [visible, editingHead, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setIsSubmitting(true);
      await onSave?.(values);
      form.resetFields();
    } catch (error) {
      if (error?.errorFields) {
        console.log("Validate Failed:", error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel?.();
  };

  const saving = isSubmitting || loading;

  return (
    <Modal
      title={
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#172133" }}>
            {editingHead ? "Edit Account Head" : "Add New Account Head"}
          </div>
      
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      width={560}
      centered
      destroyOnClose
      confirmLoading={saving}
      styles={{
        body: {
          padding: 9,
        },
      }}
      footer={[
  
        <Button
          key="save"
          type="primary"
          icon={<SaveOutlined />}
          loading={saving}
          onClick={handleOk}
          style={{
            borderRadius: 6,
            height: 36,
            background: "#1677ff",
            borderColor: "#1677ff",
            fontWeight: 700,
          }}
        >
          {editingHead ? "Update" : "Save"}
        </Button>,
      ]}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" style={{ marginTop: -4 }}>
          <Row gutter={[12, 0]}>
            {editingHead?.code && (
              <Col xs={24}>
                <Form.Item
                  name="code"
                  label={
                    <span style={{ fontSize: 12, fontWeight: 600 }}>
                      Account Head Code
                    </span>
                  }
                  style={{ marginBottom: 8 }}
                >
                  <Input
                    disabled
                    size="middle"
                    style={{ height: 34, color: "#334155", fontWeight: 600 }}
                  />
                </Form.Item>
              </Col>
            )}

            <Col xs={24}>
              <Form.Item
                name="name"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>
                    Account Head Name{" "}
                  </span>
                }
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Please enter account head name",
                  },
                  { min: 2, message: "Name must be at least 2 characters" },
                  { max: 100, message: "Name cannot exceed 100 characters" },
                ]}
                style={{ marginBottom: 8 }}
              >
                <Input
                  placeholder="Enter account head name"
                  size="middle"
                  style={{ height: 34 }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="type"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>
                    Account Type
                  </span>
                }
                rules={[
                  { required: true, message: "Please select account type" },
                ]}
                style={{ marginBottom: 8 }}
              >
                <Select
                  size="middle"
                  style={{ height: 34 }}
                  placeholder="Select account type"
                >
                  {accountTypes.map((type) => (
                    <Option key={type} value={type}>
                      <DotLabel color={getTypeColor(type)} label={type} />
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="status"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Status</span>
                }
                rules={[{ required: true, message: "Please select status" }]}
                style={{ marginBottom: 8 }}
              >
                <Select
                  size="middle"
                  style={{ height: 34 }}
                  placeholder="Select status"
                >
                  {statuses.map((status) => (
                    <Option key={status} value={status}>
                      <DotLabel color={getStatusColor(status)} label={status} />
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {editingHead?.id && (
              <Col xs={24}>
                <div
                  style={{
                    padding: "8px 12px",
                    background: "#f0f9ff",
                    borderRadius: 6,
                    borderLeft: "3px solid #2B6D8F",
                    marginTop: 4,
                  }}
                >
                  <span style={{ fontSize: 12, color: "#1e293b" }}>
                    Editing head ID: <strong>{editingHead.id}</strong>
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

export default AccountHeadModal;
