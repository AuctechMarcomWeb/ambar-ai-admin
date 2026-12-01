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
const REQUEST_TYPE_OPTIONS = ["Maintenance","Service","Material"];
const LINKED_ASSET_OPTIONS = ["CNC Machine (CNC-01)","Diesel Generator 250 KVA (DG-01)","Printing Machine (PRN-02)","Corrugation Machine (CRG-01)"];
const DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const LOCATION_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office"];
const UNIT_OPTIONS = ["KG","TON","PCS","LTR","BOX","MTR"];
const URGENCY_OPTIONS = ["Normal","Urgent","Emergency"];
const REQUESTED_BY_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const APPROVING_SENIOR_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STOCK_AVAILABILITY_OPTIONS = ["Not Checked","Available","Partially Available","Not Available"];
const ASSIGNED_TO_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const STAGE_OPTIONS = ["Raised","Stock Checked","Technical Verification","Approved","Rejected","Clarification Required","Emergency Approved"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const PurchaseRequestModal = ({
  visible,
  onClose,
  mode = "add",
  requestData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && requestData) {
        form.setFieldsValue({
          requestId: requestData.requestId,
          requestType: requestData.requestType,
          linkedAsset: requestData.linkedAsset,
          department: requestData.department,
          location: requestData.location,
          itemSpecification: requestData.itemSpecification,
          quantity: requestData.quantity,
          unit: requestData.unit,
          urgency: requestData.urgency,
          reason: requestData.reason,
          requiredDate: requestData.requiredDate ? dayjs(requestData.requiredDate) : undefined,
          attachments: toFileList(requestData.attachments),
          requestedBy: requestData.requestedBy,
          approvingSenior: requestData.approvingSenior,
          stockAvailability: requestData.stockAvailability,
          technicalVerification: requestData.technicalVerification,
          assignedTo: requestData.assignedTo,
          targetActionDate: requestData.targetActionDate ? dayjs(requestData.targetActionDate) : undefined,
          stage: requestData.stage,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          stage: "Raised",
        });
      }
    }
  }, [visible, mode, requestData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        requestType: values.requestType,
        linkedAsset: values.linkedAsset,
        department: values.department,
        location: values.location,
        itemSpecification: values.itemSpecification,
        quantity: values.quantity,
        unit: values.unit,
        urgency: values.urgency,
        reason: values.reason,
        requiredDate: values.requiredDate ? values.requiredDate.format(DATE_FORMAT) : "",
        attachments: (values.attachments || []).map((file) => file.name).join(", "),
        requestedBy: values.requestedBy,
        approvingSenior: values.approvingSenior,
        stockAvailability: values.stockAvailability,
        technicalVerification: values.technicalVerification,
        assignedTo: values.assignedTo,
        targetActionDate: values.targetActionDate ? values.targetActionDate.format(DATE_FORMAT) : "",
        stage: values.stage,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Request added successfully!"
          : "Request updated successfully!",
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
        return "Add Request";
      case "edit":
        return "Edit Request";
      case "view":
        return "View Request";
      default:
        return "Request";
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
              label="Request ID"
              name="requestId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Request Type"
              name="requestType"
              rules={[
                { required: true, message: "Please select request type" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select request type" size="middle" showSearch allowClear>
                {REQUEST_TYPE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Machine / Asset"
              name="linkedAsset"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select machine / asset" size="middle" showSearch allowClear>
                {LINKED_ASSET_OPTIONS.map((item) => (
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
              rules={[
                { required: true, message: "Please select department" },
              ]}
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

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Location"
              name="location"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select location" size="middle" showSearch allowClear>
                {LOCATION_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Item / Specification"
              name="itemSpecification"
              rules={[
                { required: true, message: "Please enter item / specification" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter item / specification" />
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
              label="Unit"
              name="unit"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select unit" size="middle" showSearch allowClear>
                {UNIT_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Urgency"
              name="urgency"
              rules={[
                { required: true, message: "Please select urgency" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select urgency" size="middle" showSearch allowClear>
                {URGENCY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Reason"
              name="reason"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter reason" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Required Date"
              name="requiredDate"
              rules={[
                { required: true, message: "Please select required date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select required date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Photographs / Drawings / Documents"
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

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Requested By"
              name="requestedBy"
              rules={[
                { required: true, message: "Please select requested by" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select requested by" size="middle" showSearch allowClear>
                {REQUESTED_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approving Senior"
              name="approvingSenior"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select approving senior" size="middle" showSearch allowClear>
                {APPROVING_SENIOR_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Stock Availability Check"
              name="stockAvailability"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select stock availability check" size="middle" showSearch allowClear>
                {STOCK_AVAILABILITY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="HOD Technical Verification Remarks"
              name="technicalVerification"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter hod technical verification remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Assigned To"
              name="assignedTo"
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
              label="Target Action Date"
              name="targetActionDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select target action date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Stage"
              name="stage"
              rules={[
                { required: true, message: "Please select stage" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select stage" size="middle" showSearch>
                {STAGE_OPTIONS.map((item) => (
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

export default PurchaseRequestModal;
