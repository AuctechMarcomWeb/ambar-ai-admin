import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin, Divider } from "antd";

const { Option } = Select;
export const TRANSPORTER_TYPES = ["Own", "Rental", "Private"];
const { TextArea } = Input;

const TransporterModal = ({ visible, onClose, mode = "add", transporterData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && transporterData) {
      form.setFieldsValue({
        transporterName:  transporterData.transporterName,
        contactPerson:    transporterData.contactPerson,
        mobileNumber:     transporterData.mobileNumber,
        email:            transporterData.email,
        gstNumber:        transporterData.gstNumber,
        panNumber:        transporterData.panNumber,
        address:          transporterData.address,
        serviceArea:      transporterData.serviceArea,
        transporterType:  transporterData.transporterType || undefined,
        bankName:         transporterData.bankName,
        accountNumber:    transporterData.accountNumber,
        ifscCode:         transporterData.ifscCode,
        branchName:       transporterData.branchName,
        status:           transporterData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, transporterData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        const payload = {
          transporterName:  values.transporterName.trim(),
          contactPerson:    values.contactPerson || null,
          mobileNumber:     values.mobileNumber.trim(),
          email:            values.email || null,
          gstNumber:        values.gstNumber || null,
          panNumber:        values.panNumber || null,
          address:          values.address || null,
          serviceArea:      values.serviceArea || null,
          transporterType:  values.transporterType || null,
          bankName:         values.bankName || null,
          accountNumber:    values.accountNumber || null,
          ifscCode:         values.ifscCode || null,
          branchName:       values.branchName || null,
          status:           values.status,
        };
        await onSave(payload, mode, null);
      } else {
        const ex = transporterData;
        const updatePayload = {};
        const s = (v) => v || null;

        if (values.transporterName.trim() !== ex.transporterName) updatePayload.transporterName = values.transporterName.trim();
        if (s(values.contactPerson) !== s(ex.contactPerson))   updatePayload.contactPerson   = s(values.contactPerson);
        if (values.mobileNumber.trim() !== ex.mobileNumber)    updatePayload.mobileNumber    = values.mobileNumber.trim();
        if (s(values.email)         !== s(ex.email))           updatePayload.email           = s(values.email);
        if (s(values.gstNumber)     !== s(ex.gstNumber))       updatePayload.gstNumber       = s(values.gstNumber);
        if (s(values.panNumber)     !== s(ex.panNumber))       updatePayload.panNumber       = s(values.panNumber);
        if (s(values.address)       !== s(ex.address))         updatePayload.address         = s(values.address);
        if (s(values.serviceArea)   !== s(ex.serviceArea))     updatePayload.serviceArea     = s(values.serviceArea);
        if (s(values.transporterType) !== s(ex.transporterType)) updatePayload.transporterType = s(values.transporterType);
        if (s(values.bankName)      !== s(ex.bankName))        updatePayload.bankName        = s(values.bankName);
        if (s(values.accountNumber) !== s(ex.accountNumber))   updatePayload.accountNumber   = s(values.accountNumber);
        if (s(values.ifscCode)      !== s(ex.ifscCode))        updatePayload.ifscCode        = s(values.ifscCode);
        if (s(values.branchName)    !== s(ex.branchName))      updatePayload.branchName      = s(values.branchName);

        const statusChanged = values.status !== ex.status;
        await onSave({ updatePayload, statusPayload: statusChanged ? values.status : null }, mode, ex.id);
      }

      form.resetFields();
      onClose();
    } catch (err) {
      // shown in parent
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => { form.resetFields(); onClose(); };
  const isView = mode === "view";
  const title = { add: "Add Transporter", edit: "Edit Transporter", view: "View Transporter" }[mode] || "Transporter";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={800}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "70vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            <Col xs={24} md={12}>
              <Form.Item label="Transporter Name" name="transporterName"
                rules={[{ required: true, message: "Transporter name is required" }, { min: 2 }, { max: 200 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter transporter name" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Contact Person" name="contactPerson" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter contact person" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Mobile Number" name="mobileNumber"
                rules={[{ required: true, message: "Mobile number is required" }, { pattern: /^\+?\d{7,15}$/, message: "Enter a valid mobile number" }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. 9876543210" size="middle" maxLength={15} />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Email" name="email"
                rules={[{ type: "email", message: "Enter a valid email" }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter email" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="GST Number" name="gstNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter GST number" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="PAN Number" name="panNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter PAN number" size="middle" style={{ textTransform: "uppercase" }} />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Address" name="address" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Enter address" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Service Area" name="serviceArea" style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. North India, Pan India" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Transporter Type" name="transporterType"
                rules={[{ required: true, message: "Transporter type is required" }]}
                style={{ marginBottom: 14 }}>
                <Select placeholder="Select transporter type" size="middle">
                  {TRANSPORTER_TYPES.map((t) => <Option key={t} value={t}>{t}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Status" name="status"
                rules={[{ required: true, message: "Status is required" }]}
                style={{ marginBottom: 14 }}>
                <Select size="middle">
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </Form.Item>
            </Col>

            {/* Bank Details */}
            <Col xs={24}>
              <Divider orientation="left" style={{ margin: "4px 0 12px", fontSize: 13 }}>Bank Details</Divider>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Bank Name" name="bankName" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter bank name" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Account Number" name="accountNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter account number" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="IFSC Code" name="ifscCode" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter IFSC code" size="middle" style={{ textTransform: "uppercase" }} />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Branch Name" name="branchName" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter branch name" size="middle" />
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default TransporterModal;
