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
  Radio,
} from "antd";

const { Option } = Select;

// ========== DROPDOWN OPTIONS (dummy) ==========
const REMINDER_FREQUENCY_OPTIONS = ["Every 7 Days","Every 2 Days","Daily","Twice Daily","Configurable"];
const NOTIFY_EMPLOYEE_OPTIONS = ["Yes","No"];
const NOTIFY_SENIOR_OPTIONS = ["Yes","No"];
const NOTIFY_DIRECTORS_OPTIONS = ["Yes","No"];
const CHANNELS_OPTIONS = ["In-App","Email","Push"];
const STATUS_OPTIONS = ["Active","Inactive"];

const ReminderScheduleModal = ({
  visible,
  onClose,
  mode = "add",
  reminderRuleData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && reminderRuleData) {
        form.setFieldsValue({
          stageName: reminderRuleData.stageName,
          withinDays: reminderRuleData.withinDays,
          reminderFrequency: reminderRuleData.reminderFrequency,
          notifyEmployee: reminderRuleData.notifyEmployee,
          notifySenior: reminderRuleData.notifySenior,
          notifyDirectors: reminderRuleData.notifyDirectors,
          channels: reminderRuleData.channels,
          status: reminderRuleData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, reminderRuleData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        stageName: values.stageName,
        withinDays: values.withinDays,
        reminderFrequency: values.reminderFrequency,
        notifyEmployee: values.notifyEmployee,
        notifySenior: values.notifySenior,
        notifyDirectors: values.notifyDirectors,
        channels: values.channels || [],
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Reminder Rule added successfully!"
          : "Reminder Rule updated successfully!",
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
        return "Add Reminder Rule";
      case "edit":
        return "Edit Reminder Rule";
      case "view":
        return "View Reminder Rule";
      default:
        return "Reminder Rule";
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
              label="Stage Name"
              name="stageName"
              rules={[
                { required: true, message: "Please enter stage name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter stage name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Applies Within (Days Before Expiry)"
              name="withinDays"
              rules={[
                { required: true, message: "Please enter applies within (days before expiry)" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter applies within (days before expiry)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Reminder Frequency"
              name="reminderFrequency"
              rules={[
                { required: true, message: "Please select reminder frequency" },
              ]}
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
              label="Notify Responsible Employee"
              name="notifyEmployee"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {NOTIFY_EMPLOYEE_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Notify Reporting Senior"
              name="notifySenior"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {NOTIFY_SENIOR_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Notify Designated Directors"
              name="notifyDirectors"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {NOTIFY_DIRECTORS_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Notification Channels"
              name="channels"
              style={{ marginBottom: 14 }}
            >
              <Select
                mode="multiple"
                placeholder="Select notification channels"
                size="middle"
                allowClear
              >
                {CHANNELS_OPTIONS.map((item) => (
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

export default ReminderScheduleModal;
