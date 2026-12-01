import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Button, Spin, Row, Col } from "antd";
import { SaveOutlined } from "@ant-design/icons";
import { getRequest } from "../../../Helpers";

const { Option } = Select;

const OtherPersonModal = ({
  visible,
  onCancel,
  onSave,
  editingPerson,
  statuses,
  loading = false,
}) => {
  const [form] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [designations, setDesignations] = useState([]);
  const [loadingDesignations, setLoadingDesignations] = useState(false);

  // Fetch designations from API
  const fetchDesignations = async () => {
    setLoadingDesignations(true);
    try {
      const response = await getRequest("Designations?PageSize=100&Status=Active");
      if (response?.data?.success) {
        const list = Array.isArray(response.data.data) ? response.data.data : [];
        setDesignations(list.filter(d => d.status === "Active"));
      }
    } catch (error) {
      console.error("Failed to fetch designations:", error);
    } finally {
      setLoadingDesignations(false);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchDesignations();
      if (editingPerson) {
        form.setFieldsValue({
          code: editingPerson.code,
          name: editingPerson.name,
          designation: editingPerson.designation,
          mobile: editingPerson.mobile,
          email: editingPerson.email,
          address: editingPerson.address,
          city: editingPerson.city,
          state: editingPerson.state,
          pincode: editingPerson.pincode,
          remarks: editingPerson.remarks,
          status: editingPerson.status || "Active",
        });
      } else {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, editingPerson, form]);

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
        <span style={{ fontSize: 16, fontWeight: 600 }}>
          {editingPerson ? "Edit Person" : "Add Other Person"}
        </span>
      }
      open={visible}
      onCancel={handleCancel}
      width={700}
      centered
      destroyOnClose
      confirmLoading={isSubmitting || loading}
      bodyStyle={{
        // paddingTop: 12,
        // paddingBottom: 8,
        // paddingLeft: 20,
        paddingRight: 20,
        maxHeight: "75vh",
        overflowY: "auto",
      }}
      footer={[
        <Button
          key="cancel"
          onClick={handleCancel}
          style={{ borderRadius: 6, height: 36 }}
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
            borderRadius: 6,
            height: 36,
            background: "#1677ff",
            borderColor: "#1677ff",
          }}
        >
          {editingPerson ? "Update" : "Save"}
        </Button>,
      ]}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" style={{ marginTop: -4 }}>
          <Row gutter={[12, 0]}>
            <Col xs={24} md={12}>
              <Form.Item
                name="name"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Name</span>
                }
                rules={[
                  { required: true, message: "Please enter full name" },
                  { min: 2, message: "Name must be at least 2 characters" },
                ]}
                style={{ marginBottom: 8 }}
              >
                <Input
                  placeholder="Full name"
                  size="middle"
                  style={{ height: 34 }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="designation"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>
                    Designation
                  </span>
                }
                rules={[
                  { required: true, message: "Please select designation" },
                ]}
                style={{ marginBottom: 8 }}
              >
                <Select
                  placeholder="Select designation"
                  size="middle"
                  style={{ height: 34 }}
                  showSearch
                  optionFilterProp="children"
                  loading={loadingDesignations}
                  allowClear
                  filterOption={(input, option) =>
                    (option?.children ?? "")
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                >
                  {designations.map((designation) => (
                    <Option key={designation.id} value={designation.name}>
                      {designation.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="mobile"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Mobile</span>
                }
                rules={[
                  { required: true, message: "Please enter mobile number" },
                  {
                    pattern: /^[0-9]{10}$/,
                    message: "Enter a valid 10-digit mobile number",
                  },
                ]}
                style={{ marginBottom: 8 }}
              >
                <Input
                  placeholder="10-digit mobile"
                  maxLength={10}
                  size="middle"
                  style={{ height: 34 }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="email"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Email</span>
                }
                rules={[{ type: "email", message: "Enter a valid email" }]}
                style={{ marginBottom: 8 }}
              >
                <Input
                  placeholder="email@example.com"
                  size="middle"
                  style={{ height: 34 }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={24}>
              <Form.Item
                name="address"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Address</span>
                }
                style={{ marginBottom: 8 }}
              >
                <Input.TextArea
                  rows={3}
                  placeholder="House / Street / Area"
                  style={{ fontSize: 13 }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name="city"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>City</span>
                }
                style={{ marginBottom: 8 }}
              >
                <Input
                  placeholder="City"
                  size="middle"
                  style={{ height: 34 }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name="state"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>State</span>
                }
                style={{ marginBottom: 8 }}
              >
                <Input
                  placeholder="State"
                  size="middle"
                  style={{ height: 34 }}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                name="pincode"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>
                    PIN Code
                  </span>
                }
                rules={[
                  { pattern: /^[0-9]{6}$/, message: "Enter a 6-digit PIN" },
                ]}
                style={{ marginBottom: 8 }}
              >
                <Input
                  placeholder="6-digit PIN"
                  maxLength={6}
                  size="middle"
                  style={{ height: 34 }}
                />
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
                <Select size="middle" style={{ height: 34 }}>
                  {statuses.map((status) => (
                    <Option key={status} value={status}>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background:
                              status === "Active" ? "#22c55e" : "#9ca3af",
                          }}
                        ></span>
                        {status}
                      </span>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="remarks"
                label={
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Remarks</span>
                }
                style={{ marginBottom: 0 }}
              >
                <Input
                  placeholder="Optional remarks"
                  size="middle"
                  style={{ height: 34 }}
                />
              </Form.Item>
            </Col>

            {editingPerson && editingPerson.id && (
              <Col xs={24}>
                <div
                  style={{
                    padding: "6px 12px",
                    background: "#f0f9ff",
                    borderRadius: 6,
                    borderLeft: "3px solid #2B6D8F",
                    marginTop: 4,
                  }}
                >
                  <span style={{ fontSize: 12, color: "#1e293b" }}>
                    Editing person ID: <strong>{editingPerson.id}</strong>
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

export default OtherPersonModal;
