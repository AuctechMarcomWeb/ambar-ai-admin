import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, message, DatePicker, InputNumber, Spin } from "antd";
import { postRequest, putRequest, getRequest } from "../../../Helpers";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;

const OutsourceModal = ({
    visible,
    onClose,
    mode = "add",
    recordData = null,
    onSuccess,
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [dropdownLoading, setDropdownLoading] = useState(false);
    const [camps, setCamps] = useState([]);
    const [fundPools, setFundPools] = useState([]);
    const [lastPayoutDate, setLastPayoutDate] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(dayjs()); // Track selected month

    // Fetch dropdown options when modal opens
    useEffect(() => {
        if (visible) {
            fetchCamps();
            fetchLastPayoutDate();
            // Fetch fund pools for current month initially
            fetchFundPools(dayjs());
        }
    }, [visible]);

    // Refetch fund pools when month changes
    const handleMonthChange = (date) => {
        setSelectedMonth(date);
        if (date) {
            fetchFundPools(date);
        }
    };

    const fetchLastPayoutDate = async () => {
        try {
            const response = await getRequest("PartnerPayout/last-payout-date");
            if (response?.data?.success && response?.data?.data?.lastPayoutDate) {
                // Last payout date ke next month se allow karenge
                const payoutDate = dayjs(response.data.data.lastPayoutDate);
                const nextMonth = payoutDate.add(1, 'month').startOf('month');
                setLastPayoutDate(nextMonth);
            }
        } catch (error) {
            console.error("Error fetching last payout date:", error);
        }
    };

    const fetchCamps = async () => {
        setDropdownLoading(true);
        try {
            const campsRes = await getRequest("Camps?PageSize=1000");
            if (campsRes?.data?.success) {
                setCamps(campsRes.data.data || []);
            }
        } catch (error) {
            console.error("Error fetching camps:", error);
            message.error("Failed to load camps");
        } finally {
            setDropdownLoading(false);
        }
    };

    const fetchFundPools = async (monthDate) => {
        setDropdownLoading(true);
        try {
            const month = monthDate.month() + 1; // dayjs month is 0-indexed
            const year = monthDate.year();

            const params = new URLSearchParams();
            params.append("Month", String(month));
            params.append("Year", String(year));
            params.append("PageSize", "1000");

            const response = await getRequest(`FundPoolReport?${params.toString()}`);

            if (response?.data?.success) {
                const rows = response.data.data?.rows || [];
                // Map to include currentBalance (use currentBalance for display and validation)
                const mappedPools = rows.map((row) => ({
                    id: row.fundPoolId,
                    code: row.fundPoolCode,
                    name: row.fundPoolName,
                    status: row.status,
                    currentBalance: Number(row.currentBalance || 0),
                    netTotal: Number(row.netTotal || 0),
                    balance: Number(row.currentBalance || 0), // Use currentBalance
                }));
                setFundPools(mappedPools);
            }
        } catch (error) {
            console.error("Error fetching fund pools:", error);
            message.error("Failed to load fund pools");
            setFundPools([]);
        } finally {
            setDropdownLoading(false);
        }
    };

    useEffect(() => {
        if (visible) {
            if ((mode === "edit" || mode === "view") && recordData) {
                form.setFieldsValue({
                    month: recordData.month ? dayjs(recordData.month, "YYYY-MM") : null,
                    campId: recordData.campId,
                    fundPoolId: recordData.fundPoolId,
                    amount: recordData.amount,
                    remarks: recordData.remarks || recordData.purpose || "",
                    referenceNo: recordData.referenceNo || "",
                    status: recordData.status || "Active",
                });
            } else if (mode === "add") {
                form.resetFields();
                form.setFieldsValue({
                    month: dayjs(), // Default to current month
                    status: "Active",
                });
            }
        }
    }, [visible, mode, recordData, form]);

    // ========== API CALLS ==========
    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            // Check if selected fund pool has zero balance
            const selectedFundPool = fundPools.find(pool => pool.id === values.fundPoolId);
            if (selectedFundPool && selectedFundPool.balance <= 0) {
                message.error(
                    `Cannot proceed: Selected fund pool "${selectedFundPool.name}" has zero or negative balance. Please select a fund pool with sufficient balance.`
                );
                setLoading(false);
                return;
            }

            // Check if amount exceeds fund pool balance
            if (selectedFundPool && values.amount > selectedFundPool.balance) {
                message.error(
                    `Insufficient balance in fund pool "${selectedFundPool.name}". Available: AED ${selectedFundPool.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}, Required: AED ${Number(values.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                );
                setLoading(false);
                return;
            }

            // Current date (internally send karna hai)
            const currentDate = dayjs().format("YYYY-MM-DD");

            // Selected month by user
            const selectedMonthValue = values.month ? dayjs(values.month).format("YYYY-MM") : dayjs().format("YYYY-MM");

            // Remarks ko purpose me bhejenge, agar empty hai to "NA"
            const purposeValue = values.remarks?.trim() || "NA";

            const payload = {
                date: currentDate, // Current date (internal)
                month: selectedMonthValue, // User selected month
                campId: values.campId,
                fundPoolId: values.fundPoolId,
                amount: values.amount,
                mode: "Cash", // Default to Cash (internal)
                purpose: purposeValue, // Remarks → Purpose (or "NA")
                remarks: values.remarks?.trim() || "", // Original remarks
                referenceNo: values.referenceNo || "",
            };

            let response;

            if (mode === "add") {
                // POST - Create new record
                response = await postRequest({
                    url: "OutsourceMoney",
                    cred: payload,
                });
            } else if (mode === "edit") {
                // PUT - Update existing record
                response = await putRequest({
                    url: `OutsourceMoney/${recordData?.id}`,
                    cred: payload,
                });
            }

            if (response?.data?.success) {
                message.success(
                    mode === "add"
                        ? "Outsource money added successfully!"
                        : "Outsource money updated successfully!",
                );
                form.resetFields();
                onSuccess?.(); // Refresh parent list
                onClose();
            } else {
                message.error(
                    response?.data?.message ||
                    (mode === "add" ? "Failed to add record" : "Failed to update record"),
                );
            }
        } catch (error) {
            console.error("Error saving outsource money:", error);
            message.error(
                error?.response?.data?.message ||
                (mode === "add" ? "Failed to add record" : "Failed to update record"),
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        form.resetFields();
        onClose();
    };

    const isViewMode = mode === "view";
    const isEditMode = mode === "edit";
    const isAddMode = mode === "add";

    const getTitle = () => {
        if (isAddMode) return "Add Outsource Money";
        if (isEditMode) return "Edit Outsource Money";
        return "View Outsource Money Details";
    };

    return (
        <Modal
            title={getTitle()}
            open={visible}
            onOk={handleSubmit}
            onCancel={handleCancel}
            width={800}
            centered
            destroyOnClose
            confirmLoading={loading}
            okText={isAddMode ? "Save" : "Update"}
            cancelText={isViewMode ? "Close" : "Cancel"}
            okButtonProps={{
                style: { display: isViewMode ? "none" : "inline-block" },
            }}
            styles={{
                body: {
                    maxHeight: "70vh",
                    overflowY: "auto",
                    paddingTop: 12,
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                },
            }}
        >
            <Spin spinning={dropdownLoading} tip="Loading options...">
                <Form
                    form={form}
                    layout="vertical"
                    disabled={isViewMode}
                    style={{ marginTop: 10 }}
                >
                    <Row gutter={[16, 0]}>
                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Month"
                                name="month"
                                rules={[{ required: true, message: "Please select month" }]}
                                style={{ marginBottom: 14 }}
                            >
                                <DatePicker
                                    picker="month"
                                    format="MMM YYYY"
                                    style={{ width: "100%" }}
                                    size="middle"
                                    placeholder="Select month"
                                    onChange={handleMonthChange}
                                    disabledDate={(current) => {
                                        if (!current || !lastPayoutDate) return false;
                                        // Disable months before or equal to last payout month
                                        return current.isBefore(lastPayoutDate, 'month');
                                    }}
                                />
                            </Form.Item>
                        </Col>

                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Camp"
                                name="campId"
                                rules={[{ required: true, message: "Please select camp" }]}
                                style={{ marginBottom: 14 }}
                            >
                                <Select
                                    placeholder="Select camp"
                                    size="middle"
                                    showSearch
                                    optionFilterProp="children"
                                    loading={dropdownLoading}
                                >
                                    {camps.map((camp) => (
                                        <Option key={camp.id} value={camp.id}>
                                            {camp.name}
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Fund Pool"
                                name="fundPoolId"
                                rules={[{ required: true, message: "Please select fund pool" }]}
                                style={{ marginBottom: 14 }}
                            >
                                <Select
                                    placeholder="Select fund pool"
                                    size="middle"
                                    showSearch
                                    optionFilterProp="label"
                                    popupMatchSelectWidth={false}
                                    dropdownStyle={{ minWidth: 380 }}
                                    loading={dropdownLoading}
                                    options={fundPools.map((pool) => ({
                                        value: pool.id,
                                        label: pool.name,
                                        searchLabel: pool.name,
                                        pool,
                                    }))}
                                    optionRender={(option) => {
                                        const p = option.data.pool;
                                        const bal = Number(p.balance || 0);
                                        return (
                                            <div
                                                style={{
                                                    display: "flex",
                                                    justifyContent: "space-between",
                                                    alignItems: "center",
                                                    gap: 8,
                                                    padding: "4px 0",
                                                }}
                                            >
                                                <span style={{ fontWeight: 600, color: "#111" }}>
                                                    {p.name}
                                                </span>
                                                <span
                                                    style={{
                                                        fontSize: 12,
                                                        fontWeight: 700,
                                                        whiteSpace: "nowrap",
                                                        color: bal < 0 ? "#dc2626" : "#16a34a",
                                                    }}
                                                >
                                                    Bal: {bal.toLocaleString("en-US", {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2
                                                    })}
                                                </span>
                                            </div>
                                        );
                                    }}
                                    filterOption={(input, option) =>
                                        (option?.label || "")
                                            .toLowerCase()
                                            .includes(input.toLowerCase())
                                    }
                                />
                            </Form.Item>
                        </Col>

                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Amount (AED)"
                                name="amount"
                                rules={[
                                    { required: true, message: "Please enter amount" },
                                    { type: "number", min: 0.01, message: "Amount must be greater than 0" }
                                ]}
                                style={{ marginBottom: 14 }}
                            >
                                <InputNumber
                                    placeholder="Enter amount"
                                    style={{ width: "100%" }}
                                    size="middle"
                                    min={0.01}
                                    step={0.01}
                                    precision={2}
                                    prefix="AED"
                                />
                            </Form.Item>
                        </Col>




                        {/* <Col xs={24} md={12}>
                        <Form.Item
                            label="Reference No"
                            name="referenceNo"
                            style={{ marginBottom: 14 }}
                        >
                            <Input placeholder="Enter reference number" size="middle" />
                        </Form.Item>
                    </Col> */}

                        <Col xs={24}>
                            <Form.Item
                                label="Purpose / Remarks"
                                name="remarks"
                                style={{ marginBottom: 14 }}
                            >
                                <TextArea
                                    placeholder="Enter remarks "
                                    maxLength={300}
                                    showCount
                                    style={{
                                        height: 80,
                                        resize: "none",
                                    }}
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Spin>
        </Modal>
    );
};

export default OutsourceModal;
