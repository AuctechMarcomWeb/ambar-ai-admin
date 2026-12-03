import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Row,
  Col,
  message,
} from "antd";

const { Option } = Select;
const { TextArea } = Input;

// ========== DROPDOWN OPTIONS (dummy) ==========
const APPLICABLE_FOR_OPTIONS = ["Incoming","Outgoing","Both"];
const YES_NO_OPTIONS = ["Yes","No"];
const STATUS_OPTIONS = ["Active","Inactive"];

const PurposeOfVisitModal = ({
  visible,
  onClose,
  mode = "add",
  purposeData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && purposeData) {
        form.setFieldsValue({
          purposeName: purposeData.purposeName,
          applicableFor: purposeData.applicableFor,
          maxTimeInside: purposeData.maxTimeInside,
          approvalRequired: purposeData.approvalRequired,
          documentRequired: purposeData.documentRequired,
          description: purposeData.description,
          status: purposeData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          applicableFor: "Both",
          approvalRequired: "No",
          documentRequired: "No",
          status: "Active",
        });
      }
    }
  }, [visible, mode, purposeData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        purposeName: values.purposeName,
        applicableFor: values.applicableFor,
        maxTimeInside: values.maxTimeInside,
        approvalRequired: values.approvalRequired,
        documentRequired: values.documentRequired,
        description: values.description,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Purpose of visit added successfully!"
          : "Purpose of visit updated successfully!",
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
        return "Add Purpose of Visit";
      case "edit":
        return "Edit Purpose of Visit";
      case "view":
        return "View Purpose of Visit";
      default:
        return "Purpose of Visit";
    }
  };

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onCancel={handleCancel}
      onOk={handleSubmit}
      width={650}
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
              label="Purpose of Visit"
              name="purposeName"
              rules={[
                { required: true, message: "Please enter purpose of visit" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="e.g., Material Delivery" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Applicable For (Movement)"
              name="applicableFor"
              rules={[
                { required: true, message: "Please select movement type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select movement type" size="middle">
                {APPLICABLE_FOR_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Max Time Inside (Minutes)"
              name="maxTimeInside"
              tooltip="Is time ke baad Excessive Gate Waiting alert generate hoga"
              rules={[
                { required: true, message: "Please enter max time inside" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={1}
                max={1440}
                placeholder="e.g., 120"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approval Required"
              name="approvalRequired"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select" size="middle">
                {YES_NO_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Document / Challan Required"
              name="documentRequired"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select" size="middle">
                {YES_NO_OPTIONS.map((item) => (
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

          <Col xs={24}>
            <Form.Item
              label="Description"
              name="description"
              rules={[{ max: 250, message: "Cannot exceed 250 characters" }]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter description" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default PurposeOfVisitModal;
