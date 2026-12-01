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
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const TASK_REF_OPTIONS = ["TSK-0001","TSK-0002","TSK-0003","TSK-0004"];
const REQUESTED_BY_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const APPROVER_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Pending","Approved","Rejected"];

const DeadlineExtensionModal = ({
  visible,
  onClose,
  mode = "add",
  extensionRequestData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && extensionRequestData) {
        form.setFieldsValue({
          requestId: extensionRequestData.requestId,
          taskRef: extensionRequestData.taskRef,
          requestedBy: extensionRequestData.requestedBy,
          originalDeadline: extensionRequestData.originalDeadline ? dayjs(extensionRequestData.originalDeadline) : undefined,
          revisedDeadline: extensionRequestData.revisedDeadline ? dayjs(extensionRequestData.revisedDeadline) : undefined,
          reason: extensionRequestData.reason,
          approver: extensionRequestData.approver,
          approvalRemarks: extensionRequestData.approvalRemarks,
          status: extensionRequestData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Pending",
        });
      }
    }
  }, [visible, mode, extensionRequestData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        taskRef: values.taskRef,
        requestedBy: values.requestedBy,
        originalDeadline: values.originalDeadline ? values.originalDeadline.format(DATE_FORMAT) : "",
        revisedDeadline: values.revisedDeadline ? values.revisedDeadline.format(DATE_FORMAT) : "",
        reason: values.reason,
        approver: values.approver,
        approvalRemarks: values.approvalRemarks,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Extension Request added successfully!"
          : "Extension Request updated successfully!",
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
        return "Add Extension Request";
      case "edit":
        return "Edit Extension Request";
      case "view":
        return "View Extension Request";
      default:
        return "Extension Request";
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
              label="Request ID"
              name="requestId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Task ID"
              name="taskRef"
              rules={[
                { required: true, message: "Please select task id" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select task id" size="middle" showSearch allowClear>
                {TASK_REF_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Requested By"
              name="requestedBy"
              rules={[
                { required: true, message: "Please select requested by" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select requested by" size="middle" showSearch allowClear>
                {REQUESTED_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Original Deadline"
              name="originalDeadline"
              rules={[
                { required: true, message: "Please select original deadline" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select original deadline"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Requested Revised Deadline"
              name="revisedDeadline"
              rules={[
                { required: true, message: "Please select requested revised deadline" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select requested revised deadline"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Reason"
              name="reason"
              rules={[
                { required: true, message: "Please enter reason" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter reason" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approver"
              name="approver"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select approver" size="middle" showSearch allowClear>
                {APPROVER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Approval Remarks"
              name="approvalRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter approval remarks" />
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

export default DeadlineExtensionModal;
