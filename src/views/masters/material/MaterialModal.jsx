import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  message,
  InputNumber,
} from "antd";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS (dummy) ==========
const MATERIAL_CATEGORY_OPTIONS = ["Raw Material","Finished Goods","Packing Material","Spare Parts","Consumables"];
const DEFAULT_UNIT_OPTIONS = ["KG","TON","PCS","LTR","BOX","MTR"];
const STATUS_OPTIONS = ["Active","Inactive"];

const MaterialModal = ({
  visible,
  onClose,
  mode = "add",
  materialData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && materialData) {
        form.setFieldsValue({
          materialId: materialData.materialId,
          materialCode: materialData.materialCode,
          materialName: materialData.materialName,
          materialCategory: materialData.materialCategory,
          materialDescription: materialData.materialDescription,
          materialSpecification: materialData.materialSpecification,
          defaultUnit: materialData.defaultUnit,
          hsnCode: materialData.hsnCode,
          minimumQuantity: materialData.minimumQuantity,
          status: materialData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, materialData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        materialCode: values.materialCode,
        materialName: values.materialName,
        materialCategory: values.materialCategory,
        materialDescription: values.materialDescription,
        materialSpecification: values.materialSpecification,
        defaultUnit: values.defaultUnit,
        hsnCode: values.hsnCode,
        minimumQuantity: values.minimumQuantity,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Material added successfully!"
          : "Material updated successfully!",
      );
      form.resetFields();
      onClose();
    } catch (error) {
      console.error("Validation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const isViewMode = mode === "view";

  const getTitle = () => {
    switch (mode) {
      case "add":
        return "Add Material";
      case "edit":
        return "Edit Material";
      case "view":
        return "View Material";
      default:
        return "Material";
    }
  };

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onCancel={handleCancel}
      onOk={handleSubmit}
      width={800}
      centered
      destroyOnHidden
      confirmLoading={loading}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isViewMode ? "Close" : "Cancel"}
      okButtonProps={{
        style: { display: isViewMode ? "none" : "inline-block" },
      }}
      className="hide-scrollbar"
      styles={{
        body: {
          maxHeight: "70vh",
          overflowY: "auto",
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE & Edge
        },
      }}
    >
      <Form
        form={form}
        layout="vertical"
        disabled={isViewMode}
        style={{ marginTop: 10 }}
      >
        <Row gutter={[16, 0]}>
          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Material ID"
              name="materialId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Material Code"
              name="materialCode"
              rules={[
                { required: true, message: "Please enter material code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter material code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Material Name"
              name="materialName"
              rules={[
                { required: true, message: "Please enter material name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter material name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Material Category"
              name="materialCategory"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select material category" size="middle" showSearch allowClear>
                {MATERIAL_CATEGORY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Material Description"
              name="materialDescription"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter material description" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Material Specification"
              name="materialSpecification"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter material specification" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Default Unit"
              name="defaultUnit"
              rules={[
                { required: true, message: "Please select default unit" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select default unit" size="middle" showSearch allowClear>
                {DEFAULT_UNIT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="HSN Code"
              name="hsnCode"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter hsn code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Minimum Quantity"
              name="minimumQuantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter minimum quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Status"
              name="status"
              rules={[
                { required: true, message: "Please select status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select status" size="middle" showSearch>
                {STATUS_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default MaterialModal;
