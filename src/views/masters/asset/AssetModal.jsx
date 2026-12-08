import React, { useEffect, useState } from "react";
import { Modal, Form, Input, Select, Row, Col, Spin, InputNumber, DatePicker } from "antd";
import { getRequest } from "../../../Helpers";
import dayjs from "dayjs";

const { Option } = Select;
const DATE_FORMAT = "YYYY-MM-DD";

const STATUS_OPTIONS = [
  { value: "ACTIVE",            label: "Active" },
  { value: "UNDER_MAINTENANCE", label: "Under Maintenance" },
  { value: "INACTIVE",          label: "Inactive" },
];

const AssetModal = ({ visible, onClose, mode = "add", assetData = null, onSave }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Dropdowns from backend
  const [categories, setCategories] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [dropLoading, setDropLoading] = useState(false);

  // ── Load all dropdowns when modal opens
  useEffect(() => {
    if (!visible) return;
    const loadDropdowns = async () => {
      setDropLoading(true);
      try {
        const [catRes, facRes, deptRes] = await Promise.all([
          getRequest("asset-categories?isPagination=false&status=ACTIVE"),
          getRequest("locations?isPagination=false&status=ACTIVE"),
          getRequest("departments?isPagination=false&status=ACTIVE"),
        ]);
        setCategories(catRes?.data?.data || []);
        setFacilities(facRes?.data?.data || []);
        setDepartments(deptRes?.data?.data || []);
      } catch {
        // silent fail
      } finally {
        setDropLoading(false);
      }
    };
    loadDropdowns();
  }, [visible]);

  // ── Pre-fill form
  useEffect(() => {
    if (!visible) return;
    if ((mode === "edit" || mode === "view") && assetData) {
      form.setFieldsValue({
        assetName:           assetData.assetName,
        assetCode:           assetData.assetCode,
        assetCategoryId:     assetData.assetCategoryId,
        facilityId:          assetData.facilityId || undefined,
        departmentId:        assetData.departmentId || undefined,
        serialNumber:        assetData.serialNumber,
        manufacturer:        assetData.manufacturer,
        modelNumber:         assetData.modelNumber,
        purchaseDate:        assetData.purchaseDate ? dayjs(assetData.purchaseDate) : undefined,
        purchaseValue:       assetData.purchaseValue,
        warrantyExpiry:      assetData.warrantyExpiry ? dayjs(assetData.warrantyExpiry) : undefined,
        location:            assetData.location,
        lastMaintenanceDate: assetData.lastMaintenanceDate ? dayjs(assetData.lastMaintenanceDate) : undefined,
        nextMaintenanceDate: assetData.nextMaintenanceDate ? dayjs(assetData.nextMaintenanceDate) : undefined,
        status:              assetData.status || "ACTIVE",
      });
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({ status: "ACTIVE" });
    }
  }, [visible, mode, assetData, form]);

  const toISOOrNull = (dayjsVal) =>
    dayjsVal ? dayjsVal.format(DATE_FORMAT) : null;

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const common = {
        assetCode:           values.assetCode?.trim(),
        assetCategoryId:     values.assetCategoryId,
        facilityId:          values.facilityId || null,
        departmentId:        values.departmentId || null,
        serialNumber:        values.serialNumber || null,
        manufacturer:        values.manufacturer || null,
        modelNumber:         values.modelNumber || null,
        purchaseDate:        toISOOrNull(values.purchaseDate),
        purchaseValue:       values.purchaseValue ?? null,
        warrantyExpiry:      toISOOrNull(values.warrantyExpiry),
        location:            values.location || null,
        lastMaintenanceDate: toISOOrNull(values.lastMaintenanceDate),
        nextMaintenanceDate: toISOOrNull(values.nextMaintenanceDate),
      };

      if (mode === "add") {
        await onSave({ assetName: values.assetName.trim(), ...common, status: values.status }, mode, null);
      } else {
        const existing = assetData;
        const updatePayload = { ...common };
        if (values.assetName.trim() !== existing.assetName) {
          updatePayload.assetName = values.assetName.trim();
        }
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
  const title = { add: "Add Asset", edit: "Edit Asset", view: "View Asset" }[mode] || "Asset";

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={handleCancel}
      onOk={isView ? onClose : handleSubmit}
      okText={mode === "add" ? "Save" : "Update"}
      cancelText={isView ? "Close" : "Cancel"}
      okButtonProps={{ style: { display: isView ? "none" : "inline-block" }, loading }}
      width={860}
      centered
      destroyOnHidden
      className="hide-scrollbar"
      styles={{ body: { maxHeight: "75vh", overflowY: "auto", scrollbarWidth: "none" } }}
    >
      <Spin spinning={loading || dropLoading}>
        <Form form={form} layout="vertical" disabled={isView} style={{ marginTop: 10 }}>
          <Row gutter={[16, 0]}>

            {/* Asset Name */}
            <Col xs={24} md={12}>
              <Form.Item label="Asset Name" name="assetName"
                rules={[{ required: true, message: "Asset name is required" }, { min: 2 }, { max: 200 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. CNC Machine Unit 1" size="middle" />
              </Form.Item>
            </Col>

            {/* Asset Code */}
            <Col xs={24} md={12}>
              <Form.Item label="Asset Code" name="assetCode"
                rules={[{ required: true, message: "Asset code is required" }, { max: 50 }]}
                style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. CNC-01" size="middle" style={{ textTransform: "uppercase" }} />
              </Form.Item>
            </Col>

            {/* Asset Category */}
            <Col xs={24} md={12}>
              <Form.Item label="Asset Category" name="assetCategoryId"
                rules={[{ required: true, message: "Asset category is required" }]}
                style={{ marginBottom: 14 }}>
                <Select placeholder="Select category" size="middle" showSearch optionFilterProp="children" allowClear>
                  {categories.map((c) => (
                    <Option key={c.id} value={c.id}>{c.categoryName}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Facility */}
            <Col xs={24} md={12}>
              <Form.Item label="Facility (Location)" name="facilityId" style={{ marginBottom: 14 }}>
                <Select placeholder="Select facility" size="middle" showSearch optionFilterProp="children" allowClear>
                  {facilities.map((f) => (
                    <Option key={f.id} value={f.id}>{f.locationName} ({f.locationCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Department */}
            <Col xs={24} md={12}>
              <Form.Item label="Department" name="departmentId" style={{ marginBottom: 14 }}>
                <Select placeholder="Select department" size="middle" showSearch optionFilterProp="children" allowClear>
                  {departments.map((d) => (
                    <Option key={d.id} value={d.id}>{d.departmentName} ({d.departmentCode})</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Serial Number */}
            <Col xs={24} md={12}>
              <Form.Item label="Serial Number" name="serialNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. SN2023X01" size="middle" />
              </Form.Item>
            </Col>

            {/* Manufacturer */}
            <Col xs={24} md={12}>
              <Form.Item label="Manufacturer" name="manufacturer" style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. Haas, Cummins" size="middle" />
              </Form.Item>
            </Col>

            {/* Model Number */}
            <Col xs={24} md={12}>
              <Form.Item label="Model Number" name="modelNumber" style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. VF-2" size="middle" />
              </Form.Item>
            </Col>

            {/* Purchase Date */}
            <Col xs={24} md={12}>
              <Form.Item label="Purchase Date" name="purchaseDate" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            {/* Purchase Value */}
            <Col xs={24} md={12}>
              <Form.Item label="Purchase Value (₹)" name="purchaseValue" style={{ marginBottom: 14 }}>
                <InputNumber min={0} placeholder="e.g. 1500000" style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            {/* Warranty Expiry */}
            <Col xs={24} md={12}>
              <Form.Item label="Warranty Expiry" name="warrantyExpiry" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            {/* Physical Location */}
            <Col xs={24} md={12}>
              <Form.Item label="Physical Location" name="location" style={{ marginBottom: 14 }}>
                <Input placeholder="e.g. Shop Floor A, Bay 3" size="middle" />
              </Form.Item>
            </Col>

            {/* Last Maintenance Date */}
            <Col xs={24} md={12}>
              <Form.Item label="Last Maintenance Date" name="lastMaintenanceDate" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            {/* Next Maintenance Date */}
            <Col xs={24} md={12}>
              <Form.Item label="Next Maintenance Date" name="nextMaintenanceDate" style={{ marginBottom: 14 }}>
                <DatePicker format={DATE_FORMAT} style={{ width: "100%" }} size="middle" />
              </Form.Item>
            </Col>

            {/* Status */}
            <Col xs={24} md={12}>
              <Form.Item label="Status" name="status"
                rules={[{ required: true, message: "Status is required" }]}
                style={{ marginBottom: 14 }}>
                <Select size="middle">
                  {STATUS_OPTIONS.map((s) => (
                    <Option key={s.value} value={s.value}>{s.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

          </Row>
        </Form>
      </Spin>
    </Modal>
  );
};

export default AssetModal;
