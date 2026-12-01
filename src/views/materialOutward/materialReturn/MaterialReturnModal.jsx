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
  Radio,
} from "antd";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_FORMAT = "YYYY-MM-DD";

// ========== DROPDOWN OPTIONS (dummy) ==========
const OUTWARD_REF_OPTIONS = ["MO-0001","MO-0002","MO-0003"];
const CONDITION_OPTIONS = ["Good","Repaired","Damaged","Not Repaired"];
const RECEIVED_BY_OPTIONS = ["Rahul Sharma","Neha Singh","Rajesh Agarwal","Sunita Agarwal","Manoj Jain"];
const QUANTITY_RECONCILED_OPTIONS = ["Yes","No"];
const INSPECTION_RESULT_OPTIONS = ["Pending Inspection","Accepted","Rejected","Repeat Repair"];

const MaterialReturnModal = ({
  visible,
  onClose,
  mode = "add",
  returnData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && returnData) {
        form.setFieldsValue({
          returnId: returnData.returnId,
          outwardRef: returnData.outwardRef,
          actualReturnDate: returnData.actualReturnDate ? dayjs(returnData.actualReturnDate) : undefined,
          sentQuantity: returnData.sentQuantity,
          returnedQuantity: returnData.returnedQuantity,
          condition: returnData.condition,
          inspectionRemarks: returnData.inspectionRemarks,
          receivedBy: returnData.receivedBy,
          quantityReconciled: returnData.quantityReconciled,
          closureRemarks: returnData.closureRemarks,
          inspectionResult: returnData.inspectionResult,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          inspectionResult: "Pending Inspection",
        });
      }
    }
  }, [visible, mode, returnData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        outwardRef: values.outwardRef,
        actualReturnDate: values.actualReturnDate ? values.actualReturnDate.format(DATE_FORMAT) : "",
        sentQuantity: values.sentQuantity,
        returnedQuantity: values.returnedQuantity,
        condition: values.condition,
        inspectionRemarks: values.inspectionRemarks,
        receivedBy: values.receivedBy,
        quantityReconciled: values.quantityReconciled,
        closureRemarks: values.closureRemarks,
        inspectionResult: values.inspectionResult,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Return added successfully!"
          : "Return updated successfully!",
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
        return "Add Return";
      case "edit":
        return "Edit Return";
      case "view":
        return "View Return";
      default:
        return "Return";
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
              label="Return ID"
              name="returnId"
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
              label="Actual Return Date"
              name="actualReturnDate"
              rules={[
                { required: true, message: "Please select actual return date" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select actual return date"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Sent Quantity"
              name="sentQuantity"
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter sent quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Returned Quantity"
              name="returnedQuantity"
              rules={[
                { required: true, message: "Please enter returned quantity" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <InputNumber
                min={0}
                placeholder="Enter returned quantity"
                style={{ width: "100%" }}
                size="middle"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Condition"
              name="condition"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select condition" size="middle" showSearch allowClear>
                {CONDITION_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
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

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Receiving Verified By"
              name="receivedBy"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select receiving verified by" size="middle" showSearch allowClear>
                {RECEIVED_BY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Quantity Reconciled"
              name="quantityReconciled"
              style={{ marginBottom: 14 }}
            >
              <Radio.Group>
                {QUANTITY_RECONCILED_OPTIONS.map((item) => (
                  <Radio key={item} value={item}>
                    {item}
                  </Radio>
                ))}
              </Radio.Group>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Closure Remarks"
              name="closureRemarks"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter closure remarks" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Inspection Result"
              name="inspectionResult"
              rules={[
                { required: true, message: "Please select inspection result" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select inspection result" size="middle" showSearch>
                {INSPECTION_RESULT_OPTIONS.map((item) => (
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

export default MaterialReturnModal;
