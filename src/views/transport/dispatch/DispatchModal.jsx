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
  Divider,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_FORMAT = "YYYY-MM-DD";
const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm";

// ========== DROPDOWN OPTIONS (dummy) ==========
const CUSTOMER_OPTIONS = ["Reliance Retail Ltd","Big Bazaar","Hindustan Unilever","ITC Ltd"];
const UNIT_OPTIONS = ["KG","TON","PCS","LTR","BOX","MTR"];
const VEHICLE_NUMBER_OPTIONS = ["UP16 AB 1234","HR26 CD 5678","DL01 EF 9012","MH12 GH 3456"];
const DRIVER_NAME_OPTIONS = ["Ramesh Yadav","Mohan Lal","Sanjay Kumar","Pappu Singh"];
const TRANSPORTER_OPTIONS = ["Shree Ram Transport","Gati Roadways","VRL Logistics"];
const VERIFIED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const RELEASED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const STATUS_OPTIONS = ["Pending","Released","Completed","Cancelled"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const DispatchModal = ({
  visible,
  onClose,
  mode = "add",
  dispatchData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && dispatchData) {
        form.setFieldsValue({
          dispatchId: dispatchData.dispatchId,
          orderNumber: dispatchData.orderNumber,
          orderDate: dispatchData.orderDate ? dayjs(dispatchData.orderDate) : undefined,
          customer: dispatchData.customer,
          materialDescription: dispatchData.materialDescription,
          quantity: dispatchData.quantity,
          unit: dispatchData.unit,
          weightKg: dispatchData.weightKg,
          destination: dispatchData.destination,
          deliverySchedule: dispatchData.deliverySchedule ? dayjs(dispatchData.deliverySchedule) : undefined,
          vehicleNumber: dispatchData.vehicleNumber,
          driverName: dispatchData.driverName,
          transporter: dispatchData.transporter,
          plannedDispatchTime: dispatchData.plannedDispatchTime ? dayjs(dispatchData.plannedDispatchTime) : undefined,
          actualDispatchTime: dispatchData.actualDispatchTime ? dayjs(dispatchData.actualDispatchTime) : undefined,
          invoiceNumber: dispatchData.invoiceNumber,
          invoiceFile: toFileList(dispatchData.invoiceFile),
          challanNumber: dispatchData.challanNumber,
          challanFile: toFileList(dispatchData.challanFile),
          ewayBillNumber: dispatchData.ewayBillNumber,
          ewayBillFile: toFileList(dispatchData.ewayBillFile),
          verifiedBy: dispatchData.verifiedBy,
          releasedBy: dispatchData.releasedBy,
          status: dispatchData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Pending",
        });
      }
    }
  }, [visible, mode, dispatchData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        orderNumber: values.orderNumber,
        orderDate: values.orderDate ? values.orderDate.format(DATE_FORMAT) : "",
        customer: values.customer,
        materialDescription: values.materialDescription,
        quantity: values.quantity,
        unit: values.unit,
        weightKg: values.weightKg,
        destination: values.destination,
        deliverySchedule: values.deliverySchedule ? values.deliverySchedule.format(DATE_FORMAT) : "",
        vehicleNumber: values.vehicleNumber,
        driverName: values.driverName,
        transporter: values.transporter,
        plannedDispatchTime: values.plannedDispatchTime ? values.plannedDispatchTime.format(DATE_TIME_FORMAT) : "",
        actualDispatchTime: values.actualDispatchTime ? values.actualDispatchTime.format(DATE_TIME_FORMAT) : "",
        invoiceNumber: values.invoiceNumber,
        invoiceFile: (values.invoiceFile || []).map((file) => file.name).join(", "),
        challanNumber: values.challanNumber,
        challanFile: (values.challanFile || []).map((file) => file.name).join(", "),
        ewayBillNumber: values.ewayBillNumber,
        ewayBillFile: (values.ewayBillFile || []).map((file) => file.name).join(", "),
        verifiedBy: values.verifiedBy,
        releasedBy: values.releasedBy,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Dispatch added successfully!"
          : "Dispatch updated successfully!",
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
        return "Add Dispatch";
      case "edit":
        return "Edit Dispatch";
      case "view":
        return "View Dispatch";
      default:
        return "Dispatch";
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
              label="Dispatch ID"
              name="dispatchId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Order Number"
              name="orderNumber"
              rules={[
                { required: true, message: "Please enter order number" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter order number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Order Date"
              name="orderDate"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select order date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Customer"
              name="customer"
              rules={[
                { required: true, message: "Please select customer" },
              ]}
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

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Material Description"
              name="materialDescription"
              rules={[
                { required: true, message: "Please enter material description" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter material description" />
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
              label="Weight (KG)"
              name="weightKg"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter weight (kg)"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Destination"
              name="destination"
              rules={[
                { required: true, message: "Please enter destination" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter destination" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Delivery Schedule"
              name="deliverySchedule"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select delivery schedule"
                style={{ width: "100%" }}
                size="middle"
              />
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
              label="Driver"
              name="driverName"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select driver" size="middle" showSearch allowClear>
                {DRIVER_NAME_OPTIONS.map((item) => (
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
              label="Planned Dispatch Time"
              name="plannedDispatchTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select planned dispatch time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Actual Dispatch Time"
              name="actualDispatchTime"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                showTime={{ format: "HH:mm" }}
                format={DATE_TIME_FORMAT}
                placeholder="Select actual dispatch time"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Divider orientation="left" style={{ margin: "4px 0 12px", fontSize: 13 }}>
              Documents
            </Divider>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Invoice Number"
              name="invoiceNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter invoice number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Invoice"
              name="invoiceFile"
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
              label="Delivery Challan Number"
              name="challanNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter delivery challan number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Delivery Challan"
              name="challanFile"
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
              label="E-Way Bill Number"
              name="ewayBillNumber"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter e-way bill number" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="E-Way Bill"
              name="ewayBillFile"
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
              label="Dispatch Verified By"
              name="verifiedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select dispatch verified by" size="middle" showSearch allowClear>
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
              label="Release Authorised By"
              name="releasedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select release authorised by" size="middle" showSearch allowClear>
                {RELEASED_BY_OPTIONS.map((item) => (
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

export default DispatchModal;
