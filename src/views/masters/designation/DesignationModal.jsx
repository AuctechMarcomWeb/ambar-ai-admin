import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin } from "antd";
import { getRequest } from "../../../Helpers";

const { Option } = Select;

const DesignationModal = ({ visible, onClose, mode = "add", designationData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Departments dropdown — backend se load
  const [departments, setDepartments] = useState([]);
  const [deptsLoading, setDeptsLoading] = useState(false);

  // ── Load active departments for dropdown
  useEffect(() => {
    if (!visible) return;
    const loadDepts = async () => {
      setDeptsLoading(true);
      try {
        const res = await getRequest("departments?isPagination=false&status=ACTIVE");
        setDepartments(res?.data?.data || []);
      } catch {
        // silent fail
      } finally {
        setDeptsLoading(false);
      }
    };
    loadDepts();
  }, [visible]);

  // ── Pre-fill form
  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && designationData) {
      form.setFieldsValue({
        designationName: designationData.designationName,
        designationCode: designationData.designationCode,
        departmentId: designationData.departmentId,   // UUID
        status: designationData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, designationData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        const payload = {
          designationName: values.designationName.trim(),
          designationCode: values.designationCode.trim().toUpperCase(),
          departmentId: values.departmentId,
          status: values.status,
        };
        await onSave(payload, mode, null);

      } else {
        const existing = designationData;
        const updatePayload = {};

        if (values.designationName.trim() !== existing.designationName)
          updatePayload.designationName = values.designationName.trim();
        if (values.designationCode.trim().toUpperCase() !== existing.designationCode)
          updatePayload.designationCode = values.designationCode.trim().toUpperCase();
        if (values.departmentId !== existing.departmentId)
          updatePayload.departmentId = values.departmentId;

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
  const title = mode === "add" ? "Add Designation" : mode === "edit" ? "Edit Designation" : "View Designation";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={600}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "65vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* Designation Name */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Designation Name"
                name="designationName"
                rules={[
                  { required: true, message: "Designation name is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 150, message: "Maximum 150 characters" },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input placeholder="e.g. HR Manager" size="middle" />
              </Form.Item>
            </Col>

            {/* Designation Code */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Designation Code"
                name="designationCode"
                rules={[
                  { required: true, message: "Designation code is required" },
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
                  placeholder="e.g. HR-MGR"
                  size="middle"
                  style={{ textTransform: "uppercase" }}
                />
              </Form.Item>
            </Col>

            {/* Department — backend se load, UUID bhejta hai */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Department"
                name="departmentId"
                rules={[{ required: true, message: "Department is required" }]}
                style={{ marginBottom: 14 }}
              >
                <Select
                  placeholder={deptsLoading ? "Loading..." : "Select department"}
                  size="middle"
                  showSearch
                  loading={deptsLoading}
                  optionFilterProp="children"
                  allowClear
                >
                  {departments.map((d) => (
                    <Option key={d.id} value={d.id}>
                      {d.departmentName} ({d.departmentCode})
                    </Option>
                  ))}
                </Select>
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

export default DesignationModal;
