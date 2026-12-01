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
const EXPENSE_CATEGORY_OPTIONS = ["Diesel","Toll","Freight","Driver Expenses","Transporter Bills","Other Expenses"];
const TRIP_REF_OPTIONS = ["TRIP-0001","TRIP-0002","TRIP-0003","TRIP-0004"];
const VEHICLE_NUMBER_OPTIONS = ["UP16 AB 1234","HR26 CD 5678","DL01 EF 9012","MH12 GH 3456"];
const TRANSPORTER_OPTIONS = ["Shree Ram Transport","Gati Roadways","VRL Logistics"];
const CUSTOMER_OPTIONS = ["Reliance Retail Ltd","Big Bazaar","Hindustan Unilever","ITC Ltd"];
const DUPLICATE_CHECK_OPTIONS = ["Not Duplicate","Possible Duplicate"];
const SUBMITTED_BY_OPTIONS = ["Rahul Sharma","Amit Kumar","Neha Singh","Suresh Yadav","Vikas Gupta","Pooja Mishra","Karan Mehta"];
const APPROVED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Submitted","Approved","Rejected","Correction Required"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const TransportExpenseModal = ({
  visible,
  onClose,
  mode = "add",
  expenseData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && expenseData) {
        form.setFieldsValue({
          expenseId: expenseData.expenseId,
          expenseDate: expenseData.expenseDate ? dayjs(expenseData.expenseDate) : undefined,
          expenseCategory: expenseData.expenseCategory,
          tripRef: expenseData.tripRef,
          vehicleNumber: expenseData.vehicleNumber,
          transporter: expenseData.transporter,
          customer: expenseData.customer,
          billNumber: expenseData.billNumber,
          estimatedAmount: expenseData.estimatedAmount,
          actualAmount: expenseData.actualAmount,
          billAttachment: toFileList(expenseData.billAttachment),
          duplicateCheck: expenseData.duplicateCheck,
          submittedBy: expenseData.submittedBy,
          approvedBy: expenseData.approvedBy,
          rejectionRemarks: expenseData.rejectionRemarks,
          status: expenseData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Submitted",
        });
      }
    }
  }, [visible, mode, expenseData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        expenseDate: values.expenseDate ? values.expenseDate.format(DATE_FORMAT) : "",
        expenseCategory: values.expenseCategory,
        tripRef: values.tripRef,
        vehicleNumber: values.vehicleNumber,
        transporter: values.transporter,
        customer: values.customer,
        billNumber: values.billNumber,
        estimatedAmount: values.estimatedAmount,
        actualAmount: values.actualAmount,
        billAttachment: (values.billAttachment || []).map((file) => file.name).join(", "),
        duplicateCheck: values.duplicateCheck,
        submittedBy: values.submittedBy,
        approvedBy: values.approvedBy,
        rejectionRemarks: values.rejectionRemarks,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Expense added successfully!"
          : "Expense updated successfully!",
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
        return "Add Expense";
      case "edit":
        return "Edit Expense";
      case "view":
        return "View Expense";
      default:
        return "Expense";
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
              label="Expense ID"
              name="expenseId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expense Date"
              name="expenseDate"
              rules={[
                { required: true, message: "Please select expense date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select expense date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Expense Category"
              name="expenseCategory"
              rules={[
                { required: true, message: "Please select expense category" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select expense category" size="middle" showSearch allowClear>
                {EXPENSE_CATEGORY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Trip ID"
              name="tripRef"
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
              label="Vehicle"
              name="vehicleNumber"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select vehicle" size="middle" showSearch allowClear>
                {VEHICLE_NUMBER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Transporter"
              name="transporter"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select transporter" size="middle" showSearch allowClear>
                {TRANSPORTER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Customer (Cost Allocation)"
              name="customer"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select customer (cost allocation)" size="middle" showSearch allowClear>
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
              label="Bill / Receipt Number"
              name="billNumber"
              rules={[
                { required: true, message: "Please enter bill / receipt number" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter bill / receipt number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Estimated Amount"
              name="estimatedAmount"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter estimated amount"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Actual Amount"
              name="actualAmount"
              rules={[
                { required: true, message: "Please enter actual amount" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter actual amount"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Bill / Receipt Attachment"
              name="billAttachment"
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
              label="Duplicate Bill Check"
              name="duplicateCheck"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select duplicate bill check" size="middle" showSearch allowClear>
                {DUPLICATE_CHECK_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Submitted By"
              name="submittedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select submitted by" size="middle" showSearch allowClear>
                {SUBMITTED_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approved By"
              name="approvedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select approved by" size="middle" showSearch allowClear>
                {APPROVED_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Rejection / Correction Remarks"
              name="rejectionRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter rejection / correction remarks" />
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

export default TransportExpenseModal;
