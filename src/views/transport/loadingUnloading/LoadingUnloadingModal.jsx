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
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

// ========== DROPDOWN OPTIONS (dummy) ==========
const ACTIVITY_TYPE_OPTIONS = ["Loading","Unloading"];
const VEHICLE_NUMBER_OPTIONS = ["UP16 AB 1234","HR26 CD 5678","DL01 EF 9012","MH12 GH 3456"];
const BAY_LOCATION_OPTIONS = ["Bay 1","Bay 2","Bay 3","Dock A","Dock B"];
const RESPONSIBLE_EMPLOYEE_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const UNIT_OPTIONS = ["KG","TON","PCS","LTR","BOX","MTR"];
const DELAY_DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const VERIFIED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Scheduled","In Progress","Completed","Delayed","Verified"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const LoadingUnloadingModal = ({
  visible,
  onClose,
  mode = "add",
  loadingRecordData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && loadingRecordData) {
        form.setFieldsValue({
          recordId: loadingRecordData.recordId,
          activityType: loadingRecordData.activityType,
          vehicleNumber: loadingRecordData.vehicleNumber,
          gateEntryRef: loadingRecordData.gateEntryRef,
          bayLocation: loadingRecordData.bayLocation,
          responsibleEmployee: loadingRecordData.responsibleEmployee,
          team: loadingRecordData.team,
          scheduledStartTime: loadingRecordData.scheduledStartTime ? dayjs(loadingRecordData.scheduledStartTime) : undefined,
          actualStartTime: loadingRecordData.actualStartTime ? dayjs(loadingRecordData.actualStartTime) : undefined,
          actualCompletionTime: loadingRecordData.actualCompletionTime ? dayjs(loadingRecordData.actualCompletionTime) : undefined,
          standardTime: loadingRecordData.standardTime,
          waitingTime: loadingRecordData.waitingTime,
          processingTime: loadingRecordData.processingTime,
          materialDescription: loadingRecordData.materialDescription,
          quantity: loadingRecordData.quantity,
          unit: loadingRecordData.unit,
          weightKg: loadingRecordData.weightKg,
          photos: toFileList(loadingRecordData.photos),
          delayReason: loadingRecordData.delayReason,
          delayDepartment: loadingRecordData.delayDepartment,
          verifiedBy: loadingRecordData.verifiedBy,
          status: loadingRecordData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Scheduled",
        });
      }
    }
  }, [visible, mode, loadingRecordData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        activityType: values.activityType,
        vehicleNumber: values.vehicleNumber,
        gateEntryRef: values.gateEntryRef,
        bayLocation: values.bayLocation,
        responsibleEmployee: values.responsibleEmployee,
        team: values.team,
        scheduledStartTime: values.scheduledStartTime ? values.scheduledStartTime.format(DATE_TIME_FORMAT) : "",
        actualStartTime: values.actualStartTime ? values.actualStartTime.format(DATE_TIME_FORMAT) : "",
        actualCompletionTime: values.actualCompletionTime ? values.actualCompletionTime.format(DATE_TIME_FORMAT) : "",
        standardTime: values.standardTime,
        materialDescription: values.materialDescription,
        quantity: values.quantity,
        unit: values.unit,
        weightKg: values.weightKg,
        photos: (values.photos || []).map((file) => file.name).join(", "),
        delayReason: values.delayReason,
        delayDepartment: values.delayDepartment,
        verifiedBy: values.verifiedBy,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Loading Record added successfully!"
          : "Loading Record updated successfully!",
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
        return "Add Loading Record";
      case "edit":
        return "Edit Loading Record";
      case "view":
        return "View Loading Record";
      default:
        return "Loading Record";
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
              label="Record ID"
              name="recordId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Activity Type"
              name="activityType"
              rules={[
                { required: true, message: "Please select activity type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select activity type" size="middle" showSearch allowClear>
                {ACTIVITY_TYPE_OPTIONS.map((item) => (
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
              label="Gate Entry ID"
              name="gateEntryRef"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter gate entry id" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Loading / Unloading Location"
              name="bayLocation"
              rules={[
                { required: true, message: "Please select loading / unloading location" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select loading / unloading location" size="middle" showSearch allowClear>
                {BAY_LOCATION_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Responsible Employee"
              name="responsibleEmployee"
              rules={[
                { required: true, message: "Please select responsible employee" },
              ]}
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
              label="Team"
              name="team"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter team" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Scheduled Start Time"
              name="scheduledStartTime"
              rules={[
                { required: true, message: "Please select scheduled start time" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select scheduled start time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Actual Start Time"
              name="actualStartTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select actual start time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Actual Completion Time"
              name="actualCompletionTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select actual completion time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Standard Processing Time (Minutes)"
              name="standardTime"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter standard processing time (minutes)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Waiting Time"
              name="waitingTime"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Processing Time"
              name="processingTime"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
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
              label="Quantity"
              name="quantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Unit"
              name="unit"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select unit" size="middle" showSearch allowClear>
                {UNIT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Weight (KG)"
              name="weightKg"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter weight (kg)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Photographs / Documents"
              name="photos"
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
              label="Delay Reason"
              name="delayReason"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter delay reason" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Delay Responsible Department"
              name="delayDepartment"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select delay responsible department" size="middle" showSearch allowClear>
                {DELAY_DEPARTMENT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Completion Verified By"
              name="verifiedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select completion verified by" size="middle" showSearch allowClear>
                {VERIFIED_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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

export default LoadingUnloadingModal;
