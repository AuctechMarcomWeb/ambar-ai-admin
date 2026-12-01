import React, { useState, useEffect } from 'react';
import { Modal, Checkbox, Card, Tag, Button, Row, Col, message } from 'antd';
import { LockOutlined } from '@ant-design/icons';

const AssignPermissionsModal = ({ visible, onClose, roleData = null }) => {
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Available permissions organized by module
  const availablePermissions = [
    {
      module: 'Dashboard',
      icon: '📊',
      permissions: ['View Dashboard', 'View MIS Dashboard', 'Export Dashboard Data']
    },
    {
      module: 'User Management',
      icon: '👥',
      permissions: ['View Users', 'Add User', 'Edit User', 'Delete User', 'Manage Access', 'Manage Menu Access']
    },
    {
      module: 'Masters',
      icon: '📋',
      permissions: ['View Masters', 'Add Master', 'Edit Master', 'Delete Master']
    },
    {
      module: 'Inventory',
      icon: '🏠',
      permissions: ['View Inventory', 'Add Camp', 'Edit Camp', 'Delete Camp', 'Manage Rooms', 'Update Room Status']
    },
    {
      module: 'Contracts',
      icon: '📄',
      permissions: ['View Contracts', 'Create Contract', 'Update Contract', 'Delete Contract', 'View Tenant Details']
    },
    {
      module: 'Collection',
      icon: '💰',
      permissions: ['Receive Payment', 'Record Payment', 'View Ledger', 'Manage Waiver', 'Generate Invoice']
    },
    {
      module: 'Accounts',
      icon: '📊',
      permissions: ['View Income', 'Add Income', 'View Expense', 'Add Expense', 'View Balance Sheet', 'Generate Reports']
    },
    {
      module: 'Reports',
      icon: '📈',
      permissions: ['View Reports', 'Export Reports', 'Print Reports', 'Custom Report Builder']
    },
    {
      module: 'Settings',
      icon: '⚙️',
      permissions: ['View Settings', 'Update Settings', 'Manage System Parameters']
    }
  ];

  useEffect(() => {
    if (visible && roleData) {
      // Initialize with some permissions based on role
      const initialPermissions = [];
      if (roleData.code === 'ADMIN') {
        // Admin gets all permissions
        availablePermissions.forEach(group => {
          group.permissions.forEach(permission => {
            initialPermissions.push(permission);
          });
        });
      } else if (roleData.code === 'MANAGER') {
        // Manager gets operational permissions
        initialPermissions.push('View Dashboard', 'View Users', 'View Masters', 'View Inventory',
          'View Contracts', 'Receive Payment', 'View Income', 'View Reports', 'Add Camp', 'Edit Camp',
          'Create Contract', 'Update Contract', 'Record Payment');
      } else if (roleData.code === 'ACCOUNTANT') {
        // Accountant gets financial permissions
        initialPermissions.push('View Dashboard', 'View Contracts', 'Receive Payment', 'Record Payment',
          'View Ledger', 'View Income', 'Add Income', 'View Expense', 'Add Expense', 'View Reports',
          'Export Reports');
      }
      setSelectedPermissions(initialPermissions);
    } else if (visible && !roleData) {
      setSelectedPermissions([]);
    }
  }, [visible, roleData]);

  const handleTogglePermission = (permission) => {
    setSelectedPermissions(prev =>
      prev.includes(permission)
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    );
  };

  const handleToggleModule = (modulePermissions) => {
    const allModulePermissionsSelected = modulePermissions.every(p => selectedPermissions.includes(p));

    if (allModulePermissionsSelected) {
      // Remove all module permissions
      setSelectedPermissions(prev => prev.filter(p => !modulePermissions.includes(p)));
    } else {
      // Add all module permissions
      const newPermissions = [...selectedPermissions];
      modulePermissions.forEach(p => {
        if (!newPermissions.includes(p)) {
          newPermissions.push(p);
        }
      });
      setSelectedPermissions(newPermissions);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));

    message.success(`${selectedPermissions.length} permissions assigned to ${roleData?.name || 'role'} successfully!`);
    setLoading(false);
    onClose();
  };

  const getModulePermissions = (moduleName) => {
    const module = availablePermissions.find(m => m.module === moduleName);
    return module ? module.permissions : [];
  };

  const handleSelectAll = () => {
    const allPermissions = [];
    availablePermissions.forEach(group => {
      group.permissions.forEach(permission => {
        allPermissions.push(permission);
      });
    });
    setSelectedPermissions(allPermissions);
  };

  const handleClearAll = () => {
    setSelectedPermissions([]);
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <LockOutlined style={{ color: '#fabf22' }} />
          <span>Assign Permissions: {roleData?.name || 'Role'}</span>
        </div>
      }
      open={visible}
      onOk={handleSubmit}
      onCancel={onClose}
      okText="Save Permissions"
      cancelText="Cancel"
      width={900}
      confirmLoading={loading}
    >
      <div style={{ marginBottom: 16 }}>
        <div style={{ padding: 12, background: '#e6f7ff', borderRadius: 6, marginBottom: 16 }}>
          <p style={{ margin: 0, fontSize: 13, color: '#0050b3' }}>
            Select permissions to assign to the role <strong>{roleData?.name}</strong>.
            Users with this role will have access to these features.
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <Tag color="blue" style={{ fontSize: 12 }}>
              Selected: {selectedPermissions.length} permissions
            </Tag>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="small" onClick={handleSelectAll}>
              Select All
            </Button>
            <Button size="small" onClick={handleClearAll}>
              Clear All
            </Button>
          </div>
        </div>
      </div>

      <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: 8 }}>
        <Row gutter={[16, 16]}>
          {availablePermissions.map((group, idx) => {
            const modulePermissions = group.permissions;
            const allSelected = modulePermissions.every(p => selectedPermissions.includes(p));
            const someSelected = modulePermissions.some(p => selectedPermissions.includes(p)) && !allSelected;

            return (
              <Col span={24} key={idx}>
                <Card
                  size="small"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>{group.icon}</span>
                        <span style={{ fontWeight: 600 }}>{group.module}</span>
                      </div>
                      <Checkbox
                        checked={allSelected}
                        indeterminate={someSelected}
                        onChange={() => handleToggleModule(modulePermissions)}
                      >
                        <span style={{ fontSize: 12, color: '#6b7a8f' }}>
                          {modulePermissions.filter(p => selectedPermissions.includes(p)).length}/{modulePermissions.length}
                        </span>
                      </Checkbox>
                    </div>
                  }
                >
                  <Row gutter={[8, 8]}>
                    {modulePermissions.map((permission, permIdx) => (
                      <Col span={8} key={permIdx}>
                        <Checkbox
                          checked={selectedPermissions.includes(permission)}
                          onChange={() => handleTogglePermission(permission)}
                          style={{ margin: 0 }}
                        >
                          <span style={{ fontSize: 12 }}>{permission}</span>
                        </Checkbox>
                      </Col>
                    ))}
                  </Row>
                </Card>
              </Col>
            );
          })}
        </Row>
      </div>
    </Modal>
  );
};

export default AssignPermissionsModal;