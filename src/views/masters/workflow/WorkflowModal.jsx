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
const MODULE_OPTIONS = ["Transport","Purchase","Maintenance","Dispatch","HR","Compliance","Expense"];
const WORKFLOW_TYPE_OPTIONS = ["Approval","Verification","Processing"];
const DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const REQUESTER_ROLE_OPTIONS = ["Admin","Director","Manager","HOD","Employee","Transport Manager","Purchase Team"];
const APPROVER_ROLE_OPTIONS = ["Admin","Director","Manager","HOD","Employee","Transport Manager","Purchase Team"];
const APPROVER_EMPLOYEE_OPTIONS = ["Rahul Sharma","Priya Verma","Amit Kumar","Neha Singh","Vikas Gupta","Suresh Yadav"];
const REJECTION_ALLOWED_OPTIONS = ["Yes","No"];
const ESCALATION_RULE_OPTIONS = ["Escalate to Reporting Senior","Escalate to HOD","Escalate to Director","No Escalation"];
const STATUS_OPTIONS = ["Active","Inactive"];

const WorkflowModal = ({
  visible,
  onClose,
  mode = "add",
  workflowData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && workflowData) {
        form.setFieldsValue({
          workflowId: workflowData.workflowId,
          workflowName: workflowData.workflowName,
          workflowCode: workflowData.workflowCode,
          module: workflowData.module,
          workflowType: workflowData.workflowType,
          department: workflowData.department,
          requesterRole: workflowData.requesterRole,
          approvalLevel: workflowData.approvalLevel,
          approverRole: workflowData.approverRole,
          approverEmployee: workflowData.approverEmployee,
          approvalSequence: workflowData.approvalSequence,
          slaTimeLimit: workflowData.slaTimeLimit,
          rejectionAllowed: workflowData.rejectionAllowed,
          escalationRule: workflowData.escalationRule,
          status: workflowData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, workflowData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        workflowName: values.workflowName,
        workflowCode: values.workflowCode,
        module: values.module,
        workflowType: values.workflowType,
        department: values.department,
        requesterRole: values.requesterRole,
        approvalLevel: values.approvalLevel,
        approverRole: values.approverRole,
        approverEmployee: values.approverEmployee,
        approvalSequence: values.approvalSequence,
        slaTimeLimit: values.slaTimeLimit,
        rejectionAllowed: values.rejectionAllowed,
        escalationRule: values.escalationRule,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Workflow added successfully!"
          : "Workflow updated successfully!",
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
        return "Add Workflow";
      case "edit":
        return "Edit Workflow";
      case "view":
        return "View Workflow";
      default:
        return "Workflow";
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
              label="Workflow ID"
              name="workflowId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Workflow Name"
              name="workflowName"
              rules={[
                { required: true, message: "Please enter workflow name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter workflow name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Workflow Code"
              name="workflowCode"
              rules={[
                { required: true, message: "Please enter workflow code" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter workflow code" size="middle" />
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
              label="Workflow Type"
              name="workflowType"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select workflow type" size="middle" showSearch allowClear>
                {WORKFLOW_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Department"
              name="department"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select department" size="middle" showSearch allowClear>
                {DEPARTMENT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Requester Role"
              name="requesterRole"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select requester role" size="middle" showSearch allowClear>
                {REQUESTER_ROLE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approval Level"
              name="approvalLevel"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter approval level"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approver Role"
              name="approverRole"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select approver role" size="middle" showSearch allowClear>
                {APPROVER_ROLE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approver Employee"
              name="approverEmployee"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select approver employee" size="middle" showSearch allowClear>
                {APPROVER_EMPLOYEE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approval Sequence"
              name="approvalSequence"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter approval sequence"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="SLA / Time Limit (Hours)"
              name="slaTimeLimit"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter sla / time limit (hours)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Rejection Allowed"
              name="rejectionAllowed"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {REJECTION_ALLOWED_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Escalation Rule"
              name="escalationRule"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select escalation rule" size="middle" showSearch allowClear>
                {ESCALATION_RULE_OPTIONS.map((item) => (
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

export default WorkflowModal;
