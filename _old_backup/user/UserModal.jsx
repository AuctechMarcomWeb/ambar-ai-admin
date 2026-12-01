import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Row, Col, message } from 'antd';

const { Option } = Select;

const UserModal = ({ visible, onClose, mode = 'add', userData = null }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && mode === 'edit' && userData) {
      form.setFieldsValue({
        username: userData.username,
        email: userData.email,
        phone: userData.phone,
        role: userData.role,
        status: userData.status,
      });
    } else if (visible && mode === 'view' && userData) {
      form.setFieldsValue({
        username: userData.username,
        email: userData.email,
        phone: userData.phone,
        role: userData.role,
        status: userData.status,
      });
    } else if (visible && mode === 'add') {
      form.resetFields();
    }
  }, [visible, mode, userData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log('Form values:', values);
      message.success(
        mode === 'add' ? 'User created successfully!' : 'User updated successfully!'
      );

      setLoading(false);
      form.resetFields();
      onClose();
    } catch (error) {
      console.error('Validation failed:', error);
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  const getTitle = () => {
    if (mode === 'add') return 'Add New User';
    if (mode === 'edit') return 'Edit User';
    return 'View User Details';
  };

  const isViewMode = mode === 'view';

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onOk={handleSubmit}
      onCancel={handleCancel}
      okText={mode === 'add' ? 'Create User' : 'Update User'}
      cancelText={isViewMode ? 'Close' : 'Cancel'}
      width={700}
      confirmLoading={loading}
      okButtonProps={{ style: { display: isViewMode ? 'none' : 'inline-block' } }}
    >
      <Form form={form} layout="vertical" disabled={isViewMode}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Username"
              name="username"
              rules={[
                { required: true, message: 'Please enter username' },
                { min: 3, message: 'Username must be at least 3 characters' },
              ]}
            >
              <Input placeholder="Enter username" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Please enter email' },
                { type: 'email', message: 'Please enter valid email' },
              ]}
            >
              <Input placeholder="Enter email address" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="Phone Number"
              name="phone"
              rules={[
                { required: true, message: 'Please enter phone number' },
                { pattern: /^[0-9]{9,15}$/, message: 'Please enter valid phone number' },
              ]}
            >
              <Input placeholder="971501234567" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="Role"
              name="role"
              rules={[{ required: true, message: 'Please select role' }]}
            >
              <Select placeholder="Select role">
                <Option value="SuperAdmin">SuperAdmin</Option>
                <Option value="Admin">Admin</Option>
                <Option value="Manager">Manager</Option>
                <Option value="Staff">Staff</Option>
                <Option value="Accountant">Accountant</Option>
                <Option value="Viewer">Viewer</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        {mode !== 'add' && (
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Status"
                name="status"
                rules={[{ required: true, message: 'Please select status' }]}
              >
                <Select placeholder="Select status">
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        )}

        {mode === 'add' && (
          <>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="Password"
                  name="password"
                  rules={[
                    { required: true, message: 'Please enter password' },
                    { min: 6, message: 'Password must be at least 6 characters' },
                  ]}
                >
                  <Input.Password placeholder="Enter password" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Confirm Password"
                  name="confirmPassword"
                  dependencies={['password']}
                  rules={[
                    { required: true, message: 'Please confirm password' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('password') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('Passwords do not match!'));
                      },
                    }),
                  ]}
                >
                  <Input.Password placeholder="Confirm password" />
                </Form.Item>
              </Col>
            </Row>
          </>
        )}
      </Form>
    </Modal>
  );
};

export default UserModal;
