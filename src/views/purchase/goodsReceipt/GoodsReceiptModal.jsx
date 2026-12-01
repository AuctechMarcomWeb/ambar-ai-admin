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
const PO_REF_OPTIONS = ["PO-0001","PO-0002","PO-0003"];
const VENDOR_OPTIONS = ["Sharma Machine Works","Power Electricals","Om Spare Parts"];
const VERIFIED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Partially Received","Inspection Pending","Accepted","Rejected","Closed"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const GoodsReceiptModal = ({
  visible,
  onClose,
  mode = "add",
  receiptData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && receiptData) {
        form.setFieldsValue({
          receiptId: receiptData.receiptId,
          poRef: receiptData.poRef,
          vendor: receiptData.vendor,
          actualDeliveryDate: receiptData.actualDeliveryDate ? dayjs(receiptData.actualDeliveryDate) : undefined,
          orderedQuantity: receiptData.orderedQuantity,
          receivedQuantity: receiptData.receivedQuantity,
          rejectedQuantity: receiptData.rejectedQuantity,
          inspectionRemarks: receiptData.inspectionRemarks,
          acceptanceRemarks: receiptData.acceptanceRemarks,
          receiptDocuments: toFileList(receiptData.receiptDocuments),
          verifiedBy: receiptData.verifiedBy,
          status: receiptData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Partially Received",
        });
      }
    }
  }, [visible, mode, receiptData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        poRef: values.poRef,
        vendor: values.vendor,
        actualDeliveryDate: values.actualDeliveryDate ? values.actualDeliveryDate.format(DATE_FORMAT) : "",
        orderedQuantity: values.orderedQuantity,
        receivedQuantity: values.receivedQuantity,
        rejectedQuantity: values.rejectedQuantity,
        inspectionRemarks: values.inspectionRemarks,
        acceptanceRemarks: values.acceptanceRemarks,
        receiptDocuments: (values.receiptDocuments || []).map((file) => file.name).join(", "),
        verifiedBy: values.verifiedBy,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Receipt added successfully!"
          : "Receipt updated successfully!",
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
        return "Add Receipt";
      case "edit":
        return "Edit Receipt";
      case "view":
        return "View Receipt";
      default:
        return "Receipt";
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
              label="Receipt ID"
              name="receiptId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="PO ID"
              name="poRef"
              rules={[
                { required: true, message: "Please select po id" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select po id" size="middle" showSearch allowClear>
                {PO_REF_OPTIONS.map((item) => (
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
              label="Actual Delivery Date"
              name="actualDeliveryDate"
              rules={[
                { required: true, message: "Please select actual delivery date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select actual delivery date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Ordered Quantity"
              name="orderedQuantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter ordered quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Received Quantity"
              name="receivedQuantity"
              rules={[
                { required: true, message: "Please enter received quantity" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter received quantity"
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
              label="Inspection Remarks"
              name="inspectionRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter inspection remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Acceptance Remarks"
              name="acceptanceRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter acceptance remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Receipt Documents"
              name="receiptDocuments"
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
              label="Closure Verified By"
              name="verifiedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select closure verified by" size="middle" showSearch allowClear>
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

export default GoodsReceiptModal;
