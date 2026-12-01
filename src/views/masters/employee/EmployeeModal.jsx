import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  message,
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
const GENDER_OPTIONS = ["Male","Female","Other"];
const DEPARTMENT_OPTIONS = ["Transport","HR","Finance","Production","Security","Dispatch","Purchase","Maintenance"];
const DESIGNATION_OPTIONS = ["Transport Manager","HR Executive","Accountant","Production Supervisor","Security Officer","Dispatch Executive","Director"];
const REPORTING_SENIOR_OPTIONS = ["Rahul Sharma","Priya Verma","Amit Kumar","Neha Singh","Vikas Gupta","Suresh Yadav"];
const ASSIGNED_ROLE_OPTIONS = ["Admin","Director","Manager","HOD","Employee","Transport Manager","Purchase Team"];
const FACILITY_OPTIONS = ["Noida Factory - Unit 1","Gurugram Warehouse","Pune Factory - Unit 2","Delhi Head Office"];
const APPROVAL_AUTHORITY_OPTIONS = ["None","Level 1","Level 2","Level 3","Final"];
const STATUS_OPTIONS = ["Active","Inactive"];

// "a.pdf, b.pdf" -> antd fileList
const toFileList = (value) =>
  value
    ? String(value)
        .split(", ")
        .filter(Boolean)
        .map((name, index) => ({ uid: `-${index}`, name, status: "done" }))
    : [];

const EmployeeModal = ({
  visible,
  onClose,
  mode = "add",
  employeeData = null,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      if ((mode === "edit" || mode === "view") && employeeData) {
        form.setFieldsValue({
          employeeId: employeeData.employeeId,
          employeeName: employeeData.employeeName,
          profilePhoto: toFileList(employeeData.profilePhoto),
          mobileNumber: employeeData.mobileNumber,
          email: employeeData.email,
          gender: employeeData.gender,
          dateOfJoining: employeeData.dateOfJoining ? dayjs(employeeData.dateOfJoining) : undefined,
          department: employeeData.department,
          designation: employeeData.designation,
          reportingSenior: employeeData.reportingSenior,
          assignedRole: employeeData.assignedRole,
          facility: employeeData.facility,
          address: employeeData.address,
          operationalResponsibilities: employeeData.operationalResponsibilities,
          approvalAuthority: employeeData.approvalAuthority,
          status: employeeData.status,
        });
      } else if (mode === "add") {
        form.resetFields();
        form.setFieldsValue({
          status: "Active",
        });
      }
    }
  }, [visible, mode, employeeData, form]);

  // ========== SAVE (dummy, no API) ==========
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        employeeName: values.employeeName,
        profilePhoto: (values.profilePhoto || []).map((file) => file.name).join(", "),
        mobileNumber: values.mobileNumber,
        email: values.email,
        gender: values.gender,
        dateOfJoining: values.dateOfJoining ? values.dateOfJoining.format(DATE_FORMAT) : "",
        department: values.department,
        designation: values.designation,
        reportingSenior: values.reportingSenior,
        assignedRole: values.assignedRole,
        facility: values.facility,
        address: values.address,
        operationalResponsibilities: values.operationalResponsibilities,
        approvalAuthority: values.approvalAuthority,
        status: values.status,
      };

      onSave?.(payload);
      message.success(
        mode === "add"
          ? "Employee added successfully!"
          : "Employee updated successfully!",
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
        return "Add Employee";
      case "edit":
        return "Edit Employee";
      case "view":
        return "View Employee";
      default:
        return "Employee";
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
              label="Employee ID"
              name="employeeId"
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Auto generated" size="middle" disabled />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Employee Name"
              name="employeeName"
              rules={[
                { required: true, message: "Please enter employee name" },
                { max: 100, message: "Cannot exceed 100 characters" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter employee name" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Profile Photo"
              name="profilePhoto"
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
              label="Mobile Number"
              name="mobileNumber"
              rules={[
                { required: true, message: "Please enter mobile number" },
                { pattern: /^[0-9]{10}$/, message: "Please enter valid 10 digit number" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter mobile number" size="middle" maxLength={10} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { type: "email", message: "Please enter valid email" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Input placeholder="Enter email" size="middle" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Gender"
              name="gender"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select gender" size="middle" showSearch allowClear>
                {GENDER_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Date of Joining"
              name="dateOfJoining"
              style={{ marginBottom: 14 }}
            >
              <DatePicker
                format={DATE_FORMAT}
                placeholder="Select date of joining"
                style={{ width: "100%" }}
                size="middle"
              />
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
              label="Designation"
              name="designation"
              rules={[
                { required: true, message: "Please select designation" },
              ]}
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select designation" size="middle" showSearch allowClear>
                {DESIGNATION_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Reporting Senior"
              name="reportingSenior"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select reporting senior" size="middle" showSearch allowClear>
                {REPORTING_SENIOR_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Assigned Role"
              name="assignedRole"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select assigned role" size="middle" showSearch allowClear>
                {ASSIGNED_ROLE_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Facility"
              name="facility"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select facility" size="middle" showSearch allowClear>
                {FACILITY_OPTIONS.map((item) => (
                  <Option key={item} value={item}>
                    {item}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Address"
              name="address"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter address" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={24}>
            <Form.Item
              label="Operational Responsibilities"
              name="operationalResponsibilities"
              style={{ marginBottom: 14 }}
            >
              <TextArea rows={2} placeholder="Enter operational responsibilities" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={24} md={12}>
            <Form.Item
              label="Approval Authority"
              name="approvalAuthority"
              style={{ marginBottom: 14 }}
            >
              <Select placeholder="Select approval authority" size="middle" showSearch allowClear>
                {APPROVAL_AUTHORITY_OPTIONS.map((item) => (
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

export default EmployeeModal;
