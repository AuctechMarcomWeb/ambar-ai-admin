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

// ========== DROPDOWN OPTIONS (dummy) ==========
const EVENT_TYPE_OPTIONS = ["Loading Delay","Unloading Delay","Document Expiry","Approval Pending","Maintenance Due","Vehicle Waiting"];
const MODULE_OPTIONS = ["Transport","Purchase","Maintenance","Dispatch","HR","Compliance","Expense"];
const PRIORITY_OPTIONS = ["Low","Medium","High","Critical"];
const RESPONSIBLE_EMPLOYEE_OPTIONS = ["Rahul Sharma","Priya Verma","Amit Kumar","Neha Singh","Vikas Gupta","Suresh Yadav"];
const REPORTING_SENIOR_OPTIONS = ["Rahul Sharma","Priya Verma","Amit Kumar","Neha Singh","Vikas Gupta","Suresh Yadav"];
const DIRECTOR_RECIPIENTS_OPTIONS = ["Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const NOTIFICATION_CHANNELS_OPTIONS = ["Push","Email","SMS","WhatsApp"];
const REMINDER_FREQUENCY_OPTIONS = ["Once","Hourly","Daily","Weekly","Monthly"];
const WORKING_HOURS_RULE_OPTIONS = ["24x7","Office Hours (9AM - 6PM)","Shift Hours"];
const TIME_ZONE_OPTIONS = ["Asia/Kolkata (IST)","Asia/Dubai (GST)","UTC"];
const STATUS_OPTIONS = ["Active","Inactive"];

const NotificationRuleModal = ({
  visible,
  onClose,
  mode = "add",
  notificationRuleData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && notificationRuleData) {
        form.setFieldsValue({
          ruleId: notificationRuleData.ruleId,
          ruleName: notificationRuleData.ruleName,
          eventType: notificationRuleData.eventType,
          module: notificationRuleData.module,
          priority: notificationRuleData.priority,
          responsibleEmployee: notificationRuleData.responsibleEmployee,
          reportingSenior: notificationRuleData.reportingSenior,
          directorRecipients: notificationRuleData.directorRecipients,
          notificationChannels: notificationRuleData.notificationChannels,
          reminderFrequency: notificationRuleData.reminderFrequency,
          escalationInterval: notificationRuleData.escalationInterval,
          maximumRetry: notificationRuleData.maximumRetry,
          workingHoursRule: notificationRuleData.workingHoursRule,
          timeZone: notificationRuleData.timeZone,
          status: notificationRuleData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, notificationRuleData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        ruleName: values.ruleName,
        eventType: values.eventType,
        module: values.module,
        priority: values.priority,
        responsibleEmployee: values.responsibleEmployee,
        reportingSenior: values.reportingSenior,
        directorRecipients: values.directorRecipients || [],
        notificationChannels: values.notificationChannels || [],
        reminderFrequency: values.reminderFrequency,
        escalationInterval: values.escalationInterval,
        maximumRetry: values.maximumRetry,
        workingHoursRule: values.workingHoursRule,
        timeZone: values.timeZone,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Notification Rule added successfully!"
          : "Notification Rule updated successfully!",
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
        return "Add Notification Rule";
      case "edit":
        return "Edit Notification Rule";
      case "view":
        return "View Notification Rule";
      default:
        return "Notification Rule";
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
              label="Event Type"
              name="eventType"
              rules={[
                { required: true, message: "Please select event type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select event type" size="middle" showSearch allowClear>
                {EVENT_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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
              label="Priority"
              name="priority"
              rules={[
                { required: true, message: "Please select priority" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select priority" size="middle" showSearch allowClear>
                {PRIORITY_OPTIONS.map((item) => (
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
              label="Reporting Senior"
              name="reportingSenior"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select reporting senior" size="middle" showSearch allowClear>
                {REPORTING_SENIOR_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Director Recipients"
              name="directorRecipients"
              style={{ marginBottom: 14 }}
            >
              <Select
                mode="multiple"
                placeholder="Select director recipients"
                size="middle"
                allowClear
              >
                {DIRECTOR_RECIPIENTS_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Notification Channels"
              name="notificationChannels"
              style={{ marginBottom: 14 }}
            >
              <Select
                mode="multiple"
                placeholder="Select notification channels"
                size="middle"
                allowClear
              >
                {NOTIFICATION_CHANNELS_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Reminder Frequency"
              name="reminderFrequency"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select reminder frequency" size="middle" showSearch allowClear>
                {REMINDER_FREQUENCY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Escalation Interval (Minutes)"
              name="escalationInterval"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter escalation interval (minutes)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Maximum Retry"
              name="maximumRetry"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter maximum retry"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Working Hours Rule"
              name="workingHoursRule"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select working hours rule" size="middle" showSearch allowClear>
                {WORKING_HOURS_RULE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Time Zone"
              name="timeZone"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select time zone" size="middle" showSearch allowClear>
                {TIME_ZONE_OPTIONS.map((item) => (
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

export default NotificationRuleModal;
