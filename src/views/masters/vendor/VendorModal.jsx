import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin, Divider } from "antd";

const { Option } = Select;
const { TextArea } = Input;

const VENDOR_TYPE_OPTIONS = ["Machine Repair","Maintenance Service","Spare Parts Supplier","Civil Contractor","Electrical Service","IT Service","Housekeeping","Logistics","Other"];
const SERVICE_CATEGORY_OPTIONS = ["Electrical","Mechanical","Civil","IT","Housekeeping","Logistics","Production","Utility","Other"];
const PAYMENT_TERMS_OPTIONS = ["Advance","Net 15 Days","Net 30 Days","Net 45 Days","On Delivery"];

const VendorModal = ({ visible, onClose, mode = "add", vendorData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && vendorData) {
      form.setFieldsValue({
        vendorName:      vendorData.vendorName,
        vendorType:      vendorData.vendorType,
        serviceCategory: vendorData.serviceCategory,
        contactPerson:   vendorData.contactPerson,
        mobileNumber:    vendorData.mobileNumber,
        email:           vendorData.email,
        gstNumber:       vendorData.gstNumber,
        panNumber:       vendorData.panNumber,
        address:         vendorData.address,
        bankName:        vendorData.bankName,
        accountNumber:   vendorData.accountNumber,
        ifscCode:        vendorData.ifscCode,
        branchName:      vendorData.branchName,
        paymentTerms:    vendorData.paymentTerms,
        status:          vendorData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, vendorData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        const payload = {
          vendorName:      values.vendorName.trim(),
          vendorType:      values.vendorType,
          serviceCategory: values.serviceCategory || null,
          contactPerson:   values.contactPerson || null,
          mobileNumber:    values.mobileNumber.trim(),
          email:           values.email || null,
          gstNumber:       values.gstNumber || null,
          panNumber:       values.panNumber || null,
          address:         values.address || null,
          bankName:        values.bankName || null,
          accountNumber:   values.accountNumber || null,
          ifscCode:        values.ifscCode || null,
          branchName:      values.branchName || null,
          paymentTerms:    values.paymentTerms || null,
          status:          values.status,
        };
        await onSave(payload, mode, null);
      } else {
        const ex = vendorData;
        const updatePayload = {};
        const s = (v) => v || null;

        if (values.vendorName.trim()    !== ex.vendorName)        updatePayload.vendorName      = values.vendorName.trim();
        if (values.vendorType           !== ex.vendorType)         updatePayload.vendorType      = values.vendorType;
        if (s(values.serviceCategory)   !== s(ex.serviceCategory)) updatePayload.serviceCategory = s(values.serviceCategory);
        if (s(values.contactPerson)     !== s(ex.contactPerson))   updatePayload.contactPerson   = s(values.contactPerson);
        if (values.mobileNumber.trim()  !== ex.mobileNumber)       updatePayload.mobileNumber    = values.mobileNumber.trim();
        if (s(values.email)             !== s(ex.email))           updatePayload.email           = s(values.email);
        if (s(values.gstNumber)         !== s(ex.gstNumber))       updatePayload.gstNumber       = s(values.gstNumber);
        if (s(values.panNumber)         !== s(ex.panNumber))       updatePayload.panNumber       = s(values.panNumber);
        if (s(values.address)           !== s(ex.address))         updatePayload.address         = s(values.address);
        if (s(values.bankName)          !== s(ex.bankName))        updatePayload.bankName        = s(values.bankName);
        if (s(values.accountNumber)     !== s(ex.accountNumber))   updatePayload.accountNumber   = s(values.accountNumber);
        if (s(values.ifscCode)          !== s(ex.ifscCode))        updatePayload.ifscCode        = s(values.ifscCode);
        if (s(values.branchName)        !== s(ex.branchName))      updatePayload.branchName      = s(values.branchName);
        if (s(values.paymentTerms)      !== s(ex.paymentTerms))    updatePayload.paymentTerms    = s(values.paymentTerms);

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
  const title = { add: "Add Vendor", edit: "Edit Vendor", view: "View Vendor" }[mode] || "Vendor";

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
              <Form.Item label="Vendor Name" name="vendorName"
                rules={[{ required: true, message: "Vendor name is required" }, { min: 2 }, { max: 200 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter vendor name" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Vendor Type" name="vendorType"
                rules={[{ required: true, message: "Vendor type is required" }]}
                style={{ marginBottom: 14 }}>
                <Select placeholder="Select vendor type" size="middle" showSearch allowClear>
                  {VENDOR_TYPE_OPTIONS.map((t) => <Option key={t} value={t}>{t}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Service Category" name="serviceCategory" style={{ marginBottom: 14 }}>
                <Select placeholder="Select service category" size="middle" showSearch allowClear>
                  {SERVICE_CATEGORY_OPTIONS.map((s) => <Option key={s} value={s}>{s}</Option>)}
                </Select>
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
              <Form.Item label="Payment Terms" name="paymentTerms" style={{ marginBottom: 14 }}>
                <Select placeholder="Select payment terms" size="middle" allowClear>
                  {PAYMENT_TERMS_OPTIONS.map((p) => <Option key={p} value={p}>{p}</Option>)}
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

export default VendorModal;
