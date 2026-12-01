import React, { useState, useEffect } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  DatePicker,
  Spin,
  message,
  Tag,
} from "antd";
import { SaveOutlined, CloseOutlined } from "@ant-design/icons";
import { postRequest, putRequest } from "../../../Helpers";
import dayjs from "dayjs";

const { TextArea } = Input;
const { Option } = Select;

const getAssigneeValue = (assignee = {}) =>
  `${String(assignee.role || "").trim().toLowerCase()}_${assignee.id}`;

const TaskAlertModal = ({ 
  visible, 
  onClose, 
  mode, 
  taskData, 
  assignees, 
  currentUserRole, // New prop
  currentUserId,   // New prop
  onSuccess 
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const isSuperAdmin =
    String(currentUserRole || "").trim().toLowerCase() === "superadmin";
  const isSelfAssignedUser = !isSuperAdmin && Boolean(currentUserId);
  const currentAssigneeValue = currentUserId
    ? `${String(currentUserRole || "").trim().toLowerCase()}_${currentUserId}`
    : undefined;

  useEffect(() => {
    if (visible) {
      if (mode === "add") {
        // Every non-SuperAdmin can create tasks only for themselves.
        if (isSelfAssignedUser) {
          form.setFieldsValue({
            assignPersonId: currentAssigneeValue,
            taskDate: null,
            taskTitle: "",
            taskDescription: "",
            taskStatus: "Running",
            partialRemark: "",
          });
        } else {
          form.resetFields();
        }
      } else if (mode === "edit" && taskData) {
        const matchedAssignee = assignees?.find(
          (assignee) =>
            Number(assignee.id) === Number(taskData.assignPersonId) &&
            assignee.name === taskData.assignPersonName,
        );
        form.setFieldsValue({
          taskDate: taskData.taskDate ? dayjs(taskData.taskDate) : null,
          taskTitle: taskData.taskTitle || "",
          taskDescription: taskData.taskDescription || "",
          taskStatus: taskData.taskStatus || "Running",
          assignPersonId: matchedAssignee
            ? getAssigneeValue(matchedAssignee)
            : undefined,
          partialRemark: taskData.partialRemark || "",
        });
      }
    }
  }, [
    visible,
    mode,
    taskData,
    form,
    isSelfAssignedUser,
    currentUserId,
    currentAssigneeValue,
    assignees,
  ]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        taskDate: values.taskDate
          ? values.taskDate.format("YYYY-MM-DD")
          : dayjs().format("YYYY-MM-DD"),
        taskTitle: values.taskTitle || "",
        taskDescription: values.taskDescription || "",
        taskStatus: values.taskStatus || "Running",
        // The Select stores role_sourceId so same source IDs across roles stay unique.
        assignPersonId:
          assignees?.find(
            (a) => getAssigneeValue(a) === values.assignPersonId,
          )?.id || 0,
        assignPersonName:
          assignees?.find(
            (a) => getAssigneeValue(a) === values.assignPersonId,
          )?.name || "",
        partialRemark: values.partialRemark || "",
      };

      let response;
      if (mode === "add") {
        response = await postRequest({
          url: "TaskAlert",
          cred: payload,
        });
      } else {
        response = await putRequest({
          url: `TaskAlert/${taskData.id}`,
          cred: payload,
        });
      }

      if (response?.data?.success) {
        message.success(response.data.message || `Task ${mode === "add" ? "created" : "updated"} successfully!`);
        form.resetFields();
        onClose();
        onSuccess?.();
      } else {
        message.error(response?.data?.message || "Failed to save task");
      }
    } catch (error) {
      console.error("Error saving task:", error);
      message.error(error?.response?.data?.message || "Failed to save task");
    } finally {
      setLoading(false);
    }
  };

  // Disable only past dates, allow today and future dates
  const disabledDate = (current) => {
    if (!current) return false;
    return current < dayjs().startOf('day');
  };

  // A non-SuperAdmin can only see their own assignee option.
  const getFilteredAssignees = () => {
    if (isSelfAssignedUser) {
      return (
        assignees?.filter(
          (a) =>
            Number(a.id) === Number(currentUserId) &&
            String(a.role || "").trim().toLowerCase() ===
              String(currentUserRole || "").trim().toLowerCase(),
        ) || []
      );
    }
    return assignees || [];
  };

  const filteredAssignees = getFilteredAssignees();

  return (
    <Modal
      title={mode === "add" ? "Add New Task" : "Edit Task"}
      open={visible}
      onCancel={onClose}
      footer={null}
      width={600}
      centered
      destroyOnClose
      closable={true}
      styles={{
        body: { padding: "0px" },
        content: { borderRadius: 12, overflow: "hidden" },
      }}
    >
      <Spin spinning={loading}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Task Date</span>}
              name="taskDate"
              rules={[{ required: true, message: "Please select task date" }]}
              style={{ marginBottom: 8 }}
            >
              <DatePicker
                format="DD/MM/YYYY"
                placeholder="DD/MM/YYYY"
                style={{ width: "100%" }}
                size="middle"
                disabledDate={disabledDate}
              />
            </Form.Item>

            <Form.Item
              label={<span style={{ fontWeight: 600 }}>Assign To</span>}
              name="assignPersonId"
              rules={[{ required: true, message: "Please select assignee" }]}
              style={{ marginBottom: 8 }}
            >
              <Select
                showSearch
                placeholder={isSelfAssignedUser ? "Assigned to you" : "Select person"}
                optionFilterProp="label"
                size="middle"
                disabled={isSelfAssignedUser}
                value={isSelfAssignedUser ? currentAssigneeValue : undefined}
              >
                {filteredAssignees?.map((a) => (
                  <Option
                    key={a.id}
                    value={getAssigneeValue(a)}
                    label={`${a.name} ${a.role ? `(${a.role})` : ""}`}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span>{a.name}</span>
                      {a.role && (
                        <span
                          style={{
                            backgroundColor:
                              a.role === "Owner"
                                ? "#e6f4ff"
                                : a.role === "Staff"
                                  ? "#f0f5ff"
                                  : a.role === "Partner"
                                    ? "#f6ffed"
                                    : "#fff7e6",
                            color:
                              a.role === "Owner"
                                ? "#1677ff"
                                : a.role === "Staff"
                                  ? "#2f54eb"
                                  : a.role === "Partner"
                                    ? "#389e0d"
                                    : "#d46b08",
                            fontSize: "11px",
                            fontWeight: "600",
                            borderRadius: "4px",
                            padding: "2px 8px",
                          }}
                        >
                          {a.role}
                        </span>
                      )}
                    </div>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            label={<span style={{ fontWeight: 600 }}>Task Title</span>}
            name="taskTitle"
            rules={[
              { required: true, message: "Please enter task title" },
              { min: 3, message: "Task title must be at least 3 characters" },
            ]}
            style={{ marginBottom: 8 }}
          >
            <Input
              placeholder="Enter task title"
              size="middle"
              maxLength={100}
            />
          </Form.Item>

          <Form.Item
            label={<span style={{ fontWeight: 600 }}>Description</span>}
            name="taskDescription"
            style={{ marginBottom: 8 }}
          >
            <TextArea
              placeholder="Enter task description"
              rows={3}
              maxLength={500}
            />
          </Form.Item>

          <Form.Item
            label={<span style={{ fontWeight: 600 }}>Status</span>}
            name="taskStatus"
            rules={[{ required: true, message: "Please select status" }]}
            style={{ marginBottom: 8 }}
          >
            <Select size="middle" placeholder="Select status">
              <Option value="Running">Running</Option>
              <Option value="Complete">Complete</Option>
              <Option value="Partial">Partial</Option>
              <Option value="Cancel">Cancel</Option>
            </Select>
          </Form.Item>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
            {/* <Button
              size="middle"
              onClick={onClose}
              icon={<CloseOutlined />}
            >
              Cancel
            </Button> */}
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              icon={<SaveOutlined />}
              size="middle"
            >
              {mode === "add" ? "Create" : "Update"}
            </Button>
          </div>
        </Form>
      </Spin>
    </Modal>
  );
};

export default TaskAlertModal;
