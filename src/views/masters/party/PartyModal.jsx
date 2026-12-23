import React, { useEffect, useState } from "react";
import { Modal, Form, Input, InputNumber, Select, Row, Col, Spin } from "antd";

const { Option } = Select;
const { TextArea } = Input;

const STATE_OPTIONS = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Delhi","Goa",
  "Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala",
  "Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland",
  "Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura",
  "Uttar Pradesh","Uttarakhand","West Bengal",
];

// Travel time = whole hours from the factory (0–24), stored as text ("4").
// Older "HH:mm" values are read as hours (minutes rounded).
const MAX_TRAVEL_HOURS = 24;
const toTravelHours = (v) => {
  const t = String(v ?? "").trim();
  const m = t.match(/^(\d{1,2}):(\d{2})$/);
  if (m) return Math.min(MAX_TRAVEL_HOURS, Math.round(Number(m[1]) + Number(m[2]) / 60));
  return /^\d+$/.test(t) ? Math.min(MAX_TRAVEL_HOURS, Number(t)) : null;
};
const fromTravelHours = (h) => (h == null || h === "" ? null : String(h));

const PartyModal = ({ visible, onClose, mode = "add", partyData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && partyData) {
      form.setFieldsValue({
        partyName:       partyData.partyName,
        contactPerson:   partyData.contactPerson,
        mobileNumber:    partyData.mobileNumber,
        email:           partyData.email,
        gstNumber:       partyData.gstNumber,
        panNumber:       partyData.panNumber,
        distance:        partyData.distance,
        travelTime:      toTravelHours(partyData.travelTime),
        billingAddress:  partyData.billingAddress,
        shippingAddress: partyData.shippingAddress,
        state:           partyData.state,
        city:            partyData.city,
        pincode:         partyData.pincode,
        status:          partyData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, partyData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        const payload = {
          partyName:       values.partyName.trim(),
          contactPerson:   values.contactPerson || null,
          mobileNumber:    values.mobileNumber.trim(),
          email:           values.email || null,
          gstNumber:       values.gstNumber || null,
          panNumber:       values.panNumber || null,
          distance:        values.distance || null,
          travelTime:      fromTravelHours(values.travelTime),
          billingAddress:  values.billingAddress || null,
          shippingAddress: values.shippingAddress || null,
          state:           values.state || null,
          city:            values.city || null,
          pincode:         values.pincode ? String(values.pincode) : null,
          status:          values.status,
        };
        await onSave(payload, mode, null);
      } else {
        const existing = partyData;
        const updatePayload = {};

        if (values.partyName.trim()         !== existing.partyName)       updatePayload.partyName       = values.partyName.trim();
        if ((values.contactPerson || null)   !== (existing.contactPerson || null))   updatePayload.contactPerson   = values.contactPerson || null;
        if (values.mobileNumber.trim()       !== existing.mobileNumber)    updatePayload.mobileNumber    = values.mobileNumber.trim();
        if ((values.email || null)           !== (existing.email || null))           updatePayload.email           = values.email || null;
        if ((values.gstNumber || null)       !== (existing.gstNumber || null))       updatePayload.gstNumber       = values.gstNumber || null;
        if ((values.panNumber || null)       !== (existing.panNumber || null))       updatePayload.panNumber       = values.panNumber || null;
        if ((values.distance || null)        !== (existing.distance || null))        updatePayload.distance        = values.distance || null;
        const travelTime = fromTravelHours(values.travelTime);
        if (travelTime !== (existing.travelTime || null))                            updatePayload.travelTime      = travelTime;
        if ((values.billingAddress || null)  !== (existing.billingAddress || null))  updatePayload.billingAddress  = values.billingAddress || null;
        if ((values.shippingAddress || null) !== (existing.shippingAddress || null)) updatePayload.shippingAddress = values.shippingAddress || null;
        if ((values.state || null)           !== (existing.state || null))           updatePayload.state           = values.state || null;
        if ((values.city || null)            !== (existing.city || null))            updatePayload.city            = values.city || null;
        if ((values.pincode ? String(values.pincode) : null) !== (existing.pincode || null)) updatePayload.pincode = values.pincode ? String(values.pincode) : null;

        const statusChanged = values.status !== existing.status;
        await onSave({ updatePayload, statusPayload: statusChanged ? values.status : null }, mode, existing.id);
      }

      form.resetFields();
      onClose();
    } catch (err) {
      // API error shown in parent
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => { form.resetFields(); onClose(); };
  const isView = mode === "view";
  const title = { add: "Add Customer", edit: "Edit Customer", view: "View Customer" }[mode] || "Customer";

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
              <Form.Item label="Party Name" name="partyName"
                rules={[{ required: true, message: "Party name is required" }, { min: 2 }, { max: 200 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter party name" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Contact Person" name="contactPerson" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter contact person" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Mobile Number" name="mobileNumber"
                rules={[
                  { required: true, message: "Mobile number is required" },
                  { pattern: /^\+?\d{7,15}$/, message: "Enter a valid mobile number" },
                ]}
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

            <Col xs={24} md={12}>
              <Form.Item label="Distance" name="distance" style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. 15 km" size="middle" maxLength={50} />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Travel Time (hours)" name="travelTime"
                tooltip="Hours from the factory to this customer (0 – 24)"
                style={{ marginBottom: 14 }}>
                <InputNumber
                  min={0}
                  max={MAX_TRAVEL_HOURS}
                  precision={0}
                  placeholder="e.g. 4"
                  addonAfter="hr"
                  size="middle"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Billing Address" name="billingAddress" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Enter billing address" />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Shipping Address" name="shippingAddress" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Enter shipping address" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="State" name="state" style={{ marginBottom: 14 }}>
                <Select placeholder="Select state" size="middle" showSearch allowClear>
                  {STATE_OPTIONS.map((s) => <Option key={s} value={s}>{s}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="City" name="city" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter city" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Pincode" name="pincode" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter pincode" size="middle" maxLength={10} />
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

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default PartyModal;
