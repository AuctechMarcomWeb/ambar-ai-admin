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
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const REQUEST_REF_OPTIONS = ["PRQ-0001","PRQ-0002","PRQ-0003"];
const VENDOR_OPTIONS = ["Sharma Machine Works","Power Electricals","Om Spare Parts"];
const PURCHASE_APPROVED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Quotation Received","Vendor Selected","PO Approved","PO Issued","Partially Delivered","Delivered","Overdue"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const PurchaseOrderModal = ({
  visible,
  onClose,
  mode = "add",
  purchaseOrderData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && purchaseOrderData) {
        form.setFieldsValue({
          poId: purchaseOrderData.poId,
          requestRef: purchaseOrderData.requestRef,
          vendor: purchaseOrderData.vendor,
          quotationNumber: purchaseOrderData.quotationNumber,
          quotationAmount: purchaseOrderData.quotationAmount,
          quotationFile: toFileList(purchaseOrderData.quotationFile),
          comparisonRemarks: purchaseOrderData.comparisonRemarks,
          purchaseApprovedBy: purchaseOrderData.purchaseApprovedBy,
          poNumber: purchaseOrderData.poNumber,
          poDate: purchaseOrderData.poDate ? dayjs(purchaseOrderData.poDate) : undefined,
          poAmount: purchaseOrderData.poAmount,
          poAttachment: toFileList(purchaseOrderData.poAttachment),
          expectedDeliveryDate: purchaseOrderData.expectedDeliveryDate ? dayjs(purchaseOrderData.expectedDeliveryDate) : undefined,
          followUpNotes: purchaseOrderData.followUpNotes,
          status: purchaseOrderData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Quotation Received",
        });
      }
    }
  }, [visible, mode, purchaseOrderData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        requestRef: values.requestRef,
        vendor: values.vendor,
        quotationNumber: values.quotationNumber,
        quotationAmount: values.quotationAmount,
        quotationFile: (values.quotationFile || []).map((file) => file.name).join(", "),
        comparisonRemarks: values.comparisonRemarks,
        purchaseApprovedBy: values.purchaseApprovedBy,
        poNumber: values.poNumber,
        poDate: values.poDate ? values.poDate.format(DATE_FORMAT) : "",
        poAmount: values.poAmount,
        poAttachment: (values.poAttachment || []).map((file) => file.name).join(", "),
        expectedDeliveryDate: values.expectedDeliveryDate ? values.expectedDeliveryDate.format(DATE_FORMAT) : "",
        followUpNotes: values.followUpNotes,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Purchase Order added successfully!"
          : "Purchase Order updated successfully!",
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
        return "Add Purchase Order";
      case "edit":
        return "Edit Purchase Order";
      case "view":
        return "View Purchase Order";
      default:
        return "Purchase Order";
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
              label="PO ID"
              name="poId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Request ID"
              name="requestRef"
              rules={[
                { required: true, message: "Please select request id" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select request id" size="middle" showSearch allowClear>
                {REQUEST_REF_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Vendor"
              name="vendor"
              rules={[
                { required: true, message: "Please select vendor" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select vendor" size="middle" showSearch allowClear>
                {VENDOR_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Quotation Number"
              name="quotationNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter quotation number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Quotation Amount"
              name="quotationAmount"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter quotation amount"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Quotation"
              name="quotationFile"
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

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Selection / Comparison Remarks"
              name="comparisonRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter selection / comparison remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Purchase Approved By"
              name="purchaseApprovedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select purchase approved by" size="middle" showSearch allowClear>
                {PURCHASE_APPROVED_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="PO Number"
              name="poNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter po number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="PO Date"
              name="poDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select po date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="PO Amount"
              name="poAmount"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter po amount"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="PO Attachment"
              name="poAttachment"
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
              label="Expected Delivery Date"
              name="expectedDeliveryDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select expected delivery date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Follow-up History"
              name="followUpNotes"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter follow-up history" />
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

export default PurchaseOrderModal;
