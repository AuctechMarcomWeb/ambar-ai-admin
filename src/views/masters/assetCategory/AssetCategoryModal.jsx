import React, { useEffect, useState } from "react";
import { Modal, Form, Input, InputNumber, Select, Row, Col, Spin } from "antd";

const { Option } = Select;
const { TextArea } = Input;

// maintenance months → label mapping (for display)
const MAINTENANCE_OPTIONS = [
  { label: "No Maintenance", value: 0 },
  { label: "Monthly (1 month)", value: 1 },
  { label: "Quarterly (3 months)", value: 3 },
  { label: "Half Yearly (6 months)", value: 6 },
  { label: "Yearly (12 months)", value: 12 },
];

const ASSET_TYPE_OPTIONS = ["IT", "VEHICLE", "OFFICE", "PLANT", "MACHINERY", "FURNITURE", "UTILITY", "PRODUCTION", "SUPPORT"];

const AssetCategoryModal = ({ visible, onClose, mode = "add", categoryData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && categoryData) {
      form.setFieldsValue({
        categoryName:  categoryData.categoryName,
        assetType:     categoryData.assetType,
        maintenance:   categoryData.maintenance ?? 0,  // months (int)
        depreciation:  categoryData.depreciation,       // float %
        description:   categoryData.description,
        status:        categoryData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE", maintenance: 0 });
    }
  }, [visible, mode, categoryData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        // Backend: categoryName, assetType, maintenance (int|null), depreciation (float|null), description, status
        const payload = {
          categoryName: values.categoryName.trim(),
          assetType:    values.assetType.trim(),
          maintenance:  values.maintenance || null,
          depreciation: values.depreciation ?? null,
          description:  values.description?.trim() || null,
          status:       values.status,
        };
        await onSave(payload, mode, null);

      } else {
        const existing = categoryData;
        const updatePayload = {};

        if (values.categoryName.trim() !== existing.categoryName)
          updatePayload.categoryName = values.categoryName.trim();
        if (values.assetType.trim() !== existing.assetType)
          updatePayload.assetType = values.assetType.trim();
        // null-safe comparison for numeric fields
        if ((values.maintenance || null) !== (existing.maintenance ?? null))
          updatePayload.maintenance = values.maintenance || null;
        if ((values.depreciation ?? null) !== (existing.depreciation ?? null))
          updatePayload.depreciation = values.depreciation ?? null;
        if ((values.description?.trim() || null) !== (existing.description || null))
          updatePayload.description = values.description?.trim() || null;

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
  const title = mode === "add" ? "Add Asset Category" : mode === "edit" ? "Edit Asset Category" : "View Asset Category";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={650}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "70vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* Category Name */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Category Name"
                name="categoryName"
                rules={[
                  { required: true, message: "Category name is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 100, message: "Maximum 100 characters" },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input placeholder="e.g. IT Equipment" size="middle" />
              </Form.Item>
            </Col>

            {/* Asset Type */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Asset Type"
                name="assetType"
                rules={[{ required: true, message: "Asset type is required" }]}
                style={{ marginBottom: 14 }}
              >
                <Select placeholder="Select asset type" size="middle" showSearch allowClear>
                  {ASSET_TYPE_OPTIONS.map((t) => (
                    <Option key={t} value={t}>{t}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Maintenance cycle (months) */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Maintenance Cycle"
                name="maintenance"
                style={{ marginBottom: 14 }}
              >
                <Select placeholder="Select maintenance cycle" size="middle" allowClear>
                  {MAINTENANCE_OPTIONS.map((m) => (
                    <Option key={m.value} value={m.value}>{m.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Depreciation % */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Depreciation Rate (%)"
                name="depreciation"
                rules={[
                  { type: "number", min: 0, max: 100, message: "Must be between 0 and 100" },
                ]}
                style={{ marginBottom: 14 }}
              >
                <InputNumber
                  min={0} max={100} step={0.5}
                  placeholder="e.g. 15"
                  style={{ width: "100%" }}
                  size="middle"
                  addonAfter="%"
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

            {/* Description */}
            <Col xs={24}>
              <Form.Item
                label="Description"
                name="description"
                rules={[{ max: 500, message: "Maximum 500 characters" }]}
                style={{ marginBottom: 14 }}
              >
                <TextArea rows={2} placeholder="Enter description (optional)" />
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default AssetCategoryModal;
