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
  Upload,
  Button,
  Radio,
  Divider,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const VEHICLE_TYPE_OPTIONS = [
  "Truck",
  "Trailer",
  "Tempo",
  "Pickup",
  "Container",
  "Tanker",
];
const MAKE_OPTIONS = [
  "Tata Motors",
  "Ashok Leyland",
  "Eicher",
  "Mahindra",
  "BharatBenz",
  "Force Motors",
];
const FUEL_TYPE_OPTIONS = ["Diesel", "CNG", "Petrol", "Electric"];
const BODY_TYPE_OPTIONS = [
  "Open Body",
  "Closed Body",
  "Container",
  "Flatbed",
  "Tanker",
];
const CAPACITY_UNIT_OPTIONS = ["KG", "TON", "LTR"];
const OWNERSHIP_TYPE_OPTIONS = ["Company", "Hired", "Third Party"];
const OWNER_TRANSPORTER_OPTIONS = [
  "Shree Ram Transport",
  "Gati Roadways",
  "VRL Logistics",
];
const ASSIGNED_DRIVER_OPTIONS = [
  "Ramesh Yadav",
  "Mohan Lal",
  "Sanjay Kumar",
  "Pappu Singh",
];
const DEPARTMENT_OPTIONS = [
  "Transport",
  "HR",
  "Finance",
  "Production",
  "Security",
  "Dispatch",
  "Purchase",
  "Maintenance",
];
const FACILITY_OPTIONS = [
  "Noida Factory - Unit 1",
  "Gurugram Warehouse",
  "Pune Factory - Unit 2",
  "Delhi Head Office",
];
const CURRENT_AVAILABILITY_OPTIONS = [
  "Available",
  "On Trip",
  "Loading",
  "Unloading",
  "Under Maintenance",
  "Not Available",
];
const GPS_ENABLED_OPTIONS = ["Yes", "No"];
const PERMIT_TYPE_OPTIONS = ["National Permit", "State Permit", "Local Permit"];
const OPERATIONAL_STATUS_OPTIONS = ["Active", "Under Maintenance", "Inactive"];

// Date fields (string "YYYY-MM-DD" <-> dayjs)
const DATE_FIELDS = [
  "lastServiceDate",
  "nextServiceDue",
  "rcExpiry",
  "insuranceExpiry",
  "fitnessExpiry",
  "permitExpiry",
  "pucExpiry",
];

// File fields ("a.pdf, b.pdf" <-> antd fileList)
const FILE_FIELDS = ["vehiclePhoto", "documentFiles"];

const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

// ========== SMALL FIELD HELPERS ==========
const SectionTitle = ({ title }) => (
  <Col span={24}>
    <Divider orientation="left" style={{ margin: "4px 0 12px", fontSize: 13 }}>
      {title}
    </Divider>
  </Col>
);

const SelectField = ({ label, name, options, required, md = 12 }) => (
  <Col xs={24} sm={24} md={md}>
    <Form.Item
      label={label}
      name={name}
      rules={
        required
          ? [
              {
                required: true,
                message: `Please select ${label.toLowerCase()}`,
              },
            ]
          : []
      }
      style={{ marginBottom: 14 }}
    >
      <Select
        placeholder={`Select ${label.toLowerCase()}`}
        size="middle"
        showSearch
        allowClear={!required}
      >
        {options.map((item) => (
          <Option key={item} value={item}>
            {item}
          </Option>
        ))}
      </Select>
    </Form.Item>
  </Col>
);

const TextField = ({ label, name, required, placeholder, md = 12 }) => (
  <Col xs={24} sm={24} md={md}>
    <Form.Item
      label={label}
      name={name}
      rules={
        required
          ? [{ required: true, message: `Please enter ${label.toLowerCase()}` }]
          : []
      }
      style={{ marginBottom: 14 }}
    >
      <Input
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        size="middle"
      />
    </Form.Item>
  </Col>
);

const NumberField = ({ label, name, required, md = 12 }) => (
  <Col xs={24} sm={24} md={md}>
    <Form.Item
      label={label}
      name={name}
      rules={
        required
          ? [{ required: true, message: `Please enter ${label.toLowerCase()}` }]
          : []
      }
      style={{ marginBottom: 14 }}
    >
      <InputNumber
        min={0}
        placeholder={`Enter ${label.toLowerCase()}`}
        style={{ width: "100%" }}
        size="middle"
      />
    </Form.Item>
  </Col>
);

const DateField = ({ label, name, required, md = 12 }) => (
  <Col xs={24} sm={24} md={md}>
    <Form.Item
      label={label}
      name={name}
      rules={
        required
          ? [
              {
                required: true,
                message: `Please select ${label.toLowerCase()}`,
              },
            ]
          : []
      }
      style={{ marginBottom: 14 }}
    >
      <DatePicker
        format={DATE_FORMAT}
        placeholder={`Select ${label.toLowerCase()}`}
        style={{ width: "100%" }}
        size="middle"
      />
    </Form.Item>
  </Col>
);

const FileField = ({ label, name, multiple, md = 12 }) => (
  <Col xs={24} sm={24} md={md}>
    <Form.Item
      label={label}
      name={name}
      valuePropName="fileList"
      getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
      style={{ marginBottom: 14 }}
    >
      <Upload
        beforeUpload={() => false}
        maxCount={multiple ? 10 : 1}
        multiple={multiple}
      >
        <Button icon={<UploadOutlined />}>Choose File</Button>
      </Upload>
    </Form.Item>
  </Col>
);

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
        const values = { ...vehicleData };
        DATE_FIELDS.forEach((key) => {
          values[key] = vehicleData[key] ? dayjs(vehicleData[key]) : undefined;
        });
        FILE_FIELDS.forEach((key) => {
          values[key] = toFileList(vehicleData[key]);
        });
        form.setFieldsValue(values);
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          operationalStatus: "Active",
          currentAvailability: "Available",
          gpsEnabled: "No",
        });
      }
    }
  }, [visible, mode, vehicleData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = { ...values };
      delete payload.vehicleId; // auto generated
      DATE_FIELDS.forEach((key) => {
        payload[key] = values[key] ? values[key].format(DATE_FORMAT) : "";
      });
      FILE_FIELDS.forEach((key) => {
        payload[key] = (values[key] || []).map((file) => file.name).join(", ");
      });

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
          {/* ========== VEHICLE DETAILS ========== */}
          <SectionTitle title="Vehicle Details" />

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
                { max: 20, message: "Cannot exceed 20 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="e.g. UP16 AB 1234" size="middle" />
            </Form.Item>
          </Col>

          <SelectField
            label="Vehicle Type"
            name="vehicleType"
            options={VEHICLE_TYPE_OPTIONS}
            required
          />
          <SelectField
            label="Make / Brand"
            name="make"
            options={MAKE_OPTIONS}
          />
          <TextField label="Model" name="model" placeholder="e.g. Signa 3518" />
          <NumberField label="Manufacturing Year" name="manufacturingYear" />
          <SelectField
            label="Fuel Type"
            name="fuelType"
            options={FUEL_TYPE_OPTIONS}
          />
          <SelectField
            label="Body Type"
            name="bodyType"
            options={BODY_TYPE_OPTIONS}
          />
          <NumberField label="Vehicle Capacity" name="vehicleCapacity" />
          <SelectField
            label="Capacity Unit"
            name="capacityUnit"
            options={CAPACITY_UNIT_OPTIONS}
          />
          <TextField label="Chassis Number" name="chassisNumber" />
          <TextField label="Engine Number" name="engineNumber" />
          <FileField label="Vehicle Photo" name="vehiclePhoto" />

          {/* ========== OWNERSHIP & ASSIGNMENT ========== */}
          <SectionTitle title="Ownership & Assignment" />

          <SelectField
            label="Ownership Type"
            name="ownershipType"
            options={OWNERSHIP_TYPE_OPTIONS}
            required
          />
          <SelectField
            label="Owner / Transporter"
            name="ownerTransporter"
            options={OWNER_TRANSPORTER_OPTIONS}
          />
          <SelectField
            label="Assigned Driver"
            name="assignedDriver"
            options={ASSIGNED_DRIVER_OPTIONS}
          />
          <SelectField
            label="Department"
            name="department"
            options={DEPARTMENT_OPTIONS}
          />
          <SelectField
            label="Facility"
            name="facility"
            options={FACILITY_OPTIONS}
          />

          {/* ========== AVAILABILITY & UTILISATION ========== */}
          <SectionTitle title="Availability & Utilisation" />

          <SelectField
            label="Current Availability"
            name="currentAvailability"
            options={CURRENT_AVAILABILITY_OPTIONS}
            required
          />
          <NumberField label="Odometer Reading (KM)" name="odometerReading" />
          <TextField
            label="Last Trip ID"
            name="lastTripRef"
            placeholder="e.g. TRIP-0001"
          />
          <NumberField label="Trips This Month" name="tripsThisMonth" />
          <DateField label="Last Service Date" name="lastServiceDate" />
          <DateField label="Next Service Due" name="nextServiceDue" />

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="GPS Enabled"
              name="gpsEnabled"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {GPS_ENABLED_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <TextField
            label="GPS Device ID"
            name="gpsDeviceId"
            placeholder="Only if GPS is installed"
          />

          {/* ========== COMPLIANCE DOCUMENTS ========== */}
          <SectionTitle title="Compliance Documents" />

          <TextField label="RC Number" name="rcNumber" />
          <DateField label="RC Expiry" name="rcExpiry" />
          <TextField label="Insurance Policy Number" name="insurancePolicyNo" />
          <TextField label="Insurance Company" name="insuranceCompany" />
          <DateField label="Insurance Expiry" name="insuranceExpiry" />
          <DateField label="Fitness Certificate Expiry" name="fitnessExpiry" />
          <SelectField
            label="Permit Type"
            name="permitType"
            options={PERMIT_TYPE_OPTIONS}
          />
          <TextField label="Permit Number" name="permitNumber" />
          <DateField label="Permit Expiry" name="permitExpiry" />
          <DateField label="PUC Expiry" name="pucExpiry" />
          <TextField
            label="Compliance Documents Link"
            name="complianceDocuments"
            placeholder="Enter document link"
          />
          <FileField
            label="Upload Documents (RC, Insurance, Fitness, Permit, PUC)"
            name="documentFiles"
            multiple
          />

          {/* ========== STATUS & REMARKS ========== */}
          <SectionTitle title="Status & Remarks" />

          <SelectField
            label="Operational Status"
            name="operationalStatus"
            options={OPERATIONAL_STATUS_OPTIONS}
            required
          />

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Remarks"
              name="remarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter remarks" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default VehicleModal;
