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
const ORIGIN_LOCATION_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office","Jaipur Depot","Lucknow Depot"];
const DESTINATION_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office","Jaipur Depot","Lucknow Depot"];
const INTERMEDIATE_STOPS_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office","Jaipur Depot","Lucknow Depot"];
const STATUS_OPTIONS = ["Active","Inactive"];

const RouteModal = ({
  visible,
  onClose,
  mode = "add",
  routeData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && routeData) {
        form.setFieldsValue({
          routeId: routeData.routeId,
          routeName: routeData.routeName,
          routeCode: routeData.routeCode,
          originLocation: routeData.originLocation,
          destination: routeData.destination,
          intermediateStops: routeData.intermediateStops,
          distanceKm: routeData.distanceKm,
          estimatedTravelTime: routeData.estimatedTravelTime,
          routeDescription: routeData.routeDescription,
          status: routeData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, routeData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        routeName: values.routeName,
        routeCode: values.routeCode,
        originLocation: values.originLocation,
        destination: values.destination,
        intermediateStops: values.intermediateStops || [],
        distanceKm: values.distanceKm,
        estimatedTravelTime: values.estimatedTravelTime,
        routeDescription: values.routeDescription,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Route added successfully!"
          : "Route updated successfully!",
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
        return "Add Route";
      case "edit":
        return "Edit Route";
      case "view":
        return "View Route";
      default:
        return "Route";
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
              label="Route ID"
              name="routeId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Route Name"
              name="routeName"
              rules={[
                { required: true, message: "Please enter route name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter route name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Route Code"
              name="routeCode"
              rules={[
                { required: true, message: "Please enter route code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter route code" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Origin Location"
              name="originLocation"
              rules={[
                { required: true, message: "Please select origin location" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select origin location" size="middle" showSearch allowClear>
                {ORIGIN_LOCATION_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Destination"
              name="destination"
              rules={[
                { required: true, message: "Please select destination" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select destination" size="middle" showSearch allowClear>
                {DESTINATION_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Intermediate Stops"
              name="intermediateStops"
              style={{ marginBottom: 14 }}
            >
              <Select
                mode="multiple"
                placeholder="Select intermediate stops"
                size="middle"
                allowClear
              >
                {INTERMEDIATE_STOPS_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Distance (KM)"
              name="distanceKm"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter distance (km)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Estimated Travel Time (Hours)"
              name="estimatedTravelTime"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter estimated travel time (hours)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Route Description"
              name="routeDescription"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter route description" />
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

export default RouteModal;
