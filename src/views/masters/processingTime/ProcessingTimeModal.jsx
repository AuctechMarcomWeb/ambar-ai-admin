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
const MODULE_OPTIONS = ["Transport","Purchase","Maintenance","Dispatch","HR","Compliance","Expense"];
const ACTIVITY_TYPE_OPTIONS = ["Vehicle Waiting","Loading","Unloading","Dispatch Processing","Gate Entry","Weighment"];
const FACILITY_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office"];
const VEHICLE_TYPE_OPTIONS = ["Truck","Trailer","Tempo","Pickup","Container","Tanker"];
const DURATION_UNIT_OPTIONS = ["Minutes","Hours"];
const APPLICABLE_WORKING_HOURS_OPTIONS = ["24x7","Office Hours (9AM - 6PM)","Shift Hours"];
const STATUS_OPTIONS = ["Active","Inactive"];

const ProcessingTimeModal = ({
  visible,
  onClose,
  mode = "add",
  processingRuleData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && processingRuleData) {
        form.setFieldsValue({
          ruleId: processingRuleData.ruleId,
          ruleName: processingRuleData.ruleName,
          module: processingRuleData.module,
          activityType: processingRuleData.activityType,
          facility: processingRuleData.facility,
          vehicleType: processingRuleData.vehicleType,
          standardDuration: processingRuleData.standardDuration,
          durationUnit: processingRuleData.durationUnit,
          warningThreshold: processingRuleData.warningThreshold,
          criticalThreshold: processingRuleData.criticalThreshold,
          applicableWorkingHours: processingRuleData.applicableWorkingHours,
          effectiveFrom: processingRuleData.effectiveFrom ? dayjs(processingRuleData.effectiveFrom) : undefined,
          effectiveTo: processingRuleData.effectiveTo ? dayjs(processingRuleData.effectiveTo) : undefined,
          status: processingRuleData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, processingRuleData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        ruleName: values.ruleName,
        module: values.module,
        activityType: values.activityType,
        facility: values.facility,
        vehicleType: values.vehicleType,
        standardDuration: values.standardDuration,
        durationUnit: values.durationUnit,
        warningThreshold: values.warningThreshold,
        criticalThreshold: values.criticalThreshold,
        applicableWorkingHours: values.applicableWorkingHours,
        effectiveFrom: values.effectiveFrom ? values.effectiveFrom.format(DATE_FORMAT) : "",
        effectiveTo: values.effectiveTo ? values.effectiveTo.format(DATE_FORMAT) : "",
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Processing Rule added successfully!"
          : "Processing Rule updated successfully!",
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
        return "Add Processing Rule";
      case "edit":
        return "Edit Processing Rule";
      case "view":
        return "View Processing Rule";
      default:
        return "Processing Rule";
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
              label="Rule ID"
              name="ruleId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Rule Name"
              name="ruleName"
              rules={[
                { required: true, message: "Please enter rule name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter rule name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Module"
              name="module"
              rules={[
                { required: true, message: "Please select module" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select module" size="middle" showSearch allowClear>
                {MODULE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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
              label="Vehicle Type"
              name="vehicleType"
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
              label="Standard Duration"
              name="standardDuration"
              rules={[
                { required: true, message: "Please enter standard duration" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter standard duration"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Duration Unit"
              name="durationUnit"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select duration unit" size="middle" showSearch allowClear>
                {DURATION_UNIT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Warning Threshold"
              name="warningThreshold"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter warning threshold"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Critical Threshold"
              name="criticalThreshold"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter critical threshold"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Applicable Working Hours"
              name="applicableWorkingHours"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select applicable working hours" size="middle" showSearch allowClear>
                {APPLICABLE_WORKING_HOURS_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Effective From"
              name="effectiveFrom"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select effective from"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Effective To"
              name="effectiveTo"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select effective to"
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

export default ProcessingTimeModal;
