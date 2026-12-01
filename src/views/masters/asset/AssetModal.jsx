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
  DatePicker,
} from "antd";
import dayjs from "dayjs";

const { Option } = Select;
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const ASSET_CATEGORY_OPTIONS = ["Machinery","Building","Vehicle","IT Equipment","Furniture"];
const ASSET_TYPE_OPTIONS = ["Production","Utility","Support","Office"];
const DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const FACILITY_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office"];
const RESPONSIBLE_EMPLOYEE_OPTIONS = ["Rahul Sharma","Priya Verma","Amit Kumar","Neha Singh","Vikas Gupta","Suresh Yadav"];
const MAINTENANCE_FREQUENCY_OPTIONS = ["Weekly","Monthly","Quarterly","Half Yearly","Yearly"];
const STATUS_OPTIONS = ["Active","Under Maintenance","Inactive"];

const AssetModal = ({
  visible,
  onClose,
  mode = "add",
  assetData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && assetData) {
        form.setFieldsValue({
          assetId: assetData.assetId,
          assetName: assetData.assetName,
          assetCode: assetData.assetCode,
          assetCategory: assetData.assetCategory,
          assetType: assetData.assetType,
          serialNumber: assetData.serialNumber,
          manufacturer: assetData.manufacturer,
          modelNumber: assetData.modelNumber,
          purchaseDate: assetData.purchaseDate ? dayjs(assetData.purchaseDate) : undefined,
          purchaseValue: assetData.purchaseValue,
          warrantyExpiry: assetData.warrantyExpiry ? dayjs(assetData.warrantyExpiry) : undefined,
          department: assetData.department,
          facility: assetData.facility,
          location: assetData.location,
          responsibleEmployee: assetData.responsibleEmployee,
          maintenanceFrequency: assetData.maintenanceFrequency,
          lastMaintenanceDate: assetData.lastMaintenanceDate ? dayjs(assetData.lastMaintenanceDate) : undefined,
          nextMaintenanceDate: assetData.nextMaintenanceDate ? dayjs(assetData.nextMaintenanceDate) : undefined,
          status: assetData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, assetData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        assetName: values.assetName,
        assetCode: values.assetCode,
        assetCategory: values.assetCategory,
        assetType: values.assetType,
        serialNumber: values.serialNumber,
        manufacturer: values.manufacturer,
        modelNumber: values.modelNumber,
        purchaseDate: values.purchaseDate ? values.purchaseDate.format(DATE_FORMAT) : "",
        purchaseValue: values.purchaseValue,
        warrantyExpiry: values.warrantyExpiry ? values.warrantyExpiry.format(DATE_FORMAT) : "",
        department: values.department,
        facility: values.facility,
        location: values.location,
        responsibleEmployee: values.responsibleEmployee,
        maintenanceFrequency: values.maintenanceFrequency,
        lastMaintenanceDate: values.lastMaintenanceDate ? values.lastMaintenanceDate.format(DATE_FORMAT) : "",
        nextMaintenanceDate: values.nextMaintenanceDate ? values.nextMaintenanceDate.format(DATE_FORMAT) : "",
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Asset added successfully!"
          : "Asset updated successfully!",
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
        return "Add Asset";
      case "edit":
        return "Edit Asset";
      case "view":
        return "View Asset";
      default:
        return "Asset";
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
              label="Asset ID"
              name="assetId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Asset Name"
              name="assetName"
              rules={[
                { required: true, message: "Please enter asset name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter asset name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Asset Code"
              name="assetCode"
              rules={[
                { required: true, message: "Please enter asset code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter asset code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Asset Category"
              name="assetCategory"
              rules={[
                { required: true, message: "Please select asset category" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select asset category" size="middle" showSearch allowClear>
                {ASSET_CATEGORY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Asset Type"
              name="assetType"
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
              label="Serial Number"
              name="serialNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter serial number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Manufacturer"
              name="manufacturer"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter manufacturer" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Model Number"
              name="modelNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter model number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Purchase Date"
              name="purchaseDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select purchase date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Purchase Value"
              name="purchaseValue"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter purchase value"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Warranty Expiry"
              name="warrantyExpiry"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select warranty expiry"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Department"
              name="department"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select department" size="middle" showSearch allowClear>
                {DEPARTMENT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Facility"
              name="facility"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select facility" size="middle" showSearch allowClear>
                {FACILITY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Location"
              name="location"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter location" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Responsible Employee"
              name="responsibleEmployee"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select responsible employee" size="middle" showSearch allowClear>
                {RESPONSIBLE_EMPLOYEE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Maintenance Frequency"
              name="maintenanceFrequency"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select maintenance frequency" size="middle" showSearch allowClear>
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
              label="Last Maintenance Date"
              name="lastMaintenanceDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select last maintenance date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Next Maintenance Date"
              name="nextMaintenanceDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select next maintenance date"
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

export default AssetModal;
