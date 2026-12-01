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
const PURPOSE_OPTIONS = ["Repair","Rework","Job Work","Inspection"];
const ORIGIN_FACILITY_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office"];
const ORIGIN_DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const VENDOR_OPTIONS = ["Sharma Machine Works","Power Electricals","Om Spare Parts"];
const RESPONSIBLE_EMPLOYEE_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const APPROVER_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Sent","At Vendor","Partially Returned","Returned","Closed","Overdue"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const OutwardRegisterModal = ({
  visible,
  onClose,
  mode = "add",
  outwardData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && outwardData) {
        form.setFieldsValue({
          trackingId: outwardData.trackingId,
          materialName: outwardData.materialName,
          specifications: outwardData.specifications,
          quantity: outwardData.quantity,
          serialNumber: outwardData.serialNumber,
          photos: toFileList(outwardData.photos),
          purpose: outwardData.purpose,
          originFacility: outwardData.originFacility,
          originDepartment: outwardData.originDepartment,
          vendor: outwardData.vendor,
          responsibleEmployee: outwardData.responsibleEmployee,
          approver: outwardData.approver,
          challanNumber: outwardData.challanNumber,
          outwardDate: outwardData.outwardDate ? dayjs(outwardData.outwardDate) : undefined,
          expectedReturnDate: outwardData.expectedReturnDate ? dayjs(outwardData.expectedReturnDate) : undefined,
          estimatedCharges: outwardData.estimatedCharges,
          supportingDocs: toFileList(outwardData.supportingDocs),
          status: outwardData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Sent",
        });
      }
    }
  }, [visible, mode, outwardData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        materialName: values.materialName,
        specifications: values.specifications,
        quantity: values.quantity,
        serialNumber: values.serialNumber,
        photos: (values.photos || []).map((file) => file.name).join(", "),
        purpose: values.purpose,
        originFacility: values.originFacility,
        originDepartment: values.originDepartment,
        vendor: values.vendor,
        responsibleEmployee: values.responsibleEmployee,
        approver: values.approver,
        challanNumber: values.challanNumber,
        outwardDate: values.outwardDate ? values.outwardDate.format(DATE_FORMAT) : "",
        expectedReturnDate: values.expectedReturnDate ? values.expectedReturnDate.format(DATE_FORMAT) : "",
        estimatedCharges: values.estimatedCharges,
        supportingDocs: (values.supportingDocs || []).map((file) => file.name).join(", "),
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Outward added successfully!"
          : "Outward updated successfully!",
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
        return "Add Outward";
      case "edit":
        return "Edit Outward";
      case "view":
        return "View Outward";
      default:
        return "Outward";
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
              label="Tracking ID"
              name="trackingId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Material / Part Name"
              name="materialName"
              rules={[
                { required: true, message: "Please enter material / part name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter material / part name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Specifications"
              name="specifications"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter specifications" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Quantity"
              name="quantity"
              rules={[
                { required: true, message: "Please enter quantity" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Serial Number"
              name="serialNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter serial number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Photographs"
              name="photos"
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
              label="Purpose"
              name="purpose"
              rules={[
                { required: true, message: "Please select purpose" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select purpose" size="middle" showSearch allowClear>
                {PURPOSE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Origin Facility"
              name="originFacility"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select origin facility" size="middle" showSearch allowClear>
                {ORIGIN_FACILITY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Origin Department"
              name="originDepartment"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select origin department" size="middle" showSearch allowClear>
                {ORIGIN_DEPARTMENT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Vendor / Service Provider"
              name="vendor"
              rules={[
                { required: true, message: "Please select vendor / service provider" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select vendor / service provider" size="middle" showSearch allowClear>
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
              label="Approver"
              name="approver"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select approver" size="middle" showSearch allowClear>
                {APPROVER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Challan / Gate Pass No."
              name="challanNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter challan / gate pass no." size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Outward Date"
              name="outwardDate"
              rules={[
                { required: true, message: "Please select outward date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select outward date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expected Return Date"
              name="expectedReturnDate"
              rules={[
                { required: true, message: "Please select expected return date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select expected return date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Estimated Charges"
              name="estimatedCharges"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter estimated charges"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Supporting Documents"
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

export default OutwardRegisterModal;
