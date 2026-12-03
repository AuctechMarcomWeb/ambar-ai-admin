import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Row,
  Col,
  message,
} from "antd";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS (dummy) ==========
const ASSET_TYPE_OPTIONS = ["Production","Utility","Support","Office"];
const YES_NO_OPTIONS = ["Yes","No"];
const MAINTENANCE_FREQUENCY_OPTIONS = ["Weekly","Monthly","Quarterly","Half Yearly","Yearly"];
const STATUS_OPTIONS = ["Active","Inactive"];

const AssetCategoryModal = ({
  visible,
  onClose,
  mode = "add",
  categoryData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const maintenanceRequired = Form.useWatch("maintenanceRequired", form);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && categoryData) {
        form.setFieldsValue({
          categoryName: categoryData.categoryName,
          assetType: categoryData.assetType,
          maintenanceRequired: categoryData.maintenanceRequired,
          defaultMaintenanceFrequency: categoryData.defaultMaintenanceFrequency,
          depreciationRate: categoryData.depreciationRate,
          usefulLifeYears: categoryData.usefulLifeYears,
          description: categoryData.description,
          status: categoryData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          maintenanceRequired: "Yes",
          status: "Active",
        });
      }
    }
  }, [visible, mode, categoryData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        categoryName: values.categoryName,
        assetType: values.assetType,
        maintenanceRequired: values.maintenanceRequired,
        defaultMaintenanceFrequency:
          values.maintenanceRequired === "Yes" ? values.defaultMaintenanceFrequency : "",
        depreciationRate: values.depreciationRate,
        usefulLifeYears: values.usefulLifeYears,
        description: values.description,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Asset category added successfully!"
          : "Asset category updated successfully!",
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
        return "Add Asset Category";
      case "edit":
        return "Edit Asset Category";
      case "view":
        return "View Asset Category";
      default:
        return "Asset Category";
    }
  };

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onCancel={handleCancel}
      onOk={handleSubmit}
      width={650}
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
              label="Category Name"
              name="categoryName"
              rules={[
                { required: true, message: "Please enter category name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter category name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Asset Type"
              name="assetType"
              rules={[
                { required: true, message: "Please select asset type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select asset type" size="middle" showSearch allowClear>
                {ASSET_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Maintenance Required"
              name="maintenanceRequired"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select" size="middle">
                {YES_NO_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Default Maintenance Frequency"
              name="defaultMaintenanceFrequency"
              rules={[
                {
                  required: maintenanceRequired === "Yes",
                  message: "Please select maintenance frequency",
                },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select
                placeholder="Select frequency"
                size="middle"
                showSearch
                allowClear
                disabled={isViewMode || maintenanceRequired !== "Yes"}
              >
                {MAINTENANCE_FREQUENCY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Depreciation Rate (%)"
              name="depreciationRate"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                max={100}
                placeholder="e.g., 15"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Useful Life (Years)"
              name="usefulLifeYears"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                max={100}
                placeholder="e.g., 10"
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

          <Col xs={24}>
            <Form.Item
              label="Description"
              name="description"
              rules={[{ max: 250, message: "Cannot exceed 250 characters" }]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter description" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default AssetCategoryModal;
