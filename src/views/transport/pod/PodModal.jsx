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
  Upload,
  Button,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

// ========== DROPDOWN OPTIONS (dummy) ==========
const TRIP_REF_OPTIONS = ["TRIP-0001","TRIP-0002","TRIP-0003","TRIP-0004"];
const DISPATCH_REF_OPTIONS = ["DSP-0001","DSP-0002","DSP-0003","DSP-0004"];
const CUSTOMER_OPTIONS = ["Reliance Retail Ltd","Big Bazaar","Hindustan Unilever","ITC Ltd"];
const VERIFIED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Pending","Uploaded","Verified","Rejected"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const PodModal = ({
  visible,
  onClose,
  mode = "add",
  podData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && podData) {
        form.setFieldsValue({
          podId: podData.podId,
          tripRef: podData.tripRef,
          dispatchRef: podData.dispatchRef,
          customer: podData.customer,
          recipientName: podData.recipientName,
          deliveryDateTime: podData.deliveryDateTime ? dayjs(podData.deliveryDateTime) : undefined,
          deliveryPhotos: toFileList(podData.deliveryPhotos),
          customerAcknowledgement: toFileList(podData.customerAcknowledgement),
          signedPod: toFileList(podData.signedPod),
          deliveredQuantity: podData.deliveredQuantity,
          shortageQuantity: podData.shortageQuantity,
          damagedQuantity: podData.damagedQuantity,
          rejectedQuantity: podData.rejectedQuantity,
          remarks: podData.remarks,
          verifiedBy: podData.verifiedBy,
          status: podData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Pending",
        });
      }
    }
  }, [visible, mode, podData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        tripRef: values.tripRef,
        dispatchRef: values.dispatchRef,
        customer: values.customer,
        recipientName: values.recipientName,
        deliveryDateTime: values.deliveryDateTime ? values.deliveryDateTime.format(DATE_TIME_FORMAT) : "",
        deliveryPhotos: (values.deliveryPhotos || []).map((file) => file.name).join(", "),
        customerAcknowledgement: (values.customerAcknowledgement || []).map((file) => file.name).join(", "),
        signedPod: (values.signedPod || []).map((file) => file.name).join(", "),
        deliveredQuantity: values.deliveredQuantity,
        shortageQuantity: values.shortageQuantity,
        damagedQuantity: values.damagedQuantity,
        rejectedQuantity: values.rejectedQuantity,
        remarks: values.remarks,
        verifiedBy: values.verifiedBy,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "POD added successfully!"
          : "POD updated successfully!",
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
        return "Add POD";
      case "edit":
        return "Edit POD";
      case "view":
        return "View POD";
      default:
        return "POD";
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
              label="POD ID"
              name="podId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Trip ID"
              name="tripRef"
              rules={[
                { required: true, message: "Please select trip id" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select trip id" size="middle" showSearch allowClear>
                {TRIP_REF_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Dispatch ID"
              name="dispatchRef"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select dispatch id" size="middle" showSearch allowClear>
                {DISPATCH_REF_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Customer"
              name="customer"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select customer" size="middle" showSearch allowClear>
                {CUSTOMER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Recipient Name"
              name="recipientName"
              rules={[
                { required: true, message: "Please enter recipient name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter recipient name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Delivery Date & Time"
              name="deliveryDateTime"
              rules={[
                { required: true, message: "Please select delivery date & time" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select delivery date & time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Delivery Photographs"
              name="deliveryPhotos"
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

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Customer Acknowledgement"
              name="customerAcknowledgement"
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
              label="Signed POD Document"
              name="signedPod"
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
              label="Delivered Quantity"
              name="deliveredQuantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter delivered quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Shortage Quantity"
              name="shortageQuantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter shortage quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Damaged Quantity"
              name="damagedQuantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter damaged quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Rejected Quantity"
              name="rejectedQuantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter rejected quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Remarks"
              name="remarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Delivery Verified By"
              name="verifiedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select delivery verified by" size="middle" showSearch allowClear>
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
              label="POD Status"
              name="status"
              rules={[
                { required: true, message: "Please select pod status" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select pod status" size="middle" showSearch>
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

export default PodModal;
