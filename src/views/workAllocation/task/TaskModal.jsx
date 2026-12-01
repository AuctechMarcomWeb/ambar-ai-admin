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
  Upload,
  Button,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const PRIORITY_OPTIONS = ["Low","Medium","High","Critical"];
const ASSIGNED_TO_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const ASSIGNED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const LINKED_MODULE_OPTIONS = ["None","Vehicle Trip","Compliance Renewal","Maintenance Request","Purchase Follow-up","Material Outward","Operational Alert"];
const VERIFIED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Pending","In Progress","On Hold","Submitted","Closed","Reopened"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const TaskModal = ({
  visible,
  onClose,
  mode = "add",
  taskData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && taskData) {
        form.setFieldsValue({
          taskId: taskData.taskId,
          title: taskData.title,
          instructions: taskData.instructions,
          priority: taskData.priority,
          deadline: taskData.deadline ? dayjs(taskData.deadline) : undefined,
          assignedTo: taskData.assignedTo,
          assignedBy: taskData.assignedBy,
          department: taskData.department,
          expectedDeliverables: taskData.expectedDeliverables,
          linkedModule: taskData.linkedModule,
          linkedRecord: taskData.linkedRecord,
          attachments: toFileList(taskData.attachments),
          progressUpdate: taskData.progressUpdate,
          completionEvidence: toFileList(taskData.completionEvidence),
          verifiedBy: taskData.verifiedBy,
          verificationRemarks: taskData.verificationRemarks,
          status: taskData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Pending",
        });
      }
    }
  }, [visible, mode, taskData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        title: values.title,
        instructions: values.instructions,
        priority: values.priority,
        deadline: values.deadline ? values.deadline.format(DATE_FORMAT) : "",
        assignedTo: values.assignedTo,
        assignedBy: values.assignedBy,
        department: values.department,
        expectedDeliverables: values.expectedDeliverables,
        linkedModule: values.linkedModule,
        linkedRecord: values.linkedRecord,
        attachments: (values.attachments || []).map((file) => file.name).join(", "),
        progressUpdate: values.progressUpdate,
        completionEvidence: (values.completionEvidence || []).map((file) => file.name).join(", "),
        verifiedBy: values.verifiedBy,
        verificationRemarks: values.verificationRemarks,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Task added successfully!"
          : "Task updated successfully!",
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
        return "Add Task";
      case "edit":
        return "Edit Task";
      case "view":
        return "View Task";
      default:
        return "Task";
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
              label="Task ID"
              name="taskId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Task Title"
              name="title"
              rules={[
                { required: true, message: "Please enter task title" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter task title" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Instructions"
              name="instructions"
              rules={[
                { required: true, message: "Please enter instructions" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter instructions" />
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
              label="Deadline"
              name="deadline"
              rules={[
                { required: true, message: "Please select deadline" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select deadline"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Assigned To"
              name="assignedTo"
              rules={[
                { required: true, message: "Please select assigned to" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select assigned to" size="middle" showSearch allowClear>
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
              label="Assigned By"
              name="assignedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select assigned by" size="middle" showSearch allowClear>
                {ASSIGNED_BY_OPTIONS.map((item) => (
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

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Expected Deliverables"
              name="expectedDeliverables"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter expected deliverables" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Linked Module"
              name="linkedModule"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select linked module" size="middle" showSearch allowClear>
                {LINKED_MODULE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Linked Record ID"
              name="linkedRecord"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter linked record id" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Attachments"
              name="attachments"
              valuePropName="fileList"
              getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
              style={{ marginBottom: 14 }}
            >
              <Upload
                beforeUpload={() => false}
                maxCount={10}
                multiple
              >
                <Button icon={<UploadOutlined />}>Choose File</Button>
              </Upload>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Latest Progress Update"
              name="progressUpdate"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter latest progress update" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Completion Evidence"
              name="completionEvidence"
              valuePropName="fileList"
              getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
              style={{ marginBottom: 14 }}
            >
              <Upload
                beforeUpload={() => false}
                maxCount={1}
              >
                <Button icon={<UploadOutlined />}>Choose File</Button>
              </Upload>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Verified By (Senior)"
              name="verifiedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select verified by (senior)" size="middle" showSearch allowClear>
                {VERIFIED_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Verification Remarks"
              name="verificationRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter verification remarks" />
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

export default TaskModal;
