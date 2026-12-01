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
const { TextArea } = Input;
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

// ========== DROPDOWN OPTIONS (dummy) ==========
const CHANNEL_OPTIONS = ["In-App","Email","Push"];
const DELIVERY_STATUS_OPTIONS = ["Delivered","Failed","Retrying","Queued"];

const NotificationLogModal = ({
  visible,
  onClose,
  mode = "add",
  notificationData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && notificationData) {
        form.setFieldsValue({
          logId: notificationData.logId,
          alertRef: notificationData.alertRef,
          recipient: notificationData.recipient,
          channel: notificationData.channel,
          message: notificationData.message,
          sentAt: notificationData.sentAt ? dayjs(notificationData.sentAt) : undefined,
          retryCount: notificationData.retryCount,
          errorMessage: notificationData.errorMessage,
          deliveryStatus: notificationData.deliveryStatus,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          deliveryStatus: "Delivered",
        });
      }
    }
  }, [visible, mode, notificationData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        logId: values.logId,
        alertRef: values.alertRef,
        recipient: values.recipient,
        channel: values.channel,
        message: values.message,
        sentAt: values.sentAt ? values.sentAt.format(DATE_TIME_FORMAT) : "",
        retryCount: values.retryCount,
        errorMessage: values.errorMessage,
        deliveryStatus: values.deliveryStatus,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Notification added successfully!"
          : "Notification updated successfully!",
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
        return "Add Notification";
      case "edit":
        return "Edit Notification";
      case "view":
        return "View Notification";
      default:
        return "Notification";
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
              label="Log ID"
              name="logId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter log id" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Alert ID"
              name="alertRef"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter alert id" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Recipient"
              name="recipient"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter recipient" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Channel"
              name="channel"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select channel" size="middle" showSearch allowClear>
                {CHANNEL_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Message"
              name="message"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter message" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Sent At"
              name="sentAt"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select sent at"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Retry Count"
              name="retryCount"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter retry count"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Error Message"
              name="errorMessage"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter error message" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Delivery Status"
              name="deliveryStatus"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select delivery status" size="middle" showSearch>
                {DELIVERY_STATUS_OPTIONS.map((item) => (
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

export default NotificationLogModal;
