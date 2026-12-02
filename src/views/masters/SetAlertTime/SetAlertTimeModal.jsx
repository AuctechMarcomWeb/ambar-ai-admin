import React, { useEffect, useState } from "react";
import { Modal, Form, InputNumber, Select, Button, Spin, Row, Col } from "antd";
import { SaveOutlined, ClockCircleOutlined } from "@ant-design/icons";

const { Option } = Select;

// ========== OPTIONS (as per proposal 8.1 / 8.2 / 7.4) ==========
export const ALERT_NAME_OPTIONS = [
    { name: "Excessive Gate Waiting", module: "Transport" },
    { name: "Loading / Unloading Delay", module: "Transport" },
    { name: "Dispatch Delay", module: "Transport" },
    { name: "Delivery Delay", module: "Transport" },
    { name: "Overdue Vehicle Return", module: "Transport" },
    { name: "Missing POD", module: "Transport" },
    { name: "Pending Expense Approval", module: "Expense" },
    { name: "Overdue Employee Task", module: "Work Allocation" },
    { name: "Document Expiry", module: "Compliance" },
    { name: "Pending Maintenance Action", module: "Maintenance" },
    { name: "Overdue Purchase / Delivery", module: "Purchase" },
    { name: "Material Not Returned", module: "Material Outward" },
    { name: "Missing Operational Update", module: "Transport" },
    { name: "Unresolved Exception", module: "Monitoring" },
];

const TRIGGER_OPTIONS = ["Before Due / Expiry", "After Delay / Overdue"];
const UNIT_OPTIONS = ["Minutes", "Hours", "Days"];
const FREQUENCY_OPTIONS = ["Once", "Every 30 Minutes", "Hourly", "Twice Daily", "Daily", "Every 2 Days", "Every 7 Days"];
const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Critical"];
const CHANNEL_OPTIONS = ["In-App", "Email", "Push"];

const labelStyle = { fontSize: 13, fontWeight: 600, color: "#4a5568" };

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
                form.setFieldsValue({ ...editingRecord });
            } else {
                form.resetFields();
                form.setFieldsValue({
                    status: "Active",
                    triggerType: "After Delay / Overdue",
                    thresholdValue: 30,
                    thresholdUnit: "Minutes",
                    reminderFrequency: "Hourly",
                    escalateAfter: 2,
                    escalateUnit: "Hours",
                    priority: "Medium",
                    channels: ["In-App", "Push"],
                });
            }
        }
    }, [visible, editingRecord, form]);

    // Alert name -> module auto fill
    const handleAlertNameChange = (name) => {
        const found = ALERT_NAME_OPTIONS.find((a) => a.name === name);
        form.setFieldsValue({
            module: found?.module,
            triggerType: name === "Document Expiry" ? "Before Due / Expiry" : "After Delay / Overdue",
            thresholdUnit: name === "Document Expiry" ? "Days" : form.getFieldValue("thresholdUnit"),
        });
    };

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
            width={640}
            centered
            destroyOnHidden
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
                        <Col xs={24} sm={14}>
                            <Form.Item
                                label={<span style={labelStyle}>Alert Name</span>}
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
                                    onChange={handleAlertNameChange}
                                >
                                    {ALERT_NAME_OPTIONS.filter(
                                        (a) => !existingNames.includes(a.name) || a.name === editingRecord?.alertName
                                    ).map((a) => (
                                        <Option key={a.name} value={a.name}>{a.name}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                            {editingRecord && (
                                <p style={{ fontSize: 11, color: "#9ca3af", marginTop: -6, marginBottom: 10 }}>
                                    Alert name cannot be changed after creation.
                                </p>
                            )}
                        </Col>

                        {/* Module (auto) */}
                        <Col xs={24} sm={10}>
                            <Form.Item
                                label={<span style={labelStyle}>Module</span>}
                                name="module"
                                style={{ marginBottom: 10 }}
                            >
                                <Select size="large" placeholder="Auto from alert" disabled>
                                    {[...new Set(ALERT_NAME_OPTIONS.map((a) => a.module))].map((m) => (
                                        <Option key={m} value={m}>{m}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>

                        {/* Trigger */}
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label={<span style={labelStyle}>Trigger</span>}
                                name="triggerType"
                                style={{ marginBottom: 10 }}
                                rules={[{ required: true, message: "Please select trigger" }]}
                            >
                                <Select size="large" placeholder="Select trigger">
                                    {TRIGGER_OPTIONS.map((t) => (
                                        <Option key={t} value={t}>{t}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>

                        {/* Threshold */}
                        <Col xs={14} sm={7}>
                            <Form.Item
                                label={<span style={labelStyle}>Threshold</span>}
                                name="thresholdValue"
                                style={{ marginBottom: 10 }}
                                rules={[
                                    { required: true, message: "Please enter threshold" },
                                    { type: "number", min: 1, max: 999, message: "1–999 only" },
                                ]}
                            >
                                <InputNumber size="large" min={1} max={999} style={{ width: "100%" }} placeholder="e.g., 30" />
                            </Form.Item>
                        </Col>
                        <Col xs={10} sm={5}>
                            <Form.Item
                                label={<span style={labelStyle}>Unit</span>}
                                name="thresholdUnit"
                                style={{ marginBottom: 10 }}
                                rules={[{ required: true, message: "Unit" }]}
                            >
                                <Select size="large">
                                    {UNIT_OPTIONS.map((u) => (
                                        <Option key={u} value={u}>{u}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>

                        {/* Reminder Frequency */}
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label={<span style={labelStyle}>Reminder Frequency</span>}
                                name="reminderFrequency"
                                style={{ marginBottom: 10 }}
                                rules={[{ required: true, message: "Please select frequency" }]}
                            >
                                <Select size="large" placeholder="Select frequency">
                                    {FREQUENCY_OPTIONS.map((f) => (
                                        <Option key={f} value={f}>{f}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>

                        {/* Escalate After */}
                        <Col xs={14} sm={7}>
                            <Form.Item
                                label={<span style={labelStyle}>Escalate After</span>}
                                name="escalateAfter"
                                style={{ marginBottom: 10 }}
                                rules={[{ type: "number", min: 1, max: 999, message: "1–999 only" }]}
                            >
                                <InputNumber size="large" min={1} max={999} style={{ width: "100%" }} placeholder="e.g., 2" />
                            </Form.Item>
                        </Col>
                        <Col xs={10} sm={5}>
                            <Form.Item
                                label={<span style={labelStyle}>Unit</span>}
                                name="escalateUnit"
                                style={{ marginBottom: 10 }}
                            >
                                <Select size="large">
                                    {UNIT_OPTIONS.map((u) => (
                                        <Option key={u} value={u}>{u}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>

                        {/* Priority */}
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label={<span style={labelStyle}>Priority</span>}
                                name="priority"
                                style={{ marginBottom: 10 }}
                                rules={[{ required: true, message: "Please select priority" }]}
                            >
                                <Select size="large" placeholder="Select priority">
                                    {PRIORITY_OPTIONS.map((p) => (
                                        <Option key={p} value={p}>{p}</Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>

                        {/* Status */}
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label={<span style={labelStyle}>Status</span>}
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

                        {/* Channels */}
                        <Col xs={24}>
                            <Form.Item
                                label={<span style={labelStyle}>Notification Channels</span>}
                                name="channels"
                                style={{ marginBottom: 10 }}
                                rules={[{ required: true, message: "Select at least one channel" }]}
                            >
                                <Select size="large" mode="multiple" placeholder="Select channels">
                                    {CHANNEL_OPTIONS.map((c) => (
                                        <Option key={c} value={c}>{c}</Option>
                                    ))}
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
