import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, Switch, Row, Col, Button } from 'antd';
import {
    DESIGNATION_OPTIONS,
    DEPARTMENT_OPTIONS,
    FACILITY_OPTIONS,
    REPORTING_SENIOR_OPTIONS,
    APPROVAL_AUTHORITY_OPTIONS,
    RECORD_VISIBILITY_OPTIONS,
    SOURCE_OPTIONS,
} from '../userDummyData';

const { Option } = Select;

const EditUserModal = ({ visible, onCancel, onSave, user, roles }) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (visible && user) {
            form.setFieldsValue({
                userId: user.userId,
                fullName: user.fullName,
                role: user.role,
                designation: user.designation,
                department: user.department,
                facility: user.facility,
                reportingSenior: user.reportingSenior || undefined,
                approvalAuthority: user.approvalAuthority || 'None',
                recordVisibility: user.recordVisibility || 'Own Records',
                source: user.source || 'Manual',
                username: user.username,
                password: user.password || '********',
                contact: user.contact,
                email: user.email,
                loginAccess: user.loginAccess,
                status: user.status || 'Active',
            });
        } else {
            form.resetFields();
        }
    }, [visible, user, form]);

    const handleOk = () => {
        form.validateFields()
            .then(values => {
                onSave({ id: user.id, ...values });
                form.resetFields();
            })
            .catch(info => console.log('Validate Failed:', info));
    };

    if (!user) return null;

    return (
        <Modal
            title="Edit User"
            open={visible}
            onCancel={onCancel}
            width={700}
            footer={[
                <Button key="cancel" onClick={onCancel}>Cancel</Button>,
                <Button key="save" type="primary" onClick={handleOk}>
                    Save
                </Button>,
            ]}
            destroyOnClose
        >
            <Form form={form} layout="vertical">
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item name="userId" label="User ID">
                            <Input disabled />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="fullName"
                            label="Full Name"
                            rules={[{ required: true, message: 'Please enter full name' }]}
                        >
                            <Input placeholder="Full name" />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="role"
                            label="Role"
                            rules={[{ required: true, message: 'Please select role' }]}
                        >
                            <Select placeholder="Select role">
                                {roles.map(role => (
                                    <Option key={role} value={role}>{role}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="source"
                            label="Source / Linked Record"
                            rules={[{ required: true, message: 'Please select source / linked record' }]}
                        >
                            <Select placeholder="Select source / linked record" showSearch>
                                {SOURCE_OPTIONS.map(item => (
                                    <Option key={item} value={item}>{item}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="designation"
                            label="Designation"
                            rules={[{ required: true, message: 'Please select designation' }]}
                        >
                            <Select placeholder="Select designation" showSearch>
                                {DESIGNATION_OPTIONS.map(item => (
                                    <Option key={item} value={item}>{item}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="department"
                            label="Department"
                            rules={[{ required: true, message: 'Please select department' }]}
                        >
                            <Select placeholder="Select department" showSearch>
                                {DEPARTMENT_OPTIONS.map(item => (
                                    <Option key={item} value={item}>{item}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="facility"
                            label="Facility / Location"
                            rules={[{ required: true, message: 'Please select facility / location' }]}
                        >
                            <Select placeholder="Select facility / location" showSearch>
                                {FACILITY_OPTIONS.map(item => (
                                    <Option key={item} value={item}>{item}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="reportingSenior"
                            label="Reporting Senior"
                        >
                            <Select placeholder="Select reporting senior" showSearch allowClear>
                                {REPORTING_SENIOR_OPTIONS.map(item => (
                                    <Option key={item} value={item}>{item}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="approvalAuthority"
                            label="Approval Authority"
                        >
                            <Select placeholder="Select approval authority" showSearch>
                                {APPROVAL_AUTHORITY_OPTIONS.map(item => (
                                    <Option key={item} value={item}>{item}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="recordVisibility"
                            label="Record Visibility"
                        >
                            <Select placeholder="Select record visibility" showSearch>
                                {RECORD_VISIBILITY_OPTIONS.map(item => (
                                    <Option key={item} value={item}>{item}</Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="username"
                            label="Username"
                            rules={[{ required: true, message: 'Please enter username' }]}
                        >
                            <Input placeholder="Username" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="password"
                            label="Password"
                            rules={[{ required: true, message: 'Please enter password' }]}
                        >
                            <Input.Password placeholder="Password" />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="contact"
                            label="Mobile Number (OTP Login)"
                            rules={[
                                { required: true, message: 'Please enter mobile number' },
                                { pattern: /^[0-9]{10}$/, message: 'Enter valid 10 digit mobile number' },
                            ]}
                        >
                            <Input placeholder="Mobile number" maxLength={10} />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="email"
                            label="Email"
                            rules={[{ type: 'email', message: 'Enter valid email' }]}
                        >
                            <Input placeholder="Email address" />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="loginAccess"
                            label="Login Access"
                            valuePropName="checked"
                        >
                            <Switch checkedChildren="Enabled" unCheckedChildren="Disabled" />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="status"
                            label="Status"
                            rules={[{ required: true }]}
                        >
                            <Select>
                                <Option value="Active">Active</Option>
                                <Option value="Inactive">Inactive</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </Modal>
    );
};

export default EditUserModal;