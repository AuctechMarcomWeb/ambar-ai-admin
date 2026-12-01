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
const VEHICLE_TYPE_OPTIONS = ["Truck","Trailer","Tempo","Pickup","Container","Tanker"];
const CAPACITY_UNIT_OPTIONS = ["KG","TON","LTR"];
const OWNERSHIP_TYPE_OPTIONS = ["Company","Hired","Third Party"];
const OWNER_TRANSPORTER_OPTIONS = ["Shree Ram Transport","Gati Roadways","VRL Logistics"];
const ASSIGNED_DRIVER_OPTIONS = ["Ramesh Yadav","Mohan Lal","Sanjay Kumar","Pappu Singh"];
const DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const FACILITY_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office"];
const OPERATIONAL_STATUS_OPTIONS = ["Active","Under Maintenance","Inactive"];

const VehicleModal = ({
  visible,
  onClose,
  mode = "add",
  vehicleData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && vehicleData) {
        form.setFieldsValue({
          vehicleId: vehicleData.vehicleId,
          registrationNumber: vehicleData.registrationNumber,
          vehicleType: vehicleData.vehicleType,
          vehicleCapacity: vehicleData.vehicleCapacity,
          capacityUnit: vehicleData.capacityUnit,
          ownershipType: vehicleData.ownershipType,
          ownerTransporter: vehicleData.ownerTransporter,
          assignedDriver: vehicleData.assignedDriver,
          department: vehicleData.department,
          facility: vehicleData.facility,
          complianceDocuments: vehicleData.complianceDocuments,
          remarks: vehicleData.remarks,
          operationalStatus: vehicleData.operationalStatus,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          operationalStatus: "Active",
        });
      }
    }
  }, [visible, mode, vehicleData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        registrationNumber: values.registrationNumber,
        vehicleType: values.vehicleType,
        vehicleCapacity: values.vehicleCapacity,
        capacityUnit: values.capacityUnit,
        ownershipType: values.ownershipType,
        ownerTransporter: values.ownerTransporter,
        assignedDriver: values.assignedDriver,
        department: values.department,
        facility: values.facility,
        complianceDocuments: values.complianceDocuments,
        remarks: values.remarks,
        operationalStatus: values.operationalStatus,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Vehicle added successfully!"
          : "Vehicle updated successfully!",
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
        return "Add Vehicle";
      case "edit":
        return "Edit Vehicle";
      case "view":
        return "View Vehicle";
      default:
        return "Vehicle";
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
              label="Vehicle ID"
              name="vehicleId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Registration Number"
              name="registrationNumber"
              rules={[
                { required: true, message: "Please enter registration number" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter registration number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Vehicle Type"
              name="vehicleType"
              rules={[
                { required: true, message: "Please select vehicle type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select vehicle type" size="middle" showSearch allowClear>
                {VEHICLE_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Vehicle Capacity"
              name="vehicleCapacity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter vehicle capacity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Capacity Unit"
              name="capacityUnit"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select capacity unit" size="middle" showSearch allowClear>
                {CAPACITY_UNIT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Ownership Type"
              name="ownershipType"
              rules={[
                { required: true, message: "Please select ownership type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select ownership type" size="middle" showSearch allowClear>
                {OWNERSHIP_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Owner / Transporter"
              name="ownerTransporter"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select owner / transporter" size="middle" showSearch allowClear>
                {OWNER_TRANSPORTER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Assigned Driver"
              name="assignedDriver"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select assigned driver" size="middle" showSearch allowClear>
                {ASSIGNED_DRIVER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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
              label="Compliance Documents"
              name="complianceDocuments"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter document link" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Remarks"
              name="remarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Operational Status"
              name="operationalStatus"
              rules={[
                { required: true, message: "Please select operational status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select operational status" size="middle" showSearch>
                {OPERATIONAL_STATUS_OPTIONS.map((item) => (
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

export default VehicleModal;
