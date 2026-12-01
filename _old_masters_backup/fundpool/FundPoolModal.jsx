import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Spin,
  Row,
  Col,
} from "antd";
import { SaveOutlined } from "@ant-design/icons";

const { Option } = Select;

const FundPoolModal = ({
  visible,
  onCancel,
  onSave,
  editingPool,
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      if (editingPool) {
        form.setFieldsValue({
          code: editingPool.code,
          name: editingPool.name,
          balance: editingPool.balance || 0,
          status: editingPool.status || "Active",
        });
      } else {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
          balance: 0,
        });
      }
    }
  }, [visible, editingPool, form]);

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
          {editingPool ? "Edit Fund Pool" : "Add Fund Pool"}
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
          {editingPool ? "Update Pool" : "Save Pool"}
        </Button>,
      ]}
    >
      <Spin spinning={isSubmitting || loading}>
        <Form form={form} layout="vertical" className="mt-1">
          <Row gutter={[16, 0]}>
            <Col xs={24} md={24}>
              {/* <Form.Item
                label={
                  <span
                    style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}
                  >
                    Pool Code
                  </span>
                }
                name="code"
                help={
                  <span style={{ fontSize: 12, color: "#9ca3af" }}>
                    {editingPool
                      ? "Pool code cannot be modified."
                      : "Pool code is auto-generated."}
                  </span>
                }
              >
                <Input
                  size="large"
                  disabled
                  style={{
                    borderRadius: 8,
                    height: 40,
                    background: "#f5f6fa",
                    color: "#000",
                    fontWeight: 600,
                  }}
                />
              </Form.Item> */}
            </Col>

            <Col xs={24} md={24}>
              <Form.Item
                label={
                  <span
                    style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}
                  >
                    Pool Name
                  </span>
                }
                name="name"
                rules={[
                  {
                    required: true,
                    message: "Please enter pool name",
                  },
                  {
                    min: 2,
                    message: "Pool name must be at least 2 characters",
                  },
                ]}
                className="mb-2"
              >
                <Input
                  size="large"
                  placeholder="e.g., Main Operations, Maintenance Reserve"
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
                    Balance (AED)
                  </span>
                }
                name="balance"
                rules={[
                  {
                    required: true,
                    message: "Please enter balance",
                  },
                  {
                    type: "number",
                    min: 0,
                    message: "Balance must be greater than or equal to 0",
                  },
                ]}
                className="mb-2"
              >
                <InputNumber
                  size="large"
                  min={0}
                  step={100}
                  style={{
                    width: "100%",
                    borderRadius: 8,
                    height: 40,
                  }}
                  placeholder="Enter balance amount"
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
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

            {editingPool && editingPool.id && (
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
                    Editing pool ID: <strong>{editingPool.id}</strong>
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

export default FundPoolModal;
