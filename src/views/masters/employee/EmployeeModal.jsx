import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin, DatePicker } from "antd";
import { getRequest } from "../../../Helpers";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;
const DATE_FORMAT = "YYYY-MM-DD";

// Employee roles (excluding DRIVER_TRANSPORTER)
const ROLE_OPTIONS = [
  { value: "ADMIN",             label: "Admin" },
  { value: "HOD",               label: "HOD" },
  { value: "DIRECTOR",          label: "Director" },
  { value: "TRANSPORT_MANAGER", label: "Transport Manager" },
  { value: "DISPATCH",          label: "Dispatch" },
  { value: "GATE",              label: "Gate" },
  { value: "LOADING",           label: "Loading" },
  { value: "EMPLOYEE",          label: "Employee" },
];

const EmployeeModal = ({ visible, onClose, mode = "add", employeeData = null, onSave }) => {
  const [form]        = Form.useForm();
  const [loading, setLoading]         = useState(false);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [seniors, setSeniors]         = useState([]);
  const [facilities, setFacilities]   = useState([]);
  const [dropLoading, setDropLoading] = useState(false);

  // ── Load all dropdowns
  useEffect(() => {
    if (!visible) return;
    const load = async () => {
      setDropLoading(true);
      try {
        const [dRes, dsRes, eRes, fRes] = await Promise.all([
          getRequest("departments?isPagination=false&status=ACTIVE"),
          getRequest("designations?isPagination=false&status=ACTIVE"),
          getRequest("employees?isPagination=false&status=ACTIVE"),
          getRequest("locations?isPagination=false&status=ACTIVE"),
        ]);
        setDepartments(dRes?.data?.data || []);
        setDesignations(dsRes?.data?.data || []);
        setSeniors(eRes?.data?.data || []);
        setFacilities(fRes?.data?.data || []);
      } catch { /* silent */ }
      finally { setDropLoading(false); }
    };
    load();
  }, [visible]);

  // ── Pre-fill
  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && employeeData) {
      form.setFieldsValue({
        name:                       employeeData.name,
        phone:                      employeeData.phone,
        email:                      employeeData.email,
        gender:                     employeeData.gender,
        roles:                      employeeData.roles || [],
        status:                     employeeData.status || "ACTIVE",
        departmentId:               employeeData.departmentId,
        designationId:              employeeData.designationId,
        reportingSeniorId:          employeeData.reportingSeniorId,
        facilityId:                 employeeData.facilityId,
        dateOfJoining:              employeeData.dateOfJoining ? dayjs(employeeData.dateOfJoining) : undefined,
        address:                    employeeData.address,
        operationalResponsibilities: employeeData.operationalResponsibilities,
        profilePhoto:               employeeData.profilePhoto,
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE", gender: "MALE", roles: ["EMPLOYEE"] });
    }
  }, [visible, mode, employeeData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      values.dateOfJoining = values.dateOfJoining ? values.dateOfJoining.format(DATE_FORMAT) : null;

      if (mode === "add") {
        await onSave(values, mode, null);
      } else {
        const ex = employeeData;
        const updatePayload = {};
        const s = (v) => v || null;

        if (values.name.trim()                 !== ex.name)                updatePayload.name                       = values.name.trim();
        if (values.phone.trim()                !== ex.phone)               updatePayload.phone                      = values.phone.trim();
        if (s(values.email)                    !== s(ex.email))            updatePayload.email                      = s(values.email);
        if (values.gender                      !== ex.gender)              updatePayload.gender                     = values.gender;
        if (JSON.stringify(values.roles?.sort()) !== JSON.stringify(ex.roles?.sort())) updatePayload.roles = values.roles;
        if (s(values.departmentId)             !== s(ex.departmentId))     updatePayload.departmentId               = s(values.departmentId);
        if (s(values.designationId)            !== s(ex.designationId))    updatePayload.designationId              = s(values.designationId);
        if (s(values.reportingSeniorId)        !== s(ex.reportingSeniorId))updatePayload.reportingSeniorId          = s(values.reportingSeniorId);
        if (s(values.facilityId)               !== s(ex.facilityId))       updatePayload.facilityId                 = s(values.facilityId);
        if (values.dateOfJoining               !== (ex.dateOfJoining ? dayjs(ex.dateOfJoining).format(DATE_FORMAT) : null)) updatePayload.dateOfJoining = values.dateOfJoining;
        if (s(values.address)                  !== s(ex.address))          updatePayload.address                    = s(values.address);
        if (s(values.operationalResponsibilities) !== s(ex.operationalResponsibilities)) updatePayload.operationalResponsibilities = s(values.operationalResponsibilities);
        if (s(values.profilePhoto)             !== s(ex.profilePhoto))     updatePayload.profilePhoto               = s(values.profilePhoto);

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
  const title  = { add: "Add Employee", edit: "Edit Employee", view: "View Employee" }[mode] || "Employee";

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
      styles={{ body: { maxHeight: "72vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading || dropLoading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* Employee Name */}
            <Col xs={24} md={12}>
              <Form.Item label="Employee Name" name="name"
                rules={[{ required: true, message: "Name is required" }, { min: 2 }, { max: 150 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter employee name" size="middle" />
              </Form.Item>
            </Col>

            {/* Profile Photo */}
            <Col xs={24} md={12}>
              <Form.Item label="Profile Photo URL" name="profilePhoto" style={{ marginBottom: 14 }}>
                <Input placeholder="Enter image URL (optional)" size="middle" />
              </Form.Item>
            </Col>

            {/* Mobile */}
            <Col xs={24} md={12}>
              <Form.Item label="Mobile Number" name="phone"
                rules={[{ required: true, message: "Mobile is required" }, { pattern: /^\+?\d{7,15}$/, message: "Invalid mobile" }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. 9876543210" size="middle" maxLength={15} />
              </Form.Item>
            </Col>

            {/* Email */}
            <Col xs={24} md={12}>
              <Form.Item label="Email" name="email"
                rules={[{ type: "email", message: "Invalid email" }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="Enter email" size="middle" />
              </Form.Item>
            </Col>

            {/* Gender */}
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

            {/* Date of Joining */}
            <Col xs={24} md={12}>
              <Form.Item label="Date of Joining" name="dateOfJoining" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            {/* Department */}
            <Col xs={24} md={12}>
              <Form.Item label="Department" name="departmentId"
                rules={[{ required: true, message: "Department is required" }]}
                style={{ marginBottom: 14 }}>
                <Select placeholder="Select department" size="middle" showSearch allowClear optionFilterProp="children">
                  {departments.map((d) => (
                    <Option key={d.id} value={d.id}>{d.departmentName} ({d.departmentCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Designation */}
            <Col xs={24} md={12}>
              <Form.Item label="Designation" name="designationId"
                rules={[{ required: true, message: "Designation is required" }]}
                style={{ marginBottom: 14 }}>
                <Select placeholder="Select designation" size="middle" showSearch allowClear optionFilterProp="children">
                  {designations.map((d) => (
                    <Option key={d.id} value={d.id}>{d.designationName} ({d.designationCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Reporting Senior */}
            <Col xs={24} md={12}>
              <Form.Item label="Reporting Senior" name="reportingSeniorId" style={{ marginBottom: 14 }}>
                <Select placeholder="Select reporting senior (optional)" size="middle" showSearch allowClear optionFilterProp="children">
                  {seniors
                    .filter((s) => s.id !== employeeData?.id) // Can't report to yourself
                    .map((s) => (
                      <Option key={s.id} value={s.id}>{s.name} ({s.empId || s.userId})</Option>
                    ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Assigned Role */}
            <Col xs={24} md={12}>
              <Form.Item label="Assigned Role" name="roles"
                rules={[{ required: true, message: "At least one role required" }]}
                style={{ marginBottom: 14 }}>
                <Select  placeholder="Select role(s)" size="middle">
                  {ROLE_OPTIONS.map((r) => (
                    <Option key={r.value} value={r.value}>{r.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Facility */}
            <Col xs={24} md={12}>
              <Form.Item label="Facility" name="facilityId" style={{ marginBottom: 14 }}>
                <Select placeholder="Select facility (optional)" size="middle" showSearch allowClear optionFilterProp="children">
                  {facilities.map((f) => (
                    <Option key={f.id} value={f.id}>{f.locationName} ({f.locationCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Status */}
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

            {/* Address */}
            <Col xs={24}>
              <Form.Item label="Address" name="address" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Enter address (optional)" />
              </Form.Item>
            </Col>

            {/* Operational Responsibilities */}
            <Col xs={24}>
              <Form.Item label="Operational Responsibilities" name="operationalResponsibilities" style={{ marginBottom: 14 }}>
                <TextArea rows={2} placeholder="Enter operational responsibilities (optional)" />
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default EmployeeModal;
