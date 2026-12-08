import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin } from "antd";
import { getRequest } from "../../../Helpers";

const { Option } = Select;

const LOCATION_TYPE_OPTIONS = [
  "PLANT", "WAREHOUSE", "DEPOT", "OFFICE", "FACTORY", "SHOWROOM", "STORE",
];

const LocationModal = ({ visible, onClose, mode = "add", locationData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Companies dropdown — backend se load
  const [companies, setCompanies] = useState([]);
  const [companiesLoading, setCompaniesLoading] = useState(false);

  // ── Load active companies for dropdown
  useEffect(() => {
    if (!visible) return;
    const loadCompanies = async () => {
      setCompaniesLoading(true);
      try {
        const res = await getRequest("companies?isPagination=false&status=ACTIVE");
        setCompanies(res?.data?.data || []);
      } catch {
        // silent fail — user will see empty dropdown
      } finally {
        setCompaniesLoading(false);
      }
    };
    loadCompanies();
  }, [visible]);

  // ── Pre-fill form
  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && locationData) {
      form.setFieldsValue({
        locationName: locationData.locationName,
        locationCode: locationData.locationCode,
        companyId: locationData.companyId,         // UUID
        locationType: locationData.locationType,
        city: locationData.city,
        status: locationData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, locationData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (mode === "add") {
        const payload = {
          locationName: values.locationName.trim(),
          locationCode: values.locationCode.trim().toUpperCase(),
          companyId: values.companyId,
          locationType: values.locationType,
          city: values.city.trim(),
          status: values.status,
        };
        await onSave(payload, mode, null);

      } else {
        const existing = locationData;
        const updatePayload = {};

        if (values.locationName.trim() !== existing.locationName)
          updatePayload.locationName = values.locationName.trim();
        if (values.locationCode.trim().toUpperCase() !== existing.locationCode)
          updatePayload.locationCode = values.locationCode.trim().toUpperCase();
        if (values.companyId !== existing.companyId)
          updatePayload.companyId = values.companyId;
        if (values.locationType !== existing.locationType)
          updatePayload.locationType = values.locationType;
        if (values.city.trim() !== existing.city)
          updatePayload.city = values.city.trim();

        const statusChanged = values.status !== existing.status;

        await onSave(
          { updatePayload, statusPayload: statusChanged ? values.status : null },
          mode,
          existing.id,
        );
      }

      form.resetFields();
      onClose();
    } catch (err) {
      // API error shown in parent
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => { form.resetFields(); onClose(); };
  const isView = mode === "view";
  const title = mode === "add" ? "Add Location" : mode === "edit" ? "Edit Location" : "View Location";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={700}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "70vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* Location Name */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Location Name"
                name="locationName"
                rules={[
                  { required: true, message: "Location name is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 150, message: "Maximum 150 characters" },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input placeholder="e.g. Indore Main Plant" size="middle" />
              </Form.Item>
            </Col>

            {/* Location Code */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Location Code"
                name="locationCode"
                rules={[
                  { required: true, message: "Location code is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 20, message: "Maximum 20 characters" },
                  {
                    pattern: /^[A-Za-z0-9-]+$/,
                    message: "Only letters, numbers and hyphen allowed",
                  },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input
                  placeholder="e.g. IND-01"
                  size="middle"
                  style={{ textTransform: "uppercase" }}
                />
              </Form.Item>
            </Col>

            {/* Company */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Company"
                name="companyId"
                rules={[{ required: true, message: "Company is required" }]}
                style={{ marginBottom: 14 }}
              >
                <Select
                  placeholder={companiesLoading ? "Loading..." : "Select company"}
                  size="middle"
                  showSearch
                  loading={companiesLoading}
                  optionFilterProp="children"
                  allowClear
                >
                  {companies.map((c) => (
                    <Option key={c.id} value={c.id}>
                      {c.companyName} ({c.companyCode})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Location Type */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Location Type"
                name="locationType"
                rules={[{ required: true, message: "Location type is required" }]}
                style={{ marginBottom: 14 }}
              >
                <Select placeholder="Select type" size="middle" showSearch allowClear>
                  {LOCATION_TYPE_OPTIONS.map((t) => (
                    <Option key={t} value={t}>{t}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* City */}
            <Col xs={24} md={12}>
              <Form.Item
                label="City"
                name="city"
                rules={[
                  { required: true, message: "City is required" },
                  { min: 2, message: "Minimum 2 characters" },
                  { max: 100, message: "Maximum 100 characters" },
                ]}
                style={{ marginBottom: 14 }}
              >
                <Input placeholder="e.g. Indore" size="middle" />
              </Form.Item>
            </Col>

            {/* Status */}
            <Col xs={24} md={12}>
              <Form.Item
                label="Status"
                name="status"
                rules={[{ required: true, message: "Status is required" }]}
                style={{ marginBottom: 14 }}
              >
                <Select placeholder="Select status" size="middle">
                  <Option value="ACTIVE">Active</Option>
                  <Option value="INACTIVE">Inactive</Option>
                </Select>
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default LocationModal;
