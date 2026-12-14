import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin, InputNumber } from "antd";

const { Option } = Select;
const { TextArea } = Input;

const CATEGORY_OPTIONS = ["Raw Material","Finished Goods","Packing Material","Spare Parts","Consumables"];
const UNIT_OPTIONS     = ["KG","TON","PCS","LTR","BOX","MTR","BAG","SET","NOS","ROLL"];

const MaterialModal = ({ visible, onClose, mode = "add", materialData = null, onSave }) => {
  const [form]    = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && materialData) {
      form.setFieldsValue({
        materialCode:          materialData.materialCode,
        materialName:          materialData.materialName,
        materialCategory:      materialData.materialCategory,
        materialDescription:   materialData.materialDescription,
        materialSpecification: materialData.materialSpecification,
        defaultUnit:           materialData.defaultUnit,
        hsnCode:               materialData.hsnCode,
        minimumQuantity:       materialData.minimumQuantity,
        status:                materialData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, materialData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        const payload = {
          materialCode:          values.materialCode.trim().toUpperCase(),
          materialName:          values.materialName.trim(),
          materialCategory:      values.materialCategory || null,
          materialDescription:   values.materialDescription || null,
          materialSpecification: values.materialSpecification || null,
          defaultUnit:           values.defaultUnit || null,
          hsnCode:               values.hsnCode || null,
          minimumQuantity:       values.minimumQuantity ?? null,
          status:                values.status,
        };
        await onSave(payload, mode, null);
      } else {
        const ex = materialData;
        const updatePayload = {};
        const s = (v) => v || null;

        if (values.materialCode.trim().toUpperCase() !== ex.materialCode) updatePayload.materialCode = values.materialCode.trim().toUpperCase();
        if (values.materialName.trim() !== ex.materialName)               updatePayload.materialName = values.materialName.trim();
        if (s(values.materialCategory)      !== s(ex.materialCategory))      updatePayload.materialCategory = s(values.materialCategory);
        if (s(values.materialDescription)   !== s(ex.materialDescription))   updatePayload.materialDescription = s(values.materialDescription);
        if (s(values.materialSpecification) !== s(ex.materialSpecification)) updatePayload.materialSpecification = s(values.materialSpecification);
        if (s(values.defaultUnit)           !== s(ex.defaultUnit))           updatePayload.defaultUnit = s(values.defaultUnit);
        if (s(values.hsnCode)               !== s(ex.hsnCode))               updatePayload.hsnCode = s(values.hsnCode);
        if ((values.minimumQuantity ?? null) !== (ex.minimumQuantity ?? null)) updatePayload.minimumQuantity = values.minimumQuantity ?? null;

        const statusChanged = values.status !== ex.status;
        await onSave({ updatePayload, statusPayload: statusChanged ? values.status : null }, mode, ex.id);
      }

      form.resetFields();
      onClose();
    } catch (err) { /* shown in parent */ }
    finally { setLoading(false); }
  };

  const handleCancel = () => { form.resetFields(); onClose(); };
  const isView = mode === "view";
  const title  = { add: "Add Material", edit: "Edit Material", view: "View Material" }[mode] || "Material";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={700}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "70vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            <Col xs={24} md={12}>
              <Form.Item label="Material Code" name="materialCode"
                rules={[{ required: true, message: "Material code is required" }, { min: 2 }, { max: 50 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. RM-STL-01" size="middle" style={{ textTransform: "uppercase" }} />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Material Name" name="materialName"
                rules={[{ required: true, message: "Material name is required" }, { min: 2 }, { max: 200 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. Steel Sheet 2mm" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Material Category" name="materialCategory" style={{ marginBottom: 14 }}>
                <Select placeholder="Select category" size="middle" showSearch allowClear>
                  {CATEGORY_OPTIONS.map((c) => <Option key={c} value={c}>{c}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Default Unit" name="defaultUnit" style={{ marginBottom: 14 }}>
                <Select placeholder="Select unit" size="middle" showSearch allowClear>
                  {UNIT_OPTIONS.map((u) => <Option key={u} value={u}>{u}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="HSN Code" name="hsnCode" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter HSN code" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Minimum Quantity" name="minimumQuantity" style={{ marginBottom: 14 }}>
                <InputNumber min={0} placeholder="e.g. 100" style={{ width: "100%" }} size="middle" />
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
              <Form.Item label="Material Description" name="materialDescription" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Enter description (optional)" />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Material Specification" name="materialSpecification" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Technical specs (optional)" />
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default MaterialModal;
