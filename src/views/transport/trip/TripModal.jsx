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
} from "antd";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

// ========== DROPDOWN OPTIONS (dummy) ==========
const DISPATCH_REF_OPTIONS = ["DSP-0001","DSP-0002","DSP-0003","DSP-0004"];
const VEHICLE_NUMBER_OPTIONS = ["UP16 AB 1234","HR26 CD 5678","DL01 EF 9012","MH12 GH 3456"];
const DRIVER_NAME_OPTIONS = ["Ramesh Yadav","Mohan Lal","Sanjay Kumar","Pappu Singh"];
const CUSTOMER_OPTIONS = ["Reliance Retail Ltd","Big Bazaar","Hindustan Unilever","ITC Ltd"];
const ROUTE_OPTIONS = ["Noida to Gurugram","Noida to Jaipur","Pune to Lucknow"];
const UPDATE_SOURCE_OPTIONS = ["Driver App","Transport Manager","Gate Entry","Manual Entry"];
const STATUS_OPTIONS = ["Assigned","In Transit","Delivered","Delayed","Returned","Cancelled"];

const TripModal = ({
  visible,
  onClose,
  mode = "add",
  tripData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && tripData) {
        form.setFieldsValue({
          tripId: tripData.tripId,
          dispatchRef: tripData.dispatchRef,
          vehicleNumber: tripData.vehicleNumber,
          driverName: tripData.driverName,
          customer: tripData.customer,
          route: tripData.route,
          departureTime: tripData.departureTime ? dayjs(tripData.departureTime) : undefined,
          expectedArrivalTime: tripData.expectedArrivalTime ? dayjs(tripData.expectedArrivalTime) : undefined,
          expectedDeliveryTime: tripData.expectedDeliveryTime ? dayjs(tripData.expectedDeliveryTime) : undefined,
          actualArrivalTime: tripData.actualArrivalTime ? dayjs(tripData.actualArrivalTime) : undefined,
          actualDeliveryTime: tripData.actualDeliveryTime ? dayjs(tripData.actualDeliveryTime) : undefined,
          lastStatusUpdate: tripData.lastStatusUpdate ? dayjs(tripData.lastStatusUpdate) : undefined,
          updateSource: tripData.updateSource,
          delayReason: tripData.delayReason,
          followUpNotes: tripData.followUpNotes,
          status: tripData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Assigned",
        });
      }
    }
  }, [visible, mode, tripData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        dispatchRef: values.dispatchRef,
        vehicleNumber: values.vehicleNumber,
        driverName: values.driverName,
        customer: values.customer,
        route: values.route,
        departureTime: values.departureTime ? values.departureTime.format(DATE_TIME_FORMAT) : "",
        expectedArrivalTime: values.expectedArrivalTime ? values.expectedArrivalTime.format(DATE_TIME_FORMAT) : "",
        expectedDeliveryTime: values.expectedDeliveryTime ? values.expectedDeliveryTime.format(DATE_TIME_FORMAT) : "",
        actualArrivalTime: values.actualArrivalTime ? values.actualArrivalTime.format(DATE_TIME_FORMAT) : "",
        actualDeliveryTime: values.actualDeliveryTime ? values.actualDeliveryTime.format(DATE_TIME_FORMAT) : "",
        lastStatusUpdate: values.lastStatusUpdate ? values.lastStatusUpdate.format(DATE_TIME_FORMAT) : "",
        updateSource: values.updateSource,
        delayReason: values.delayReason,
        followUpNotes: values.followUpNotes,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Trip added successfully!"
          : "Trip updated successfully!",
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
        return "Add Trip";
      case "edit":
        return "Edit Trip";
      case "view":
        return "View Trip";
      default:
        return "Trip";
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
              label="Trip ID"
              name="tripId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Dispatch ID"
              name="dispatchRef"
              rules={[
                { required: true, message: "Please select dispatch id" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select dispatch id" size="middle" showSearch allowClear>
                {DISPATCH_REF_OPTIONS.map((item) => (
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
              label="Customer"
              name="customer"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select customer" size="middle" showSearch allowClear>
                {CUSTOMER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Route"
              name="route"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select route" size="middle" showSearch allowClear>
                {ROUTE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Departure Time"
              name="departureTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select departure time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expected Arrival Time"
              name="expectedArrivalTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select expected arrival time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expected Delivery Time"
              name="expectedDeliveryTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select expected delivery time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Actual Arrival Time"
              name="actualArrivalTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select actual arrival time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Actual Delivery Time"
              name="actualDeliveryTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select actual delivery time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Last Status Update"
              name="lastStatusUpdate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select last status update"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Update Source"
              name="updateSource"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select update source" size="middle" showSearch allowClear>
                {UPDATE_SOURCE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Follow-up Notes"
              name="followUpNotes"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter follow-up notes" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Trip Status"
              name="status"
              rules={[
                { required: true, message: "Please select trip status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select trip status" size="middle" showSearch>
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

export default TripModal;
