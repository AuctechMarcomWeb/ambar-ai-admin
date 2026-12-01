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
const DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const PERFORMANCE_STATUS_OPTIONS = ["On Track","Needs Attention","Critical"];

const PerformanceReportModal = ({
  visible,
  onClose,
  mode = "add",
  employeeData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && employeeData) {
        form.setFieldsValue({
          employeeName: employeeData.employeeName,
          department: employeeData.department,
          assignedTasks: employeeData.assignedTasks,
          completedTasks: employeeData.completedTasks,
          onTimeRate: employeeData.onTimeRate,
          pendingTasks: employeeData.pendingTasks,
          overdueTasks: employeeData.overdueTasks,
          repeatedDelays: employeeData.repeatedDelays,
          lastVerification: employeeData.lastVerification,
          reviewRemarks: employeeData.reviewRemarks,
          performanceStatus: employeeData.performanceStatus,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          performanceStatus: "On Track",
        });
      }
    }
  }, [visible, mode, employeeData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        employeeName: values.employeeName,
        department: values.department,
        assignedTasks: values.assignedTasks,
        completedTasks: values.completedTasks,
        onTimeRate: values.onTimeRate,
        pendingTasks: values.pendingTasks,
        overdueTasks: values.overdueTasks,
        repeatedDelays: values.repeatedDelays,
        lastVerification: values.lastVerification,
        reviewRemarks: values.reviewRemarks,
        performanceStatus: values.performanceStatus,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Employee added successfully!"
          : "Employee updated successfully!",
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
        return "Add Employee";
      case "edit":
        return "Edit Employee";
      case "view":
        return "View Employee";
      default:
        return "Employee";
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
              label="Employee Name"
              name="employeeName"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter employee name" size="middle" />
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
              label="Assigned Tasks"
              name="assignedTasks"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter assigned tasks"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Completed Tasks"
              name="completedTasks"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter completed tasks"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="On-Time Completion (%)"
              name="onTimeRate"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter on-time completion (%)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Pending Tasks"
              name="pendingTasks"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter pending tasks"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Overdue Tasks"
              name="overdueTasks"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter overdue tasks"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Repeated Delays"
              name="repeatedDelays"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter repeated delays"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Last Verification"
              name="lastVerification"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter last verification" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Human Review Remarks"
              name="reviewRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter human review remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Performance"
              name="performanceStatus"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select performance" size="middle" showSearch>
                {PERFORMANCE_STATUS_OPTIONS.map((item) => (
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

export default PerformanceReportModal;
