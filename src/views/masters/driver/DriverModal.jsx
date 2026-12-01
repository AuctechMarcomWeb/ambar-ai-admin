import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  message,
  DatePicker,
  Upload,
  Button,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { Option } = Select;
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const TRANSPORTER_OPTIONS = ["Shree Ram Transport","Gati Roadways","VRL Logistics"];
const ASSIGNED_VEHICLE_OPTIONS = ["UP16 AB 1234","HR26 CD 5678","DL01 EF 9012","MH12 GH 3456"];
const STATUS_OPTIONS = ["Active","Inactive"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const DriverModal = ({
  visible,
  onClose,
  mode = "add",
  driverData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && driverData) {
        form.setFieldsValue({
          driverId: driverData.driverId,
          driverName: driverData.driverName,
          mobileNumber: driverData.mobileNumber,
          identificationDetails: driverData.identificationDetails,
          drivingLicenceNumber: driverData.drivingLicenceNumber,
          licenceExpiryDate: driverData.licenceExpiryDate ? dayjs(driverData.licenceExpiryDate) : undefined,
          transporter: driverData.transporter,
          assignedVehicle: driverData.assignedVehicle,
          driverDocuments: toFileList(driverData.driverDocuments),
          status: driverData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, driverData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        driverName: values.driverName,
        mobileNumber: values.mobileNumber,
        identificationDetails: values.identificationDetails,
        drivingLicenceNumber: values.drivingLicenceNumber,
        licenceExpiryDate: values.licenceExpiryDate ? values.licenceExpiryDate.format(DATE_FORMAT) : "",
        transporter: values.transporter,
        assignedVehicle: values.assignedVehicle,
        driverDocuments: (values.driverDocuments || []).map((file) => file.name).join(", "),
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Driver added successfully!"
          : "Driver updated successfully!",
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
        return "Add Driver";
      case "edit":
        return "Edit Driver";
      case "view":
        return "View Driver";
      default:
        return "Driver";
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
              label="Driver ID"
              name="driverId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Driver Name"
              name="driverName"
              rules={[
                { required: true, message: "Please enter driver name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter driver name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Mobile Number"
              name="mobileNumber"
              rules={[
                { required: true, message: "Please enter mobile number" },
                { pattern: /^[0-9]{10}$/, message: "Please enter valid 10 digit number" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter mobile number" size="middle" maxLength={10} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Identification Details"
              name="identificationDetails"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Aadhaar / Voter ID number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Driving Licence Number"
              name="drivingLicenceNumber"
              rules={[
                { required: true, message: "Please enter driving licence number" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter driving licence number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Licence Expiry Date"
              name="licenceExpiryDate"
              rules={[
                { required: true, message: "Please select licence expiry date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select licence expiry date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Transporter"
              name="transporter"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select transporter" size="middle" showSearch allowClear>
                {TRANSPORTER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Assigned Vehicle"
              name="assignedVehicle"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select assigned vehicle" size="middle" showSearch allowClear>
                {ASSIGNED_VEHICLE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Driver Documents"
              name="driverDocuments"
              valuePropName="fileList"
              getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
              style={{ marginBottom: 14 }}
            >
              <Upload
                beforeUpload={() => false}
                maxCount={10}
                multiple
              >
                <Button icon={<UploadOutlined />}>Choose File</Button>
              </Upload>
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

export default DriverModal;
