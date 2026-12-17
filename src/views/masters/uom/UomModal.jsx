import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin } from "antd";

const { Option } = Select;
const { TextArea } = Input;

const CATEGORY_OPTIONS = ["Weight","Volume","Length","Count","Area","Temperature","Time","Other"];

const UomModal = ({ visible, onClose, mode = "add", unitData = null, onSave }) => {
  const [form]    = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && unitData) {
      form.setFieldsValue({
        unitName:     unitData.unitName,
        unitSymbol:   unitData.unitSymbol,
        unitCategory: unitData.unitCategory,
        description:  unitData.description,
        status:       unitData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, unitData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        await onSave({
          unitName:     values.unitName.trim(),
          unitSymbol:   values.unitSymbol.trim().toUpperCase(),
          unitCategory: values.unitCategory || null,
          description:  values.description || null,
          status:       values.status,
        }, mode, null);
      } else {
        const ex = unitData;
        const updatePayload = {};
        const s = (v) => v || null;

        if (values.unitName.trim() !== ex.unitName)         updatePayload.unitName     = values.unitName.trim();
        if (values.unitSymbol.trim().toUpperCase() !== ex.unitSymbol) updatePayload.unitSymbol = values.unitSymbol.trim().toUpperCase();
        if (s(values.unitCategory) !== s(ex.unitCategory))  updatePayload.unitCategory = s(values.unitCategory);
        if (s(values.description)  !== s(ex.description))   updatePayload.description  = s(values.description);

        const statusChanged = values.status !== ex.status;
        await onSave({ updatePayload, statusPayload: statusChanged ? values.status : null }, mode, ex.id);
      }

      form.resetFields();
      onClose();
    } catch (err) { /* shown in parent */ }
    finally { setLoading(false); }
  };

  const isView = mode === "view";
  const title  = { add: "Add Unit", edit: "Edit Unit", view: "View Unit" }[mode] || "Unit";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={() => { form.resetFields(); onClose(); }}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={560}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "60vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            <Col xs={24} md={12}>
              <Form.Item label="Unit Name" name="unitName"
                rules={[{ required: true, message: "Unit name is required" }, { min: 2 }, { max: 100 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. Kilogram" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Unit Symbol" name="unitSymbol"
                rules={[{ required: true, message: "Symbol is required" }, { min: 1 }, { max: 20 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. KG" size="middle" style={{ textTransform: "uppercase" }} />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Category" name="unitCategory" style={{ marginBottom: 14 }}>
                <Select placeholder="Select category" size="middle" allowClear showSearch>
                  {CATEGORY_OPTIONS.map(c => <Option key={c} value={c}>{c}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Status" name="status"
                rules={[{ required: true, message: "Status is required" }]}
                style={{ marginBottom: 14 }}>
                <Select size="middle">
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Description" name="description" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Enter description (optional)" />
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default UomModal;
