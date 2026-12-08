import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin } from "antd";

const { Option } = Select;

const DepartmentModal = ({ visible, onClose, mode = "add", departmentData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && departmentData) {
      form.setFieldsValue({
        departmentName: departmentData.departmentName,
        departmentCode: departmentData.departmentCode,
        status: departmentData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, departmentData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        // Create: name + code + status ek saath
        const payload = {
          departmentName: values.departmentName.trim(),
          departmentCode: values.departmentCode.trim().toUpperCase(),
          status: values.status,
        };
        await onSave(payload, mode, null);

      } else {
        // Update: name/code alag, status alag endpoint
        const existing = departmentData;

        const updatePayload = {};
        if (values.departmentName.trim() !== existing.departmentName)
          updatePayload.departmentName = values.departmentName.trim();
        if (values.departmentCode.trim().toUpperCase() !== existing.departmentCode)
          updatePayload.departmentCode = values.departmentCode.trim().toUpperCase();

        // Status change → alag endpoint
        const statusChanged = values.status !== existing.status;

        await onSave(
          { updatePayload, statusPayload: statusChanged ? values.status : null },
          mode,
          existing.id,
        );
      }

      form.resetFields();
      onClose();
    } catch (err) {
      // API error shown in parent
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => { form.resetFields(); onClose(); };
  const isView = mode === "view";
  const title = mode === "add" ? "Add Department" : mode === "edit" ? "Edit Department" : "View Department";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={500}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "60vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* Department Name */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Department Name"
                name="departmentName"
                rules={[
                  { required: true, message: "Department name is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 150, message: "Maximum 150 characters" },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input placeholder="e.g. Human Resources" size="middle" />
              </Form.Item>
            </Col>

            {/* Department Code */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Department Code"
                name="departmentCode"
                rules={[
                  { required: true, message: "Department code is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 20, message: "Maximum 20 characters" },
                  {
                    pattern: /^[A-Za-z0-9-]+$/,
                    message: "Only letters, numbers and hyphen allowed",
                  },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input
                  placeholder="e.g. HR"
                  size="middle"
                  style={{ textTransform: "uppercase" }}
                />
              </Form.Item>
            </Col>

            {/* Status */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Status"
                name="status"
                rules={[{ required: true, message: "Status is required" }]}
                style={{ marginBottom: 14 }}
              >
                <Select placeholder="Select status" size="middle">
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default DepartmentModal;
