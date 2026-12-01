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
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const OUTWARD_REF_OPTIONS = ["MO-0001","MO-0002","MO-0003"];
const FOLLOWED_UP_BY_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const CURRENT_STATUS_OPTIONS = ["At Vendor","Under Repair","Ready for Dispatch","Delayed","Partially Returned"];

const OutwardFollowupModal = ({
  visible,
  onClose,
  mode = "add",
  followUpData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && followUpData) {
        form.setFieldsValue({
          followupId: followUpData.followupId,
          outwardRef: followUpData.outwardRef,
          followUpDate: followUpData.followUpDate ? dayjs(followUpData.followUpDate) : undefined,
          vendorUpdate: followUpData.vendorUpdate,
          followUpComments: followUpData.followUpComments,
          revisedReturnDate: followUpData.revisedReturnDate ? dayjs(followUpData.revisedReturnDate) : undefined,
          revisionReason: followUpData.revisionReason,
          returnedSoFar: followUpData.returnedSoFar,
          outstandingQuantity: followUpData.outstandingQuantity,
          followedUpBy: followUpData.followedUpBy,
          currentStatus: followUpData.currentStatus,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          currentStatus: "At Vendor",
        });
      }
    }
  }, [visible, mode, followUpData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        outwardRef: values.outwardRef,
        followUpDate: values.followUpDate ? values.followUpDate.format(DATE_FORMAT) : "",
        vendorUpdate: values.vendorUpdate,
        followUpComments: values.followUpComments,
        revisedReturnDate: values.revisedReturnDate ? values.revisedReturnDate.format(DATE_FORMAT) : "",
        revisionReason: values.revisionReason,
        returnedSoFar: values.returnedSoFar,
        outstandingQuantity: values.outstandingQuantity,
        followedUpBy: values.followedUpBy,
        currentStatus: values.currentStatus,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Follow-up added successfully!"
          : "Follow-up updated successfully!",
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
        return "Add Follow-up";
      case "edit":
        return "Edit Follow-up";
      case "view":
        return "View Follow-up";
      default:
        return "Follow-up";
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
              label="Follow-up ID"
              name="followupId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Outward Tracking ID"
              name="outwardRef"
              rules={[
                { required: true, message: "Please select outward tracking id" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select outward tracking id" size="middle" showSearch allowClear>
                {OUTWARD_REF_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Follow-up Date"
              name="followUpDate"
              rules={[
                { required: true, message: "Please select follow-up date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select follow-up date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Vendor Update"
              name="vendorUpdate"
              rules={[
                { required: true, message: "Please enter vendor update" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter vendor update" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Follow-up Comments"
              name="followUpComments"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter follow-up comments" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Revised Return Date"
              name="revisedReturnDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select revised return date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Revised Date Reason"
              name="revisionReason"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter revised date reason" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Quantity Returned So Far"
              name="returnedSoFar"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter quantity returned so far"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Outstanding Quantity"
              name="outstandingQuantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter outstanding quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Followed Up By"
              name="followedUpBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select followed up by" size="middle" showSearch allowClear>
                {FOLLOWED_UP_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Current Status"
              name="currentStatus"
              rules={[
                { required: true, message: "Please select current status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select current status" size="middle" showSearch>
                {CURRENT_STATUS_OPTIONS.map((item) => (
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

export default OutwardFollowupModal;
