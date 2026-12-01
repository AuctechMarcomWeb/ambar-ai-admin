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
  Radio,
} from "antd";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

// ========== DROPDOWN OPTIONS (dummy) ==========
const TRIP_REF_OPTIONS = ["TRIP-0001","TRIP-0002","TRIP-0003","TRIP-0004"];
const VEHICLE_NUMBER_OPTIONS = ["UP16 AB 1234","HR26 CD 5678","DL01 EF 9012","MH12 GH 3456"];
const DRIVER_NAME_OPTIONS = ["Ramesh Yadav","Mohan Lal","Sanjay Kumar","Pappu Singh"];
const VERIFIED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const AVAILABLE_FOR_NEXT_TRIP_OPTIONS = ["Yes","No"];
const STATUS_OPTIONS = ["Expected","Returned","Overdue","Verified"];

const VehicleReturnModal = ({
  visible,
  onClose,
  mode = "add",
  vehicleReturnData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && vehicleReturnData) {
        form.setFieldsValue({
          returnId: vehicleReturnData.returnId,
          tripRef: vehicleReturnData.tripRef,
          vehicleNumber: vehicleReturnData.vehicleNumber,
          driverName: vehicleReturnData.driverName,
          expectedReturnTime: vehicleReturnData.expectedReturnTime ? dayjs(vehicleReturnData.expectedReturnTime) : undefined,
          actualReturnTime: vehicleReturnData.actualReturnTime ? dayjs(vehicleReturnData.actualReturnTime) : undefined,
          returnDelay: vehicleReturnData.returnDelay,
          odometerReading: vehicleReturnData.odometerReading,
          returnRemarks: vehicleReturnData.returnRemarks,
          exceptions: vehicleReturnData.exceptions,
          verifiedBy: vehicleReturnData.verifiedBy,
          availableForNextTrip: vehicleReturnData.availableForNextTrip,
          status: vehicleReturnData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Expected",
        });
      }
    }
  }, [visible, mode, vehicleReturnData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        tripRef: values.tripRef,
        vehicleNumber: values.vehicleNumber,
        driverName: values.driverName,
        expectedReturnTime: values.expectedReturnTime ? values.expectedReturnTime.format(DATE_TIME_FORMAT) : "",
        actualReturnTime: values.actualReturnTime ? values.actualReturnTime.format(DATE_TIME_FORMAT) : "",
        odometerReading: values.odometerReading,
        returnRemarks: values.returnRemarks,
        exceptions: values.exceptions,
        verifiedBy: values.verifiedBy,
        availableForNextTrip: values.availableForNextTrip,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Vehicle Return added successfully!"
          : "Vehicle Return updated successfully!",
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
        return "Add Vehicle Return";
      case "edit":
        return "Edit Vehicle Return";
      case "view":
        return "View Vehicle Return";
      default:
        return "Vehicle Return";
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
              label="Return ID"
              name="returnId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Trip ID"
              name="tripRef"
              rules={[
                { required: true, message: "Please select trip id" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select trip id" size="middle" showSearch allowClear>
                {TRIP_REF_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Vehicle"
              name="vehicleNumber"
              rules={[
                { required: true, message: "Please select vehicle" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select vehicle" size="middle" showSearch allowClear>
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
              label="Expected Return Date & Time"
              name="expectedReturnTime"
              rules={[
                { required: true, message: "Please select expected return date & time" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select expected return date & time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Actual Return Date & Time"
              name="actualReturnTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select actual return date & time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Return Delay"
              name="returnDelay"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Odometer Reading (KM)"
              name="odometerReading"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter odometer reading (km)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Return Remarks"
              name="returnRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter return remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Exceptions"
              name="exceptions"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter exceptions" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Return Verified By"
              name="verifiedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select return verified by" size="middle" showSearch allowClear>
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
              label="Available for Next Trip"
              name="availableForNextTrip"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {AVAILABLE_FOR_NEXT_TRIP_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Return Status"
              name="status"
              rules={[
                { required: true, message: "Please select return status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select return status" size="middle" showSearch>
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

export default VehicleReturnModal;
