import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin, DatePicker, Divider } from "antd";
import { getRequest } from "../../../Helpers";
import dayjs from "dayjs";

const { Option } = Select;
const DATE_FORMAT = "YYYY-MM-DD";

const DriverModal = ({ visible, onClose, mode = "add", driverData = null, onSave }) => {
  const [form]        = Form.useForm();
  const [loading, setLoading]     = useState(false);
  const [transporters, setTransporters] = useState([]);
  const [vehicles, setVehicles]         = useState([]);
  const [dropLoading, setDropLoading]   = useState(false);

  // ── Load dropdowns
  useEffect(() => {
    if (!visible) return;
    const load = async () => {
      setDropLoading(true);
      try {
        const [tRes, vRes] = await Promise.all([
          getRequest("transporters?isPagination=false&status=ACTIVE"),
          getRequest("vehicles?isPagination=false&operationalStatus=ACTIVE"),
        ]);
        setTransporters(tRes?.data?.data || []);
        setVehicles(vRes?.data?.data || []);
      } catch { /* silent */ }
      finally { setDropLoading(false); }
    };
    load();
  }, [visible]);

  // ── Pre-fill
  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && driverData) {
      form.setFieldsValue({
        name:                  driverData.name,
        phone:                 driverData.phone,
        email:                 driverData.email,
        gender:                driverData.gender,
        status:                driverData.status || "ACTIVE",
        drivingLicenceNumber:  driverData.drivingLicenceNumber,
        licenceExpiryDate:     driverData.licenceExpiryDate ? dayjs(driverData.licenceExpiryDate) : undefined,
        identificationDetails: driverData.identificationDetails,
        transporter:           driverData.transporter,
        assignedVehicle:       driverData.assignedVehicle,
        driverDocuments:       driverData.driverDocuments,
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE", gender: "MALE" });
    }
  }, [visible, mode, driverData, form]);

  const toISO = (d) => d ? d.format(DATE_FORMAT) : null;

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      values.licenceExpiryDate = toISO(values.licenceExpiryDate);

      if (mode === "add") {
        await onSave(values, mode, null);
      } else {
        const ex = driverData;
        const updatePayload = {};
        const s = (v) => v || null;

        if (values.name.trim()                !== ex.name)                updatePayload.name                  = values.name.trim();
        if (values.phone.trim()               !== ex.phone)               updatePayload.phone                 = values.phone.trim();
        if (s(values.email)                   !== s(ex.email))            updatePayload.email                 = s(values.email);
        if (values.gender                     !== ex.gender)              updatePayload.gender                = values.gender;
        if (s(values.drivingLicenceNumber)    !== s(ex.drivingLicenceNumber)) updatePayload.drivingLicenceNumber = s(values.drivingLicenceNumber);
        if (values.licenceExpiryDate          !== (ex.licenceExpiryDate ? dayjs(ex.licenceExpiryDate).format(DATE_FORMAT) : null)) updatePayload.licenceExpiryDate = values.licenceExpiryDate;
        if (s(values.identificationDetails)   !== s(ex.identificationDetails)) updatePayload.identificationDetails = s(values.identificationDetails);
        if (s(values.transporter)             !== s(ex.transporter))     updatePayload.transporter           = s(values.transporter);
        if (s(values.assignedVehicle)         !== s(ex.assignedVehicle)) updatePayload.assignedVehicle       = s(values.assignedVehicle);
        if (s(values.driverDocuments)         !== s(ex.driverDocuments)) updatePayload.driverDocuments       = s(values.driverDocuments);

        const statusChanged = values.status !== ex.status;
        await onSave({ updatePayload, statusPayload: statusChanged ? values.status : null }, mode, ex.id);
      }

      form.resetFields();
      onClose();
    } catch (err) { /* shown in parent */ }
    finally { setLoading(false); }
  };

  const handleCancel = () => { form.resetFields(); onClose(); };
  const isView = mode === "view";
  const title  = { add: "Add Driver", edit: "Edit Driver", view: "View Driver" }[mode] || "Driver";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={760}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "72vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading || dropLoading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* ── Basic Details (from User) ── */}
            <Col span={24}>
              <Divider orientation="left" style={{ margin: "0 0 12px", fontSize: 13 }}>Basic Details</Divider>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Driver Name" name="name"
                rules={[{ required: true, message: "Driver name is required" }, { min: 2 }, { max: 150 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter driver name" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Mobile Number" name="phone"
                rules={[{ required: true, message: "Mobile number is required" }, { pattern: /^\+?\d{7,15}$/, message: "Enter a valid mobile number" }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. 9876543210" size="middle" maxLength={15} />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Email" name="email"
                rules={[{ type: "email", message: "Enter a valid email" }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter email (optional)" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Gender" name="gender"
                rules={[{ required: true, message: "Gender is required" }]}
                style={{ marginBottom: 14 }}>
                <Select size="middle">
                  <Option value="MALE">Male</Option>
                  <Option value="FEMALE">Female</Option>
                  <Option value="OTHER">Other</Option>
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

            {/* ── Identification Details ── */}
            <Col span={24}>
              <Divider orientation="left" style={{ margin: "4px 0 12px", fontSize: 13 }}>Identification Details</Divider>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Identification Details" name="identificationDetails" style={{ marginBottom: 14 }}>
                <Input placeholder="Aadhaar / Voter ID number" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Driving Licence Number" name="drivingLicenceNumber"
                rules={[{ required: true, message: "Licence number is required" }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter driving licence number" size="middle" style={{ textTransform: "uppercase" }} />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Licence Expiry Date" name="licenceExpiryDate"
                rules={[{ required: true, message: "Licence expiry date is required" }]}
                style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            {/* ── Assignment ── */}
            <Col span={24}>
              <Divider orientation="left" style={{ margin: "4px 0 12px", fontSize: 13 }}>Assignment (Optional)</Divider>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Transporter" name="transporter" style={{ marginBottom: 14 }}>
                <Select placeholder="Select transporter (optional)" size="middle" showSearch allowClear optionFilterProp="children">
                  {transporters.map((t) => (
                    <Option key={t.id} value={t.transporterName}>{t.transporterName} ({t.transporterCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Assigned Vehicle" name="assignedVehicle" style={{ marginBottom: 14 }}>
                <Select placeholder="Select assigned vehicle (optional)" size="middle" showSearch allowClear optionFilterProp="children">
                  {vehicles.map((v) => (
                    <Option key={v.id} value={v.registrationNumber}>{v.registrationNumber} — {v.vehicleType}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* ── Driver Documents ── */}
            <Col span={24}>
              <Divider orientation="left" style={{ margin: "4px 0 12px", fontSize: 13 }}>Driver Documents</Divider>
            </Col>

            <Col xs={24}>
              <Form.Item
                label="Document Links / Notes"
                name="driverDocuments"
                extra="Licence, Aadhaar, PAN etc. ke document links ya notes enter karein"
                style={{ marginBottom: 14 }}
              >
                <Input.TextArea rows={2} placeholder="e.g. Licence: https://docs.example.com/DL123, Aadhaar verified" />
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default DriverModal;
