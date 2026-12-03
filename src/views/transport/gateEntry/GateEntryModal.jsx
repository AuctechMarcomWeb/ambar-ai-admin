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
import { getActivePurposes } from "../../masters/purposeOfVisit/purposeOfVisitData";

const { Option } = Select;
const { TextArea } = Input;
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

// ========== DROPDOWN OPTIONS (dummy) ==========
const MOVEMENT_TYPE_OPTIONS = ["Incoming","Outgoing"];
const VEHICLE_NUMBER_OPTIONS = ["UP16 AB 1234","HR26 CD 5678","DL01 EF 9012","MH12 GH 3456"];
const DRIVER_NAME_OPTIONS = ["Ramesh Yadav","Mohan Lal","Sanjay Kumar","Pappu Singh"];
const TRANSPORTER_OPTIONS = ["Shree Ram Transport","Gati Roadways","VRL Logistics"];
const PARTY_TYPE_OPTIONS = ["Vendor","Customer"];
const PARTY_NAME_OPTIONS = ["Reliance Retail Ltd","Big Bazaar","Hindustan Unilever","Tata Steel Ltd","JK Paper Ltd"];
const SECURITY_STAFF_OPTIONS = ["Suresh Yadav","Ramesh Gupta","Mahesh Kumar"];
const ENTRY_STATUS_OPTIONS = ["Inside Premises","Exited","Exception"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const GateEntryModal = ({
  visible,
  onClose,
  mode = "add",
  gateEntryData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Purpose of Visit Master se aata hai — Active + selected Movement Type ke hisaab se
  const movementType = Form.useWatch("movementType", form);
  const currentPurpose = Form.useWatch("purposeOfVisit", form);
  const PURPOSE_OF_VISIT_OPTIONS = getActivePurposes(movementType);
  if (currentPurpose && !PURPOSE_OF_VISIT_OPTIONS.includes(currentPurpose)) {
    PURPOSE_OF_VISIT_OPTIONS.unshift(currentPurpose); // purana / inactive value edit me dikhe
  }

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && gateEntryData) {
        form.setFieldsValue({
          movementType: gateEntryData.movementType,
          vehicleNumber: gateEntryData.vehicleNumber,
          driverName: gateEntryData.driverName,
          transporter: gateEntryData.transporter,
          partyType: gateEntryData.partyType,
          partyName: gateEntryData.partyName,
          purposeOfVisit: gateEntryData.purposeOfVisit,
          materialDetails: gateEntryData.materialDetails,
          arrivalTime: gateEntryData.arrivalTime ? dayjs(gateEntryData.arrivalTime) : undefined,
          gateInTime: gateEntryData.gateInTime ? dayjs(gateEntryData.gateInTime) : undefined,
          gateOutTime: gateEntryData.gateOutTime ? dayjs(gateEntryData.gateOutTime) : undefined,
          totalTimeInside: gateEntryData.totalTimeInside,
          securityStaff: gateEntryData.securityStaff,
          documents: toFileList(gateEntryData.documents),
          exceptionReason: gateEntryData.exceptionReason,
          entryStatus: gateEntryData.entryStatus,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          entryStatus: "Inside Premises",
        });
      }
    }
  }, [visible, mode, gateEntryData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        movementType: values.movementType,
        vehicleNumber: values.vehicleNumber,
        driverName: values.driverName,
        transporter: values.transporter,
        partyType: values.partyType,
        partyName: values.partyName,
        purposeOfVisit: values.purposeOfVisit,
        materialDetails: values.materialDetails,
        arrivalTime: values.arrivalTime ? values.arrivalTime.format(DATE_TIME_FORMAT) : "",
        gateInTime: values.gateInTime ? values.gateInTime.format(DATE_TIME_FORMAT) : "",
        gateOutTime: values.gateOutTime ? values.gateOutTime.format(DATE_TIME_FORMAT) : "",
        securityStaff: values.securityStaff,
        documents: (values.documents || []).map((file) => file.name).join(", "),
        exceptionReason: values.exceptionReason,
        entryStatus: values.entryStatus,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Gate Entry added successfully!"
          : "Gate Entry updated successfully!",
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
        return "Add Gate Entry";
      case "edit":
        return "Edit Gate Entry";
      case "view":
        return "View Gate Entry";
      default:
        return "Gate Entry";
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
              label="Movement Type"
              name="movementType"
              rules={[
                { required: true, message: "Please select movement type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select movement type" size="middle" showSearch allowClear>
                {MOVEMENT_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Vehicle Number"
              name="vehicleNumber"
              rules={[
                { required: true, message: "Please select vehicle number" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select vehicle number" size="middle" showSearch allowClear>
                {VEHICLE_NUMBER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Driver"
              name="driverName"
              rules={[
                { required: true, message: "Please select driver" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select driver" size="middle" showSearch allowClear>
                {DRIVER_NAME_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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
              label="Vendor / Customer"
              name="partyType"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select supplier / customer" size="middle" showSearch allowClear>
                {PARTY_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Party Name"
              name="partyName"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select party name" size="middle" showSearch allowClear>
                {PARTY_NAME_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Purpose of Visit"
              name="purposeOfVisit"
              rules={[
                { required: true, message: "Please select purpose of visit" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select purpose of visit" size="middle" showSearch allowClear>
                {PURPOSE_OF_VISIT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Material Details"
              name="materialDetails"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter material details" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Arrival Time"
              name="arrivalTime"
              rules={[
                { required: true, message: "Please select arrival time" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select arrival time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Gate-In Time"
              name="gateInTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select gate-in time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Gate-Out Time"
              name="gateOutTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select gate-out time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Total Time Inside"
              name="totalTimeInside"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Gate / Security Employee"
              name="securityStaff"
              rules={[
                { required: true, message: "Please select gate / security employee" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select gate / security employee" size="middle" showSearch allowClear>
                {SECURITY_STAFF_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Documents / Photographs"
              name="documents"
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

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Authorised Exception Reason"
              name="exceptionReason"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter authorised exception reason" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Entry Status"
              name="entryStatus"
              rules={[
                { required: true, message: "Please select entry status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select entry status" size="middle" showSearch>
                {ENTRY_STATUS_OPTIONS.map((item) => (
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

export default GateEntryModal;
