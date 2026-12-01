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
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

// ========== DROPDOWN OPTIONS (dummy) ==========
const EXPIRY_WINDOW_OPTIONS = ["Expired","Within 7 Days","Within 15 Days","Within 30 Days","Within 60 Days","Within 90 Days"];

const ComplianceReportModal = ({
  visible,
  onClose,
  mode = "add",
  documentData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && documentData) {
        form.setFieldsValue({
          documentId: documentData.documentId,
          documentName: documentData.documentName,
          category: documentData.category,
          relatedRecord: documentData.relatedRecord,
          facility: documentData.facility,
          department: documentData.department,
          expiryDate: documentData.expiryDate ? dayjs(documentData.expiryDate) : undefined,
          daysRemaining: documentData.daysRemaining,
          responsibleEmployee: documentData.responsibleEmployee,
          currentReminder: documentData.currentReminder,
          lastReminderSent: documentData.lastReminderSent ? dayjs(documentData.lastReminderSent) : undefined,
          renewalStage: documentData.renewalStage,
          expiryWindow: documentData.expiryWindow,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          expiryWindow: "Expired",
        });
      }
    }
  }, [visible, mode, documentData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        documentId: values.documentId,
        documentName: values.documentName,
        category: values.category,
        relatedRecord: values.relatedRecord,
        facility: values.facility,
        department: values.department,
        expiryDate: values.expiryDate ? values.expiryDate.format(DATE_FORMAT) : "",
        daysRemaining: values.daysRemaining,
        responsibleEmployee: values.responsibleEmployee,
        currentReminder: values.currentReminder,
        lastReminderSent: values.lastReminderSent ? values.lastReminderSent.format(DATE_TIME_FORMAT) : "",
        renewalStage: values.renewalStage,
        expiryWindow: values.expiryWindow,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Document added successfully!"
          : "Document updated successfully!",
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
        return "Add Document";
      case "edit":
        return "Edit Document";
      case "view":
        return "View Document";
      default:
        return "Document";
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
              label="Document ID"
              name="documentId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter document id" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Document Name"
              name="documentName"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter document name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Category"
              name="category"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter category" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Related Record"
              name="relatedRecord"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter related record" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Facility"
              name="facility"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter facility" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Department"
              name="department"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter department" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expiry Date"
              name="expiryDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select expiry date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Days Remaining"
              name="daysRemaining"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter days remaining"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Responsible Employee"
              name="responsibleEmployee"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter responsible employee" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Current Reminder Frequency"
              name="currentReminder"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter current reminder frequency" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Last Reminder Sent"
              name="lastReminderSent"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select last reminder sent"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Renewal Stage"
              name="renewalStage"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter renewal stage" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expiry Window"
              name="expiryWindow"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select expiry window" size="middle" showSearch>
                {EXPIRY_WINDOW_OPTIONS.map((item) => (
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

export default ComplianceReportModal;
