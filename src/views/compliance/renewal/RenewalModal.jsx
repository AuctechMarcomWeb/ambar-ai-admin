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
const DOCUMENT_REF_OPTIONS = ["CDOC-0001 - Vehicle Insurance UP16 AB 1234","CDOC-0002 - Fire NOC Unit 1","CDOC-0003 - Factory Licence","CDOC-0004 - PUC HR26 CD 5678"];
const VERIFIED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const RENEWAL_STAGE_OPTIONS = ["Renewal Pending","Application Submitted","Payment Done","Inspection","Awaiting Approval","Renewed (Verified)"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const RenewalModal = ({
  visible,
  onClose,
  mode = "add",
  renewalData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && renewalData) {
        form.setFieldsValue({
          renewalId: renewalData.renewalId,
          documentRef: renewalData.documentRef,
          currentExpiryDate: renewalData.currentExpiryDate ? dayjs(renewalData.currentExpiryDate) : undefined,
          applicationDate: renewalData.applicationDate ? dayjs(renewalData.applicationDate) : undefined,
          applicationNumber: renewalData.applicationNumber,
          feesPaid: renewalData.feesPaid,
          paymentDate: renewalData.paymentDate ? dayjs(renewalData.paymentDate) : undefined,
          inspectionDate: renewalData.inspectionDate ? dayjs(renewalData.inspectionDate) : undefined,
          expectedCompletionDate: renewalData.expectedCompletionDate ? dayjs(renewalData.expectedCompletionDate) : undefined,
          progressRemarks: renewalData.progressRemarks,
          renewedCertificate: toFileList(renewalData.renewedCertificate),
          newExpiryDate: renewalData.newExpiryDate ? dayjs(renewalData.newExpiryDate) : undefined,
          verifiedBy: renewalData.verifiedBy,
          renewalStage: renewalData.renewalStage,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          renewalStage: "Renewal Pending",
        });
      }
    }
  }, [visible, mode, renewalData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        documentRef: values.documentRef,
        currentExpiryDate: values.currentExpiryDate ? values.currentExpiryDate.format(DATE_FORMAT) : "",
        applicationDate: values.applicationDate ? values.applicationDate.format(DATE_FORMAT) : "",
        applicationNumber: values.applicationNumber,
        feesPaid: values.feesPaid,
        paymentDate: values.paymentDate ? values.paymentDate.format(DATE_FORMAT) : "",
        inspectionDate: values.inspectionDate ? values.inspectionDate.format(DATE_FORMAT) : "",
        expectedCompletionDate: values.expectedCompletionDate ? values.expectedCompletionDate.format(DATE_FORMAT) : "",
        progressRemarks: values.progressRemarks,
        renewedCertificate: (values.renewedCertificate || []).map((file) => file.name).join(", "),
        newExpiryDate: values.newExpiryDate ? values.newExpiryDate.format(DATE_FORMAT) : "",
        verifiedBy: values.verifiedBy,
        renewalStage: values.renewalStage,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Renewal added successfully!"
          : "Renewal updated successfully!",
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
        return "Add Renewal";
      case "edit":
        return "Edit Renewal";
      case "view":
        return "View Renewal";
      default:
        return "Renewal";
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
              label="Renewal ID"
              name="renewalId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Compliance Document"
              name="documentRef"
              rules={[
                { required: true, message: "Please select compliance document" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select compliance document" size="middle" showSearch allowClear>
                {DOCUMENT_REF_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Current Expiry Date"
              name="currentExpiryDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select current expiry date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Application Date"
              name="applicationDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select application date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Application Number"
              name="applicationNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter application number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Fees Paid"
              name="feesPaid"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter fees paid"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Payment Date"
              name="paymentDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select payment date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Inspection Date"
              name="inspectionDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select inspection date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expected Completion Date"
              name="expectedCompletionDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select expected completion date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Progress Remarks"
              name="progressRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter progress remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Renewed Certificate"
              name="renewedCertificate"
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
              label="New Expiry Date"
              name="newExpiryDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select new expiry date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Renewal Verified By"
              name="verifiedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select renewal verified by" size="middle" showSearch allowClear>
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
              label="Renewal Stage"
              name="renewalStage"
              rules={[
                { required: true, message: "Please select renewal stage" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select renewal stage" size="middle" showSearch>
                {RENEWAL_STAGE_OPTIONS.map((item) => (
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

export default RenewalModal;
