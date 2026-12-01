import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, Switch, Row, Col, Button } from 'antd';

const { Option } = Select;

const EditUserModal = ({ visible, onCancel, onSave, user, roles }) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (visible && user) {
            form.setFieldsValue({
                userId: user.userId,
                fullName: user.fullName,
                role: user.role,
                source: user.source || user.fullName,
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
                            rules={[{ required: true, message: 'Please enter source' }]}
                        >
                            <Input placeholder="e.g. Al Habtoor Group" />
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
                            label="Contact"
                        >
                            <Input placeholder="Contact number" />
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