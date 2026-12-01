import React, { useState, useEffect } from "react";
import { Modal, Form, Input, Select, Row, Col, Button, message, Spin } from "antd";
import { CloseOutlined, SaveOutlined } from "@ant-design/icons";
import { postRequest, putRequest, getRequest } from "../../../Helpers";

const { Option } = Select;

const RoleModal = ({ 
  visible, 
  onClose, 
  mode = "add", 
  roleData = null,
  onSuccess = null 
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch role details for edit mode
  useEffect(() => {
    if (visible && mode === "edit" && roleData?.id) {
      fetchRoleDetails(roleData.id);
    } else if (visible && mode === "add") {
      form.resetFields();
      form.setFieldsValue({
        status: "Active",
      });
    }
  }, [visible, mode, roleData, form]);

  const fetchRoleDetails = async (roleId) => {
    try {
      setLoading(true);
      const response = await getRequest(`Roles/${roleId}`);
      
      if (response?.data?.success) {
        const data = response.data.data;
        form.setFieldsValue({
          roleName: data.roleName || data.name,
          status: data.status || "Active",
        });
      } else {
        message.error(response?.data?.message || "Failed to fetch role details");
      }
    } catch (error) {
      console.error("Error fetching role details:", error);
      message.error(error?.response?.data?.message || "Failed to fetch role details");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setIsSubmitting(true);

      let response;
      const payload = {
        roleName: values.roleName,
        status: values.status || "Active",
      };

      if (mode === "add") {
        // POST /api/Roles
        response = await postRequest({
          url: "Roles",
          cred: payload,
        });
      } else if (mode === "edit" && roleData?.id) {
        // PUT /api/Roles/{id}
        response = await putRequest({
          url: `Roles/${roleData.id}`,
          cred: payload,
        });
      }

      if (response?.data?.success) {
        message.success(
          mode === "add" ? "Role added successfully!" : "Role updated successfully!"
        );
        form.resetFields();
        onClose();
        // Callback to refresh parent list
        if (onSuccess) onSuccess();
      } else {
        message.error(response?.data?.message || "Operation failed");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      message.error(error?.response?.data?.message || "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const getTitle = () => {
    return mode === "add" ? "Add New Role" : "Edit Role";
  };

  return (
    <Modal
      title={<span style={{ fontSize: 17, fontWeight: 600 }}>{getTitle()}</span>}
      open={visible}
      onCancel={handleCancel}
      width={650}
      centered
      destroyOnClose
      confirmLoading={isSubmitting}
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
          loading={isSubmitting}
          onClick={handleSubmit}
          style={{
            borderRadius: 8,
            height: 40,
            background: "#1677ff",
            borderColor: "#1677ff",
          }}
        >
          Save
        </Button>,
      ]}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" className="mt-1">
          <Row gutter={[16, 0]}>
            <Col xs={24} md={24}>
              <Form.Item
                label={
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}>
                    Role Name 
                  </span>
                }
                name="roleName"
                rules={[
                  {
                    required: true,
                    message: "Please enter role name",
                  },
                  {
                    min: 2,
                    message: "Role name must be at least 2 characters",
                  },
                ]}
                className="mb-2"
              >
                <Input
                  size="large"
                  placeholder="Enter role name (e.g., Admin, Staff)"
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
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}>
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
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "#22c55e",
                      }}></span>
                      Active
                    </span>
                  </Option>
                  <Option value="Inactive">
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "#9ca3af",
                      }}></span>
                      Inactive
                    </span>
                  </Option>
                </Select>
              </Form.Item>
            </Col>

            {mode === "edit" && roleData?.id && (
              <Col xs={24}>
                <div style={{
                  padding: "8px 12px",
                  background: "#f0f9ff",
                  borderRadius: 8,
                  borderLeft: "3px solid #2B6D8F",
                  marginTop: 4,
                }}>
                  <span style={{
                    fontSize: 12,
                    color: "#1e293b",
                  }}>
                    Editing role ID: <strong>{roleData.id}</strong>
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

export default RoleModal;