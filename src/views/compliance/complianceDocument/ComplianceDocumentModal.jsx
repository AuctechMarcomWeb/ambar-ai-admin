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
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const CATEGORY_OPTIONS = ["Vehicle Insurance","RC","Fitness Certificate","Permit","PUC","Factory Licence","Fire NOC","Building Certificate","Machinery Inspection Certificate","Insurance Policy"];
const RELATED_TO_OPTIONS = ["Company","Facility","Vehicle","Asset","Location"];
const RESPONSIBLE_EMPLOYEE_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const REPORTING_SENIOR_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const DESIGNATED_DIRECTORS_OPTIONS = ["Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Valid","Expiring Soon","Expired","Renewal In Progress"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const ComplianceDocumentModal = ({
  visible,
  onClose,
  mode = "add",
  documentData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && documentData) {
        form.setFieldsValue({
          documentId: documentData.documentId,
          category: documentData.category,
          documentName: documentData.documentName,
          documentNumber: documentData.documentNumber,
          issuingAuthority: documentData.issuingAuthority,
          issueDate: documentData.issueDate ? dayjs(documentData.issueDate) : undefined,
          expiryDate: documentData.expiryDate ? dayjs(documentData.expiryDate) : undefined,
          remainingValidity: documentData.remainingValidity,
          relatedTo: documentData.relatedTo,
          relatedRecord: documentData.relatedRecord,
          responsibleEmployee: documentData.responsibleEmployee,
          reportingSenior: documentData.reportingSenior,
          designatedDirectors: documentData.designatedDirectors,
          certificate: toFileList(documentData.certificate),
          supportingDocs: toFileList(documentData.supportingDocs),
          status: documentData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Valid",
        });
      }
    }
  }, [visible, mode, documentData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        category: values.category,
        documentName: values.documentName,
        documentNumber: values.documentNumber,
        issuingAuthority: values.issuingAuthority,
        issueDate: values.issueDate ? values.issueDate.format(DATE_FORMAT) : "",
        expiryDate: values.expiryDate ? values.expiryDate.format(DATE_FORMAT) : "",
        relatedTo: values.relatedTo,
        relatedRecord: values.relatedRecord,
        responsibleEmployee: values.responsibleEmployee,
        reportingSenior: values.reportingSenior,
        designatedDirectors: values.designatedDirectors || [],
        certificate: (values.certificate || []).map((file) => file.name).join(", "),
        supportingDocs: (values.supportingDocs || []).map((file) => file.name).join(", "),
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Document added successfully!"
          : "Document updated successfully!",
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
        return "Add Document";
      case "edit":
        return "Edit Document";
      case "view":
        return "View Document";
      default:
        return "Document";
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
              label="Document ID"
              name="documentId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Category"
              name="category"
              rules={[
                { required: true, message: "Please select category" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select category" size="middle" showSearch allowClear>
                {CATEGORY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Document Name"
              name="documentName"
              rules={[
                { required: true, message: "Please enter document name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter document name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Document Number"
              name="documentNumber"
              rules={[
                { required: true, message: "Please enter document number" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter document number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Issuing Authority"
              name="issuingAuthority"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter issuing authority" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Issue Date"
              name="issueDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select issue date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expiry / Due Date"
              name="expiryDate"
              rules={[
                { required: true, message: "Please select expiry / due date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select expiry / due date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Remaining Validity (Days)"
              name="remainingValidity"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Related To"
              name="relatedTo"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select related to" size="middle" showSearch allowClear>
                {RELATED_TO_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Related Record"
              name="relatedRecord"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter related record" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Responsible Employee"
              name="responsibleEmployee"
              rules={[
                { required: true, message: "Please select responsible employee" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select responsible employee" size="middle" showSearch allowClear>
                {RESPONSIBLE_EMPLOYEE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Reporting Senior"
              name="reportingSenior"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select reporting senior" size="middle" showSearch allowClear>
                {REPORTING_SENIOR_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Designated Directors"
              name="designatedDirectors"
              style={{ marginBottom: 14 }}
            >
              <Select
                mode="multiple"
                placeholder="Select designated directors"
                size="middle"
                allowClear
              >
                {DESIGNATED_DIRECTORS_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Certificate"
              name="certificate"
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
              label="Supporting Attachments"
              name="supportingDocs"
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

export default ComplianceDocumentModal;
