import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Row,
  Col,
  message,
  Spin,
} from "antd";
import {
  CloseOutlined,
  EyeOutlined,
  FileOutlined,
  SaveOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { getRequest, fileUpload, request } from "../../../Helpers";

dayjs.extend(customParseFormat);

const { Option } = Select;
const dateFormat = "DD/MM/YYYY";
const dateInputFormats = ["YYYY-MM-DD", "DD/MM/YYYY", "YYYY/MM/DD"];
const labelStyle = { fontSize: 12, fontWeight: 600 };
const formItemStyle = { marginBottom: 8 };
const controlStyle = { height: 32 };
const datePickerStyle = { width: "100%", height: 32 };
const cloudinaryFolder = "staff-documents";

const staffDocumentUploadFields = [
  {
    name: "emiratesIdDocument",
    label: "Emirates ID Document",
    urlField: "EmiratesIdDocumentUrl",
    responseUrlField: "emiratesIdDocumentUrl",
  },
  {
    name: "passportDocument",
    label: "Passport Document",
    urlField: "PassportDocumentUrl",
    responseUrlField: "passportDocumentUrl",
  },
  {
    name: "labourCardDocument",
    label: "Labour Card Document",
    urlField: "LabourCardDocumentUrl",
    responseUrlField: "labourCardDocumentUrl",
  },
  {
    name: "iloeDocument",
    label: "ILOE Document",
    urlField: "IloeDocumentUrl",
    responseUrlField: "iloeDocumentUrl",
  },
  {
    name: "insuranceDocument",
    label: "Insurance Document",
    urlField: "InsuranceDocumentUrl",
    responseUrlField: "insuranceDocumentUrl",
  },
];

const getDateValue = (value) => {
  if (!value) return null;
  if (dayjs.isDayjs(value)) return value;
  const parsedDate = dayjs(value, dateInputFormats, true);
  if (parsedDate.isValid()) return parsedDate;
  const fallbackDate = dayjs(value);
  return fallbackDate.isValid() ? fallbackDate : null;
};

const formatDateForApi = (value) => {
  if (!value) return "";
  const parsedDate = dayjs(value);
  return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : "";
};

const extractUploadUrl = (response) => {
  const responseData = response?.data ?? response;
  const data = responseData?.data ?? responseData;
  if (typeof data === "string") return data;

  return (
    data?.url ||
    data?.data?.url ||
    data?.secureUrl ||
    data?.secure_url ||
    data?.fileUrl ||
    data?.fileURL ||
    data?.imageUrl ||
    data?.documentUrl ||
    data?.path ||
    data?.publicUrl ||
    data?.result?.url ||
    data?.result?.secureUrl ||
    ""
  );
};

const getFileUrl = (file) =>
  file?.url || file?.thumbUrl || extractUploadUrl(file?.response);

const getFileUrls = (files = []) =>
  files.map(getFileUrl).filter(Boolean).join(",");

const isImageUrl = (url = "") =>
  /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(url.split("?")[0]);

const isImageFile = (file) => {
  const url = getFileUrl(file);
  return (
    file?.type?.startsWith("image/") || isImageUrl(url || file?.name || "")
  );
};

const getExistingDocumentFileList = (documentValue, label) => {
  if (!documentValue) return [];
  if (Array.isArray(documentValue)) return documentValue;

  if (typeof documentValue !== "string") {
    return [
      {
        uid: `existing-${label}`,
        name: label,
        status: "done",
      },
    ];
  }

  return documentValue
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean)
    .map((url, index) => ({
      uid: `existing-${label}-${index}`,
      name: url.split("/").pop()?.split("?")[0] || `${label} ${index + 1}`,
      status: "done",
      url,
      thumbUrl: isImageUrl(url) ? url : undefined,
    }));
};

const appendFormValue = (formData, key, value) => {
  formData.append(key, value ?? "");
};

const buildStaffFormData = (values) => {
  const formData = new FormData();

  const fields = [
    ["Name", values.name],
    ["CompanyId", values.companyId || ""],
    ["CompanyName", values.companyName || ""],
    ["Designation", values.designation || ""],
    ["JobTitle", values.designationId || ""],
    ["Contact", values.contact || ""],
    ["Email", values.email || ""],
    ["Address", values.address || ""],
    ["Username", values.username || ""],
    ["Password", values.password || "Pass@123"],
    ["LoginAccess", values.loginAccess || "enabled"],
    ["Status", values.status || "Active"],
    ["Remarks", values.remarks || ""],
    ["EmiratesId", values.emiratesId || ""],
    ["PassportNo", values.passportNo || ""],
    ["LabourCardNo", values.LabourCardNo || ""],
    ["DateOfBirth", formatDateForApi(values.DateOfBirth)],
    ["FitnessExpireDM", formatDateForApi(values.FitnessExpireDM)],
    ["IloeNo", values.IloeNo || ""],
    ["InsuranceNo", values.InsuranceNo || ""],
    ["Nationality", values.nationality || ""],
    ["MoveInDate", formatDateForApi(values.moveInDate)],
    ["EmiratesIdIssueDate", formatDateForApi(values.emiratesIdIssueDate)],
    ["EmiratesIdExpiryDate", formatDateForApi(values.emiratesIdExpiryDate)],
    ["PassportIssueDate", formatDateForApi(values.passportIssueDate)],
    ["PassportExpiryDate", formatDateForApi(values.passportExpiryDate)],
    ["LabourCardIssueDate", formatDateForApi(values.labourCardIssueDate)],
    ["LabourCardExpiryDate", formatDateForApi(values.labourCardExpiryDate)],
    ["IloeIssueDate", formatDateForApi(values.iloeIssueDate)],
    ["IloeExpiryDate", formatDateForApi(values.iloeExpiryDate)],
    ["InsuranceIssueDate", formatDateForApi(values.insuranceIssueDate)],
    ["InsuranceExpiryDate", formatDateForApi(values.insuranceExpiryDate)],
  ];

  fields.forEach(([key, value]) => appendFormValue(formData, key, value));

  staffDocumentUploadFields.forEach(({ name, urlField }) => {
    appendFormValue(formData, urlField, getFileUrls(values[name]) || "");
  });

  return formData;
};

const StaffModal = ({ visible, onClose, mode, staffData, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingDocumentCount, setUploadingDocumentCount] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");
  const [designations, setDesignations] = useState([]);
  const [designationLoading, setDesignationLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [companyLoading, setCompanyLoading] = useState(false);

  const fetchDesignations = async () => {
    try {
      setDesignationLoading(true);
      const response = await getRequest("Designations/active");
      const list = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      // setDesignations(list.map((item) => item?.name).filter(Boolean));
      setDesignations(
        list
          .map((item) => ({
            id: item?.id,
            name: item?.name,
          }))
          .filter((item) => item.id && item.name)
      );
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Failed to fetch designations",
      );
    } finally {
      setDesignationLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      setCompanyLoading(true);
      const response = await getRequest("Companies?pageNumber=1&pageSize=1000");
      const list = Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

      setCompanies(
        list
          .map((item) => ({
            id: item.id,
            companyName: item.companyName || item.name,
          }))
          .filter((item) => item.id && item.companyName),
      );
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Failed to fetch companies",
      );
    } finally {
      setCompanyLoading(false);
    }
  };

  // Fetch staff details for edit mode
  useEffect(() => {
    if (!visible) return;

    fetchDesignations();
    fetchCompanies();

    if (mode === "edit" && staffData?.id) {
      fetchStaffDetails(staffData.id);
    } else if (mode === "add") {
      form.resetFields();
      form.setFieldsValue({
        loginAccess: "enabled",
        status: "Active",
      });
    }
  }, [visible, mode, staffData, form]);

  const fetchStaffDetails = async (id) => {
    try {
      setLoading(true);
      const response = await getRequest(`Staff/${id}`);

      if (response?.data?.success) {
        const data = response.data.data;
        form.setFieldsValue({
          name: data.name || "",
          contact: data.contact || "",
          email: data.email || "",
          address: data.address || "",
          emiratesId: data.emiratesId || "",
          emiratesIdIssueDate: getDateValue(data.emiratesIdIssueDate),
          emiratesIdExpiryDate: getDateValue(data.emiratesIdExpiryDate),
          passportNo: data.passportNo || data.passport || "",
          LabourCardNo: data.LabourCardNo || data.labourCardNo || "",
          DateOfBirth: getDateValue(data.DateOfBirth || data.dateOfBirth),
          FitnessExpireDM: getDateValue(
            data.FitnessExpireDM || data.fitnessExpireDM,
          ),
          IloeNo: data.IloeNo || data.iloeNo || "",
          InsuranceNo: data.InsuranceNo || data.insuranceNo || "",
          passportIssueDate: getDateValue(data.passportIssueDate),
          passportExpiryDate: getDateValue(data.passportExpiryDate),
          labourCardIssueDate: getDateValue(data.labourCardIssueDate),
          labourCardExpiryDate: getDateValue(data.labourCardExpiryDate),
          iloeIssueDate: getDateValue(data.iloeIssueDate),
          iloeExpiryDate: getDateValue(data.iloeExpiryDate),
          insuranceIssueDate: getDateValue(data.insuranceIssueDate),
          insuranceExpiryDate: getDateValue(data.insuranceExpiryDate),
          nationality: data.nationality || "",
          companyId: data.companyId || data.companyID || data.company?.id,
          companyName: data.companyName || data.company?.companyName || "",
          designation: data.designation || "",
          moveInDate: getDateValue(data.moveInDate),
          username: data.username || "",
          password: data.password || "********",
          loginAccess: data.loginAccess || "enabled",
          status: data.status || "Active",
          remarks: data.remarks || "",
          ...staffDocumentUploadFields.reduce(
            (documents, { name, label, responseUrlField }) => ({
              ...documents,
              [name]: getExistingDocumentFileList(
                data[responseUrlField] || data[name],
                label,
              ),
            }),
            {},
          ),
        });
      } else {
        message.error(
          response?.data?.message || "Failed to fetch staff details",
        );
      }
    } catch (error) {
      console.error("Error fetching staff details:", error);
      message.error(
        error?.response?.data?.message || "Failed to fetch staff details",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      const values = form.getFieldsValue(true);

      const selectedDesignation = designations.find(
        (item) => item.name === values.designation
      );

      values.designationId = selectedDesignation?.id || "";
      const hasUploadingDocuments = staffDocumentUploadFields.some(({ name }) =>
        values[name]?.some((file) => file.status === "uploading"),
      );

      if (hasUploadingDocuments) {
        message.warning("Please wait until document upload completes");
        return;
      }

      setIsSubmitting(true);

      const formData = buildStaffFormData(values);

      let response;
      if (mode === "add") {
        response = await request({
          method: "post",
          url: "Staff",
          cred: formData,
        });
      } else if (mode === "edit" && staffData?.id) {
        response = await request({
          method: "put",
          url: `Staff/${staffData.id}`,
          cred: formData,
        });
      }

      if (response?.data?.success) {
        message.success(
          mode === "add"
            ? "Staff added successfully!"
            : "Staff updated successfully!",
        );
        form.resetFields();
        setUploadingDocumentCount(0);
        onClose();
        if (onSuccess) onSuccess();
      } else {
        message.error(response?.data?.message || "Operation failed");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      message.error(error?.response?.data?.message || "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setPreviewOpen(false);
    setPreviewImage("");
    setPreviewTitle("");
    setUploadingDocumentCount(0);
    onClose();
  };

  const getTitle = () => {
    if (mode === "add") return "Add Staff";
    if (mode === "edit") return "Edit Staff";
    return "Staff Details";
  };

  const isViewMode = mode === "view";

  const updateDocumentFile = (fieldName, uid, patch) => {
    const currentFiles = form.getFieldValue(fieldName) || [];
    form.setFieldValue(
      fieldName,
      currentFiles.map((file) =>
        file.uid === uid ? { ...file, ...patch } : file,
      ),
    );
  };

  const handleNativeFileUpload = async (fieldName, event) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";

    if (!selectedFiles.length) return;

    const uploadItems = selectedFiles.map((file, index) => ({
      uid: `${fieldName}-${Date.now()}-${index}-${file.name}`,
      name: file.name,
      status: "uploading",
      type: file.type,
      originFileObj: file,
    }));

    form.setFieldValue(fieldName, [
      ...(form.getFieldValue(fieldName) || []),
      ...uploadItems,
    ]);
    setUploadingDocumentCount((count) => count + uploadItems.length);

    await Promise.all(
      uploadItems.map(async (uploadItem) => {
        const formData = new FormData();
        formData.append("File", uploadItem.originFileObj);
        formData.append("Folder", cloudinaryFolder);

        try {
          const response = await fileUpload({
            url: "Cloudinary/upload",
            cred: formData,
          });
          const uploadedUrl = extractUploadUrl(response);

          if (!uploadedUrl) {
            throw new Error("Upload completed but URL was not returned");
          }

          updateDocumentFile(fieldName, uploadItem.uid, {
            status: "done",
            url: uploadedUrl,
            thumbUrl:
              uploadItem.type?.startsWith("image/") || isImageUrl(uploadedUrl)
                ? uploadedUrl
                : undefined,
            response: response?.data,
          });
        } catch (error) {
          console.error("Cloudinary upload failed:", error);
          updateDocumentFile(fieldName, uploadItem.uid, {
            status: "error",
            error,
          });
          message.error(
            error?.response?.data?.message ||
            `${uploadItem.name} upload failed`,
          );
        } finally {
          setUploadingDocumentCount((count) => Math.max(count - 1, 0));
        }
      }),
    );
  };

  const handleRemoveDocumentFile = (fieldName, uid) => {
    const currentFiles = form.getFieldValue(fieldName) || [];
    form.setFieldValue(
      fieldName,
      currentFiles.filter((file) => file.uid !== uid),
    );
  };

  const handlePreview = async (file) => {
    const fileUrl = getFileUrl(file);
    if (!fileUrl) return;

    if (isImageFile(file)) {
      setPreviewImage(fileUrl);
      setPreviewTitle(file.name || "Document Preview");
      setPreviewOpen(true);
      return;
    }

    window.open(fileUrl, "_blank", "noopener,noreferrer");
  };

  const isUploadingDocuments = uploadingDocumentCount > 0;
  const renderDocumentUploadField = ({ name, label }) => (
    <Col xs={24} sm={12} lg={8} key={name}>
      <Form.Item
        label={<span style={labelStyle}>{label}</span>}
        style={formItemStyle}
      >
        <Form.Item shouldUpdate noStyle>
          {() => {
            const files = form.getFieldValue(name) || [];
            const inputId = `staff-${name}-upload`;

            return (
              <div className="staff-native-upload">
                {!isViewMode && (
                  <>
                    <input
                      id={inputId}
                      type="file"
                      multiple
                      accept=".pdf,image/*"
                      hidden
                      onChange={(event) => handleNativeFileUpload(name, event)}
                    />
                    <label className="staff-file-button" htmlFor={inputId}>
                      <UploadOutlined />
                      Upload files
                    </label>
                  </>
                )}

                {files.length > 0 && (
                  <div className="staff-preview-grid">
                    {files.map((file) => {
                      const fileUrl = getFileUrl(file);
                      const isImage = isImageFile(file);
                      const isUploading = file.status === "uploading";
                      const isError = file.status === "error";

                      return (
                        <div
                          className="staff-preview-item"
                          key={file.uid || file.name}
                          title={file.name}
                        >
                          {isImage && fileUrl ? (
                            <img
                              className="staff-preview-image"
                              src={fileUrl}
                              alt={file.name}
                            />
                          ) : (
                            <div className="staff-preview-file">
                              <FileOutlined />
                            </div>
                          )}

                          {!isUploading && !isError && fileUrl && (
                            <div className="staff-preview-overlay">
                              <button
                                type="button"
                                className="staff-preview-action"
                                onClick={() => handlePreview(file)}
                                aria-label={`Preview ${file.name}`}
                              >
                                <EyeOutlined />
                              </button>
                              {!isViewMode && (
                                <button
                                  type="button"
                                  className="staff-preview-action"
                                  onClick={() =>
                                    handleRemoveDocumentFile(name, file.uid)
                                  }
                                  aria-label={`Remove ${file.name}`}
                                >
                                  <CloseOutlined />
                                </button>
                              )}
                            </div>
                          )}

                          {isUploading && (
                            <div className="staff-preview-status">
                              Uploading
                            </div>
                          )}
                          {isError && (
                            <div className="staff-preview-status error">
                              Failed
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }}
        </Form.Item>
      </Form.Item>
    </Col>
  );

  return (
    <Modal
      title={
        <span style={{ fontSize: 16, fontWeight: 600 }}>{getTitle()}</span>
      }
      open={visible}
      onCancel={handleCancel}
      width="min(860px, calc(100vw - 24px))"
      centered
      destroyOnClose
      confirmLoading={isSubmitting || loading}
      wrapClassName="hide-scrollbar"
      styles={{
        body: {
          maxHeight: "75vh",
          overflowY: "auto",
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE
        },
      }}
      footer={[
        !isViewMode && (
          <Button
            key="save"
            type="primary"
            icon={<SaveOutlined />}
            loading={isSubmitting || loading}
            disabled={isUploadingDocuments}
            onClick={handleSubmit}
            style={{
              borderRadius: 6,
              height: 36,
              background: isUploadingDocuments ? "#d1d5db" : "#1677ff",
              borderColor: isUploadingDocuments ? "#d1d5db" : "#1677ff",
            }}
          >
            {mode === "add" ? "Add Staff" : "Update Staff"}
          </Button>
        ),
      ]}
    >
      <style>
        {`
          .staff-upload-section .ant-form-item {
            margin-bottom: 10px;
          }

          .staff-native-upload {
            display: flex;
            flex-direction: column;
            gap: 6px;
          }

          .staff-file-button {
            height: 32px;
            width: 100%;
            border: 1px dashed #91caff;
            border-radius: 6px;
            background: #f8fbff;
            color: #1677ff;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            font-size: 12px;
            font-weight: 600;
            transition: all 0.2s ease;
          }

          .staff-file-button:hover {
            background: #eef6ff;
            border-color: #1677ff;
          }

          .staff-file-button:disabled {
            color: #9ca3af;
            cursor: not-allowed;
            background: #f3f4f6;
            border-color: #d1d5db;
          }

          .staff-preview-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
          }

          .staff-preview-item {
            position: relative;
            width: 64px;
            height: 64px;
            overflow: hidden;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
            background: #f9fafb;
          }

          .staff-preview-image,
          .staff-preview-file {
            width: 100%;
            height: 100%;
          }

          .staff-preview-image {
            object-fit: cover;
            display: block;
          }

          .staff-preview-file {
            display: flex;
            align-items: center;
            justify-content: center;
            color: #64748b;
            font-size: 22px;
          }

          .staff-preview-overlay {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            background: rgba(15, 23, 42, 0.56);
            opacity: 0;
            transition: opacity 0.2s ease;
          }

          .staff-preview-item:hover .staff-preview-overlay {
            opacity: 1;
          }

          .staff-preview-action {
            width: 22px;
            height: 22px;
            border: 0;
            border-radius: 999px;
            color: #fff;
            background: rgba(255, 255, 255, 0.24);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
          }

          .staff-preview-action:hover {
            background: rgba(255, 255, 255, 0.38);
          }

          .staff-preview-status {
            position: absolute;
            inset: auto 3px 3px 3px;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.78);
            color: #fff;
            font-size: 11px;
            line-height: 16px;
            text-align: center;
          }

          .staff-preview-status.error {
            background: rgba(220, 38, 38, 0.86);
          }

          @media (max-width: 575px) {
            .staff-preview-item {
              width: 58px;
              height: 58px;
            }
          }
        `}
      </style>

      <Spin spinning={loading}>
        <Form
          form={form}
          layout="vertical"
          disabled={isViewMode}
          style={{ marginTop: 0 }}
        >
          {/* Primary Information */}
          <Row gutter={[10, 0]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label={<span style={labelStyle}>Full Name</span>}
                rules={[
                  { required: true, message: "Please enter full name" },
                  { min: 2, message: "Name must be at least 2 characters" },
                ]}
                style={formItemStyle}
              >
                <Input
                  placeholder="Enter full name"
                  size="middle"
                  style={controlStyle}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                name="contact"
                label={<span style={labelStyle}>Contact</span>}
                // rules={[{ required: true, message: "Please enter contact" }]}
                style={formItemStyle}
              >
                <Input
                  placeholder="Mobile number"
                  size="middle"
                  style={controlStyle}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label={<span style={labelStyle}>Email</span>}
                rules={[{ type: "email", message: "Please enter valid email" }]}
                style={formItemStyle}
              >
                <Input
                  placeholder="Email address"
                  size="middle"
                  style={controlStyle}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                name="status"
                label={<span style={labelStyle}>Status</span>}
                rules={[{ required: true, message: "Please select status" }]}
                style={formItemStyle}
              >
                <Select size="middle" style={controlStyle}>
                  <Option value="Active">
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: "#22c55e",
                        }}
                      ></span>
                      Active
                    </span>
                  </Option>
                  <Option value="Inactive">
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          display: "inline-block",
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: "#9ca3af",
                        }}
                      ></span>
                      Inactive
                    </span>
                  </Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Employment & Documents */}
          <div
            className="staff-upload-section"
            style={{
              marginTop: 2,
              paddingTop: 8,
              borderTop: "1px solid #edf0f5",
            }}
          >
            <Row gutter={[10, 0]}>
              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="DateOfBirth"
                  label={<span style={labelStyle}>Date of Birth</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="nationality"
                  label={<span style={labelStyle}>Nationality</span>}
                  style={formItemStyle}
                >
                  <Input
                    placeholder="Nationality"
                    size="middle"
                    style={controlStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="companyId"
                  label={<span style={labelStyle}>Company</span>}
                  style={formItemStyle}
                >
                  <Select
                    placeholder="Select company"
                    size="middle"
                    style={controlStyle}
                    loading={companyLoading}
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    options={companies.map((company) => ({
                      value: company.id,
                      label: company.companyName,
                    }))}
                    onChange={(_, option) => {
                      form.setFieldValue("companyName", option?.label || "");
                    }}
                  />
                </Form.Item>
                <Form.Item name="companyName" hidden>
                  <Input />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="designation"
                  label={<span style={labelStyle}>Designation</span>}
                  style={formItemStyle}
                >
                  <Select
                    placeholder="Select designation"
                    size="middle"
                    style={controlStyle}
                    loading={designationLoading}
                    allowClear
                    showSearch
                    optionFilterProp="children"
                    onChange={(value) => {
                      const selectedDesignation = designations.find(
                        (item) => item.name === value
                      );

                      form.setFieldValue(
                        "designationId",
                        selectedDesignation?.id || ""
                      );
                    }}
                  >
                    {designations.map((designation) => (
                      <Option
                        key={designation.id}
                        value={designation.name}
                      >
                        {designation.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
                <Form.Item name="designationId" hidden>
                  <Input />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="moveInDate"
                  label={<span style={labelStyle}>Move-in Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="emiratesId"
                  label={<span style={labelStyle}>Emirates ID</span>}
                  style={formItemStyle}
                >
                  <Input
                    placeholder="784-XXXX-XXXXXXX-X"
                    size="middle"
                    style={controlStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="emiratesIdIssueDate"
                  label={<span style={labelStyle}>Emirates ID Issue Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="emiratesIdExpiryDate"
                  label={
                    <span style={labelStyle}>Emirates ID Expiry Date</span>
                  }
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              {renderDocumentUploadField(staffDocumentUploadFields[0])}

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="passportNo"
                  label={<span style={labelStyle}>Passport</span>}
                  style={formItemStyle}
                >
                  <Input
                    placeholder="Passport number"
                    size="middle"
                    style={controlStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="passportIssueDate"
                  label={<span style={labelStyle}>Passport Issue Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="passportExpiryDate"
                  label={<span style={labelStyle}>Passport Expiry Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              {renderDocumentUploadField(staffDocumentUploadFields[1])}

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="LabourCardNo"
                  label={<span style={labelStyle}>Labour Card No</span>}
                  style={formItemStyle}
                >
                  <Input
                    placeholder="Labour card number"
                    size="middle"
                    style={controlStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="labourCardIssueDate"
                  label={<span style={labelStyle}>Labour Card Issue Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="labourCardExpiryDate"
                  label={
                    <span style={labelStyle}>Labour Card Expiry Date</span>
                  }
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="FitnessExpireDM"
                  label={<span style={labelStyle}>Fitness Expire DM</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              {renderDocumentUploadField(staffDocumentUploadFields[2])}

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="IloeNo"
                  label={<span style={labelStyle}>ILOE No</span>}
                  style={formItemStyle}
                >
                  <Input
                    placeholder="ILOE number"
                    size="middle"
                    style={controlStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="iloeIssueDate"
                  label={<span style={labelStyle}>ILOE Issue Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="iloeExpiryDate"
                  label={<span style={labelStyle}>ILOE Expiry Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              {renderDocumentUploadField(staffDocumentUploadFields[3])}

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="InsuranceNo"
                  label={<span style={labelStyle}>Insurance No</span>}
                  style={formItemStyle}
                >
                  <Input
                    placeholder="Insurance number"
                    size="middle"
                    style={controlStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="insuranceIssueDate"
                  label={<span style={labelStyle}>Insurance Issue Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12} lg={8}>
                <Form.Item
                  name="insuranceExpiryDate"
                  label={<span style={labelStyle}>Insurance Expiry Date</span>}
                  style={formItemStyle}
                >
                  <DatePicker
                    format={dateFormat}
                    placeholder="Select date"
                    size="middle"
                    style={datePickerStyle}
                  />
                </Form.Item>
              </Col>

              {renderDocumentUploadField(staffDocumentUploadFields[4])}
            </Row>
          </div>

          {/* Status & Remarks Section */}
          <div
            style={{
              marginTop: 2,
              paddingTop: 8,
              borderTop: "1px solid #edf0f5",
            }}
          >
            <Row gutter={[10, 0]}>
              <Col xs={24}>
                <Form.Item
                  name="address"
                  label={<span style={labelStyle}>Address</span>}
                  style={formItemStyle}
                >
                  <Input.TextArea
                    placeholder="Enter address"
                    rows={2}
                    style={{ resize: "none" }}
                  />
                </Form.Item>
              </Col>
              <Col xs={24}>
                <Form.Item
                  name="remarks"
                  label={<span style={labelStyle}>Remarks</span>}
                  style={formItemStyle}
                >
                  <Input.TextArea
                    placeholder="Enter remarks"
                    rows={2}
                    style={{ resize: "none" }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>
        </Form>
      </Spin>

      <Modal
        open={previewOpen}
        title={previewTitle}
        footer={null}
        onCancel={() => setPreviewOpen(false)}
        centered
      >
        <img alt={previewTitle} style={{ width: "100%" }} src={previewImage} />
      </Modal>
    </Modal>
  );
};

export default StaffModal;
