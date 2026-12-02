import React, { useEffect, useState } from "react";
import { Modal, Form, InputNumber, Select, Button, Spin, Row, Col } from "antd";
import { SaveOutlined, ClockCircleOutlined } from "@ant-design/icons";

const { Option } = Select;

const ALERT_NAME_OPTIONS = [
    "Tenant Collection",
    "Owner Payment",
    "Company Asset",
    "Staff Document",
];

const SetAlertTimeModal = ({
    visible,
    onCancel,
    onSave,
    editingRecord,
    existingNames = [],
    loading = false,
}) => {
    const [form] = Form.useForm();
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (visible) {
            if (editingRecord) {
                form.setFieldsValue({
                    alertName: editingRecord.alertName,
                    days: editingRecord.days,
                    status: editingRecord.status || "Active",
                });
            } else {
                form.resetFields();
                form.setFieldsValue({ status: "Active", days: 30 });
            }
        }
    }, [visible, editingRecord, form]);

    const handleOk = () => {
        form
            .validateFields()
            .then(async (values) => {
                setIsSubmitting(true);
                if (onSave) await onSave(values);
                setIsSubmitting(false);
                form.resetFields();
            })
            .catch(() => setIsSubmitting(false));
    };

    const handleCancel = () => {
        form.resetFields();
        onCancel();
    };

    return (
        <Modal
            title={
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <ClockCircleOutlined style={{ color: "#c89a3d", fontSize: 17 }} />
                    <span style={{ fontSize: 16, fontWeight: 600 }}>
                        {editingRecord ? "Edit Alert Time" : "Add Alert Time"}
                    </span>
                </div>
            }
            open={visible}
            onCancel={handleCancel}
            width={480}
            centered
            destroyOnClose
            footer={[
                <Button key="cancel" onClick={handleCancel} style={{ borderRadius: 8, height: 36 }}>
                    Cancel
                </Button>,
                <Button
                    key="save"
                    type="primary"
                    icon={<SaveOutlined />}
                    loading={isSubmitting || loading}
                    onClick={handleOk}
                    style={{ borderRadius: 8, height: 36, background: "#1677ff", borderColor: "#1677ff" }}
                >
                    {editingRecord ? "Update" : "Save"}
                </Button>,
            ]}
        >
            <Spin spinning={isSubmitting || loading}>
                <Form form={form} layout="vertical" style={{ marginTop: 6 }}>
                    <Row gutter={[12, 0]}>

                        {/* Alert Name */}
                        <Col xs={24}>
                            <Form.Item
                                label={<span style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}>Alert Name</span>}
                                name="alertName"
                                style={{ marginBottom: 10 }}
                                rules={[{ required: true, message: "Please select an alert name" }]}
                            >
                                <Select
                                    size="large"
                                    placeholder="Select alert type"
                                    showSearch
                                    optionFilterProp="children"
                                    disabled={!!editingRecord}
                                >
                                    {ALERT_NAME_OPTIONS.filter(
                                        (name) => !existingNames.includes(name) || name === editingRecord?.alertName
                                    ).map((name) => (
                                        <Option key={name} value={name}>{name}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                            {editingRecord && (
                                <p style={{ fontSize: 11, color: "#9ca3af", marginTop: -6, marginBottom: 10 }}>
                                    Alert name cannot be changed after creation.
                                </p>
                            )}
                        </Col>

                        {/* Days */}
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label={<span style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}>Days Before Expiry</span>}
                                name="days"
                                style={{ marginBottom: 10 }}
                                rules={[
                                    { required: true, message: "Please enter days" },
                                    { type: "number", min: 1, max: 365, message: "1–365 only" },
                                ]}
                            >
                                <InputNumber
                                    size="large"
                                    min={1}
                                    max={365}
                                    addonAfter="days"
                                    style={{ width: "100%" }}
                                    placeholder="e.g., 30"
                                />
                            </Form.Item>
                        </Col>

                        {/* Status */}
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label={<span style={{ fontSize: 13, fontWeight: 600, color: "#4a5568" }}>Status</span>}
                                name="status"
                                style={{ marginBottom: 10 }}
                                rules={[{ required: true, message: "Please select status" }]}
                            >
                                <Select size="large" placeholder="Select Status">
                                    <Option value="Active">
                                        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
                                            Active
                                        </span>
                                    </Option>
                                    <Option value="Inactive">
                                        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#9ca3af", display: "inline-block" }} />
                                            Inactive
                                        </span>
                                    </Option>
                                </Select>
                            </Form.Item>
                        </Col>

                        {/* Edit info */}
                        {editingRecord?.id && (
                            <Col xs={24}>
                                <div style={{ padding: "6px 10px", background: "#f0f9ff", borderRadius: 8, borderLeft: "3px solid #2B6D8F" }}>
                                    <span style={{ fontSize: 12, color: "#1e293b" }}>
                                        Editing ID: <strong>{editingRecord.id}</strong>
                                    </span>
                                </div>
                            </Col>
                        )}

                    </Row>
                </Form>
            </Spin>
        </Modal>
    );
};

export default SetAlertTimeModal;
