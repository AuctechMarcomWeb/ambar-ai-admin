import React, { useEffect, useState } from "react";
import {
  Modal, Form, Input, Select, Row, Col, Spin,
  InputNumber, DatePicker, Radio, Divider,
} from "antd";
import { getRequest } from "../../../Helpers";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_FORMAT = "YYYY-MM-DD";

const VEHICLE_TYPE_OPTIONS   = ["Truck","Trailer","Tempo","Pickup","Container","Tanker","Bus","Van","Other"];
const MAKE_OPTIONS           = ["Tata Motors","Ashok Leyland","Eicher","Mahindra","BharatBenz","Force Motors","Volvo","Scania"];
const FUEL_TYPE_OPTIONS      = ["Diesel","CNG","Petrol","Electric","LNG"];
const BODY_TYPE_OPTIONS      = ["Open Body","Closed Body","Container","Flatbed","Tanker","Tipper","Refrigerated"];
const CAPACITY_UNIT_OPTIONS  = ["KG","TON","LTR","CBM"];
const OWNERSHIP_OPTIONS      = ["Own","Rental","Private"]; // same as Transporter Type
const AVAILABILITY_OPTIONS   = ["AVAILABLE","ON_TRIP","LOADING","UNLOADING","UNDER_MAINTENANCE","NOT_AVAILABLE"];
const AVAIL_LABELS           = { AVAILABLE:"Available", ON_TRIP:"On Trip", LOADING:"Loading", UNLOADING:"Unloading", UNDER_MAINTENANCE:"Under Maintenance", NOT_AVAILABLE:"Not Available" };
const OP_STATUS_OPTIONS      = ["ACTIVE","UNDER_MAINTENANCE","INACTIVE"];
const OP_LABELS              = { ACTIVE:"Active", UNDER_MAINTENANCE:"Under Maintenance", INACTIVE:"Inactive" };
const PERMIT_TYPE_OPTIONS    = ["National Permit","State Permit","Local Permit"];

const DATE_FIELDS = ["lastServiceDate","nextServiceDue","rcExpiry","insuranceExpiry","fitnessExpiry","permitExpiry","pucExpiry"];

// Active list + the vehicle's current one (even if it is now inactive), as Select options
const withCurrent = (list, current, nameKey, codeKey) => {
  const rows = current && !list.some((x) => x.id === current.id) ? [current, ...list] : list;
  return rows.map((x) => ({ value: x.id, label: x[codeKey] ? `${x[nameKey]} (${x[codeKey]})` : x[nameKey] }));
};

const SectionTitle = ({ title }) => (
  <Col span={24}>
    <Divider orientation="left" style={{ margin: "4px 0 12px", fontSize: 13 }}>{title}</Divider>
  </Col>
);

const VehicleModal = ({ visible, onClose, mode = "add", vehicleData = null, onSave }) => {
  const [form]        = Form.useForm();
  const [loading, setLoading]     = useState(false);
  const [departments, setDepartments] = useState([]);
  const [facilities, setFacilities]   = useState([]);
  const [transporters, setTransporters] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  // Customer / supplier only for a Private vehicle
  const ownership = Form.useWatch("ownershipType", form);
  const isPrivate = String(ownership || "").toLowerCase() === "private";
  const [dropLoading, setDropLoading]  = useState(false);

  // ── Load dropdowns
  useEffect(() => {
    if (!visible) return;
    const load = async () => {
      setDropLoading(true);
      try {
        const [dRes, fRes, tRes, cRes, vRes] = await Promise.all([
          getRequest("departments?isPagination=false&status=ACTIVE"),
          getRequest("locations?isPagination=false&status=ACTIVE"),
          getRequest("transporters?isPagination=false&status=ACTIVE"),
          getRequest("customers?isPagination=false&status=ACTIVE"),
          getRequest("vendors?isPagination=false&status=ACTIVE"),
        ]);
        setDepartments(dRes?.data?.data || []);
        setFacilities(fRes?.data?.data || []);
        setTransporters(tRes?.data?.data || []);
        setCustomers(cRes?.data?.data || []);
        setSuppliers(vRes?.data?.data || []);
      } catch { /* silent */ }
      finally { setDropLoading(false); }
    };
    load();
  }, [visible]);

  // ── Pre-fill form
  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && vehicleData) {
      const vals = { ...vehicleData };
      DATE_FIELDS.forEach((k) => { vals[k] = vehicleData[k] ? dayjs(vehicleData[k]) : undefined; });
      form.setFieldsValue(vals);
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ operationalStatus: "ACTIVE", currentAvailability: "AVAILABLE", gpsEnabled: false });
    }
  }, [visible, mode, vehicleData, form]);

  const toISO  = (d) => d ? d.format(DATE_FORMAT) : null;
  const orNull = (v) => v || null;

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      // Convert dayjs → string
      DATE_FIELDS.forEach((k) => { values[k] = toISO(values[k]); });
      // Not Private → no customer / supplier
      if (String(values.ownershipType || "").toLowerCase() !== "private") {
        values.customerId = null;
        values.vendorId = null;
      }

      if (mode === "add") {
        await onSave(values, mode, null);
      } else {
        const ex = vehicleData;
        const updatePayload = {};

        // Simple string/number fields
        const simpleFields = [
          "registrationNumber","vehicleType","make","model","manufacturingYear",
          "fuelType","bodyType","vehicleCapacity","capacityUnit","chassisNumber",
          "engineNumber","vehiclePhoto","ownershipType","ownerTransporter","customerId","vendorId",
          "assignedDriver","departmentId","facilityId","currentAvailability",
          "odometerReading","gpsEnabled","gpsDeviceId","rcNumber","insurancePolicyNo",
          "insuranceCompany","permitType","permitNumber","complianceDocuments",
          "documentFiles","remarks",
          ...DATE_FIELDS,
        ];
        simpleFields.forEach((f) => {
          const newVal = values[f] ?? null;
          const exVal  = ex[f] ?? null;
          // date string comparison
          if (DATE_FIELDS.includes(f)) {
            const exStr = exVal ? dayjs(exVal).format(DATE_FORMAT) : null;
            if (newVal !== exStr) updatePayload[f] = newVal;
          } else if (newVal !== exVal) {
            updatePayload[f] = newVal;
          }
        });

        const statusChanged = values.operationalStatus !== ex.operationalStatus;
        await onSave({ updatePayload, statusPayload: statusChanged ? values.operationalStatus : null }, mode, ex.id);
      }

      form.resetFields();
      onClose();
    } catch (err) {
      /* shown in parent */
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => { form.resetFields(); onClose(); };
  const isView = mode === "view";
  const title  = { add: "Add Vehicle", edit: "Edit Vehicle", view: "View Vehicle" }[mode] || "Vehicle";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={860}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "75vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading || dropLoading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* ── Vehicle Details ── */}
            <SectionTitle title="Vehicle Details" />

            <Col xs={24} md={12}>
              <Form.Item label="Registration Number" name="registrationNumber"
                rules={[{ required: true, message: "Registration number is required" }, { max: 20 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. UP16 AB 1234" size="middle" style={{ textTransform: "uppercase" }} />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Vehicle Type" name="vehicleType"
                rules={[{ required: true, message: "Vehicle type is required" }]}
                style={{ marginBottom: 14 }}>
                <Select placeholder="Select vehicle type" size="middle" showSearch allowClear>
                  {VEHICLE_TYPE_OPTIONS.map((t) => <Option key={t} value={t}>{t}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Make / Brand" name="make" style={{ marginBottom: 14 }}>
                <Select placeholder="Select make / brand" size="middle" showSearch allowClear>
                  {MAKE_OPTIONS.map((m) => <Option key={m} value={m}>{m}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Model" name="model" style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. Signa 3518" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Manufacturing Year" name="manufacturingYear" style={{ marginBottom: 14 }}>
                <InputNumber min={1990} max={2100} placeholder="e.g. 2022" style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Fuel Type" name="fuelType" style={{ marginBottom: 14 }}>
                <Select placeholder="Select fuel type" size="middle" allowClear>
                  {FUEL_TYPE_OPTIONS.map((f) => <Option key={f} value={f}>{f}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Body Type" name="bodyType" style={{ marginBottom: 14 }}>
                <Select placeholder="Select body type" size="middle" allowClear>
                  {BODY_TYPE_OPTIONS.map((b) => <Option key={b} value={b}>{b}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Vehicle Capacity" name="vehicleCapacity" style={{ marginBottom: 14 }}>
                <InputNumber min={0} placeholder="e.g. 10" style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Capacity Unit" name="capacityUnit" style={{ marginBottom: 14 }}>
                <Select placeholder="Select unit" size="middle" allowClear>
                  {CAPACITY_UNIT_OPTIONS.map((u) => <Option key={u} value={u}>{u}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Chassis Number" name="chassisNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter chassis number" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Engine Number" name="engineNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter engine number" size="middle" />
              </Form.Item>
            </Col>

            {/* ── Ownership & Assignment ── */}
            <SectionTitle title="Ownership & Assignment" />

            <Col xs={24} md={12}>
              <Form.Item label="Ownership Type" name="ownershipType"
                rules={[{ required: true, message: "Ownership type is required" }]}
                style={{ marginBottom: 14 }}>
                <Select placeholder="Select ownership type" size="middle">
                  {OWNERSHIP_OPTIONS.map((o) => <Option key={o} value={o}>{o}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Owner / Transporter" name="ownerTransporter" style={{ marginBottom: 14 }}>
                <Select placeholder="Select owner / transporter" size="middle" showSearch allowClear optionFilterProp="children">
                  {transporters.map((t) => (
                    <Option key={t.id} value={t.transporterName}>{t.transporterName} ({t.transporterCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {isPrivate ? (
              <>
                <Col xs={24} md={12}>
                  <Form.Item label="Customer (Outward)" name="customerId" style={{ marginBottom: 14 }}
                    extra="Pre-selected at gate entry for outward trips">
                    <Select placeholder="Select customer" size="middle" showSearch allowClear optionFilterProp="label"
                      options={withCurrent(customers, vehicleData?.customer, "partyName", "partyCode")} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="Supplier (Inward)" name="vendorId" style={{ marginBottom: 14 }}
                    extra="Pre-selected at gate entry for inward trips">
                    <Select placeholder="Select supplier" size="middle" showSearch allowClear optionFilterProp="label"
                      options={withCurrent(suppliers, vehicleData?.supplier, "vendorName", "vendorCode")} />
                  </Form.Item>
                </Col>
              </>
            ) : null}

            <Col xs={24} md={12}>
              <Form.Item label="Assigned Driver" name="assignedDriver" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter driver name" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Department" name="departmentId" style={{ marginBottom: 14 }}>
                <Select placeholder="Select department" size="middle" showSearch allowClear optionFilterProp="children">
                  {departments.map((d) => (
                    <Option key={d.id} value={d.id}>{d.departmentName} ({d.departmentCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Company & Facility" name="facilityId" style={{ marginBottom: 14 }}>
                <Select placeholder="Select facility" size="middle" showSearch allowClear optionFilterProp="children">
                  {facilities.map((f) => (
                    <Option key={f.id} value={f.id}>{f.locationName} ({f.locationCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* ── Availability & Utilisation ── */}
            <SectionTitle title="Availability & Utilisation" />

            <Col xs={24} md={12}>
              <Form.Item label="Current Availability" name="currentAvailability"
                rules={[{ required: true, message: "Required" }]}
                style={{ marginBottom: 14 }}>
                <Select size="middle">
                  {AVAILABILITY_OPTIONS.map((a) => <Option key={a} value={a}>{AVAIL_LABELS[a]}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Odometer Reading (KM)" name="odometerReading" style={{ marginBottom: 14 }}>
                <InputNumber min={0} placeholder="e.g. 45000" style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Last Service Date" name="lastServiceDate" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Next Service Due" name="nextServiceDue" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="GPS Enabled" name="gpsEnabled" style={{ marginBottom: 14 }}>
                <Radio.Group>
                  <Radio value={true}>Yes</Radio>
                  <Radio value={false}>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="GPS Device ID" name="gpsDeviceId" style={{ marginBottom: 14 }}>
                <Input placeholder="Only if GPS is installed" size="middle" />
              </Form.Item>
            </Col>

            {/* ── Compliance Documents ── */}
            <SectionTitle title="Compliance Documents" />

            <Col xs={24} md={12}>
              <Form.Item label="RC Number" name="rcNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter RC number" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="RC Expiry" name="rcExpiry" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Insurance Policy Number" name="insurancePolicyNo" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter policy number" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Insurance Company" name="insuranceCompany" style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. ICICI Lombard" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Insurance Expiry" name="insuranceExpiry" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Fitness Certificate Expiry" name="fitnessExpiry" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Permit Type" name="permitType" style={{ marginBottom: 14 }}>
                <Select placeholder="Select permit type" size="middle" allowClear>
                  {PERMIT_TYPE_OPTIONS.map((p) => <Option key={p} value={p}>{p}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Permit Number" name="permitNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter permit number" size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Permit Expiry" name="permitExpiry" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="PUC Expiry" name="pucExpiry" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Compliance Documents Link" name="complianceDocuments" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter document link / URL" size="middle" />
              </Form.Item>
            </Col>

            {/* ── Status & Remarks ── */}
            <SectionTitle title="Status & Remarks" />

            <Col xs={24} md={12}>
              <Form.Item label="Operational Status" name="operationalStatus"
                rules={[{ required: true, message: "Operational status is required" }]}
                style={{ marginBottom: 14 }}>
                <Select size="middle">
                  {OP_STATUS_OPTIONS.map((s) => <Option key={s} value={s}>{OP_LABELS[s]}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item label="Remarks" name="remarks" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Enter remarks" />
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default VehicleModal;
