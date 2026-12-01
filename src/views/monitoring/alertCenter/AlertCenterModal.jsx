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
const EVENT_TYPE_OPTIONS = ["Excessive Gate Waiting","Loading / Unloading Delay","Dispatch Delay","Delivery Delay","Overdue Vehicle Return","Missing POD","Pending Expense Approval","Overdue Employee Task","Document Expiring / Expired","Pending Maintenance Action","Overdue Purchase / Delivery","Material Not Returned","Missing Operational Update","Unresolved Exception"];
const MODULE_OPTIONS = ["Transport","Purchase","Maintenance","Dispatch","HR","Compliance","Expense"];
const PRIORITY_OPTIONS = ["Low","Medium","High","Critical"];
const RESPONSIBLE_EMPLOYEE_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const REPORTING_SENIOR_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const DIRECTORS_NOTIFIED_OPTIONS = ["Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const ASSIGNED_TO_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const ESCALATION_LEVEL_OPTIONS = ["Level 0 - Employee","Level 1 - Reporting Senior","Level 2 - HOD","Level 3 - Director"];
const VERIFIED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const ALERT_STATUS_OPTIONS = ["Open","Acknowledged","Assigned","Escalated","Resolved"];

const AlertCenterModal = ({
  visible,
  onClose,
  mode = "add",
  alertData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && alertData) {
        form.setFieldsValue({
          alertId: alertData.alertId,
          eventType: alertData.eventType,
          module: alertData.module,
          priority: alertData.priority,
          referenceRecord: alertData.referenceRecord,
          description: alertData.description,
          raisedAt: alertData.raisedAt ? dayjs(alertData.raisedAt) : undefined,
          responsibleEmployee: alertData.responsibleEmployee,
          reportingSenior: alertData.reportingSenior,
          directorsNotified: alertData.directorsNotified,
          assignedTo: alertData.assignedTo,
          escalationLevel: alertData.escalationLevel,
          acknowledgedAt: alertData.acknowledgedAt ? dayjs(alertData.acknowledgedAt) : undefined,
          resolvedAt: alertData.resolvedAt ? dayjs(alertData.resolvedAt) : undefined,
          resolutionAction: alertData.resolutionAction,
          verifiedBy: alertData.verifiedBy,
          alertStatus: alertData.alertStatus,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          alertStatus: "Open",
        });
      }
    }
  }, [visible, mode, alertData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        eventType: values.eventType,
        module: values.module,
        priority: values.priority,
        referenceRecord: values.referenceRecord,
        description: values.description,
        raisedAt: values.raisedAt ? values.raisedAt.format(DATE_TIME_FORMAT) : "",
        responsibleEmployee: values.responsibleEmployee,
        reportingSenior: values.reportingSenior,
        directorsNotified: values.directorsNotified || [],
        assignedTo: values.assignedTo,
        escalationLevel: values.escalationLevel,
        acknowledgedAt: values.acknowledgedAt ? values.acknowledgedAt.format(DATE_TIME_FORMAT) : "",
        resolvedAt: values.resolvedAt ? values.resolvedAt.format(DATE_TIME_FORMAT) : "",
        resolutionAction: values.resolutionAction,
        verifiedBy: values.verifiedBy,
        alertStatus: values.alertStatus,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Alert added successfully!"
          : "Alert updated successfully!",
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
        return "Add Alert";
      case "edit":
        return "Edit Alert";
      case "view":
        return "View Alert";
      default:
        return "Alert";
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
              label="Alert ID"
              name="alertId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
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
              label="Reference Record"
              name="referenceRecord"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter reference record" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Description"
              name="description"
              rules={[
                { required: true, message: "Please enter description" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter description" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Raised At"
              name="raisedAt"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select raised at"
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
              label="Directors Notified"
              name="directorsNotified"
              style={{ marginBottom: 14 }}
            >
              <Select
                mode="multiple"
                placeholder="Select directors notified"
                size="middle"
                allowClear
              >
                {DIRECTORS_NOTIFIED_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Assigned For Action"
              name="assignedTo"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select assigned for action" size="middle" showSearch allowClear>
                {ASSIGNED_TO_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Escalation Level"
              name="escalationLevel"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select escalation level" size="middle" showSearch allowClear>
                {ESCALATION_LEVEL_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Acknowledged At"
              name="acknowledgedAt"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select acknowledged at"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Resolved At"
              name="resolvedAt"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select resolved at"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Resolution Action"
              name="resolutionAction"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter resolution action" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Resolution Verified By"
              name="verifiedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select resolution verified by" size="middle" showSearch allowClear>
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
              label="Alert Status"
              name="alertStatus"
              rules={[
                { required: true, message: "Please select alert status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select alert status" size="middle" showSearch>
                {ALERT_STATUS_OPTIONS.map((item) => (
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

export default AlertCenterModal;
