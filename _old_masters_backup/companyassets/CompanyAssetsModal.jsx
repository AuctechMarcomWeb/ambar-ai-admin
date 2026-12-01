/* eslint-disable prettier/prettier */
import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  DatePicker,
  Row,
  Col,
  Select,
  message,
} from "antd";
import {
  CloseOutlined,
  EyeOutlined,
  FileOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  fileUpload,
  patchRequest,
  postRequest,
  putRequest,
} from "../../../Helpers";

const { TextArea } = Input;
const cloudinaryFolder = "company-assets";
const formItemStyle = { marginBottom: 8 };
const controlStyle = { height: 32 };
const datePickerStyle = { width: "100%", height: 32 };

const STATUS_OPTIONS = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
];

const isImageUrl = (url = "") =>
  /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(url.split("?")[0]);

const extractUploadUrl = (response) => {
  const responseData = response?.data ?? response;
  const data = responseData?.data ?? responseData;

  if (typeof data === "string") return data;

  return (
    data?.url ||
    data?.secureUrl ||
    data?.secure_url ||
    data?.fileUrl ||
    data?.imageUrl ||
    data?.documentUrl ||
    data?.path ||
    data?.publicUrl ||
    data?.result?.url ||
    data?.result?.secureUrl ||
    ""
  );
};

const getCompanyAssetFileUrl = (file) =>
  file?.url || file?.thumbUrl || extractUploadUrl(file?.response);

const getFilesFromUrls = (documentUrl) =>
  String(documentUrl || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean)
    .map((url, index) => ({
      uid: `existing-${index}`,
      name: url.split("/").pop()?.split("?")[0] || `Document ${index + 1}`,
      status: "done",
      url,
    }));

const uploadFileToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append("File", file);
  formData.append("Folder", cloudinaryFolder);

  const response = await fileUpload({
    url: "Cloudinary/upload",
    cred: formData,
  });

  const uploadedUrl = extractUploadUrl(response);
  if (!uploadedUrl) throw new Error("Upload URL not found");

  return uploadedUrl;
};

const buildCompanyAssetPayload = ({ values, files = [] }) => {
  const formData = new FormData();
  const documentUrl = files
    .map(getCompanyAssetFileUrl)
    .filter(Boolean)
    .join(",");

  formData.append("AssetType", values.assetType || "");
  formData.append("DocumentName", values.documentName || "");
  formData.append("CompanyName", values.companyName || "");
  formData.append(
    "IssueDate",
    values.issueDate ? values.issueDate.format("YYYY-MM-DD") : "",
  );
  formData.append(
    "ExpiryDate",
    values.expiryDate ? values.expiryDate.format("YYYY-MM-DD") : "",
  );
  formData.append("Status", values.status || "Active");
  formData.append("DocumentUrl", documentUrl);
  formData.append("Remarks", values.remarks || "");

  files.forEach((file) => {
    if (file.originFileObj) formData.append("Document", file.originFileObj);
  });

  return formData;
};

const isImageFile = (file) => {
  const fileUrl = getCompanyAssetFileUrl(file);
  return (
    file?.type?.startsWith("image/") || isImageUrl(fileUrl || file?.name || "")
  );
};

const CompanyAssetsModal = ({ open, onClose, editData, onSuccess }) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");
  const isEdit = !!editData;
  const isUploading = fileList.some((file) => file.status === "uploading");

  useEffect(() => {
    if (!open) return;

    if (editData) {
      form.setFieldsValue({
        assetType: editData.assetType,
        documentName: editData.documentName,
        companyName: editData.companyName,
        issueDate: editData.issueDate ? dayjs(editData.issueDate) : null,
        expiryDate: editData.expiryDate ? dayjs(editData.expiryDate) : null,
        status: editData.status || "Active",
        remarks: editData.remarks,
      });
      setFileList(getFilesFromUrls(editData.documentUrl));
    } else {
      form.resetFields();
      form.setFieldsValue({ status: "Active" });
      setFileList([]);
    }
  }, [open, editData, form]);

  const handleCancel = () => {
    form.resetFields();
    setFileList([]);
    setPreviewOpen(false);
    setPreviewImage("");
    setPreviewTitle("");
    onClose();
  };

  const updateFile = (uid, patch) => {
    setFileList((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, ...patch } : item)),
    );
  };

  const handleUpload = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";

    if (!selectedFiles.length) return;

    const uploadItems = selectedFiles.map((file, index) => ({
      uid: `company-asset-${Date.now()}-${index}-${file.name}`,
      name: file.name,
      status: "uploading",
      type: file.type,
      originFileObj: file,
    }));

    setFileList((prev) => [...prev, ...uploadItems]);

    await Promise.all(
      uploadItems.map(async (item) => {
        try {
          const uploadedUrl = await uploadFileToCloudinary(item.originFileObj);

          updateFile(item.uid, {
            status: "done",
            url: uploadedUrl,
            thumbUrl:
              item.type?.startsWith("image/") || isImageUrl(uploadedUrl)
                ? uploadedUrl
                : undefined,
          });
        } catch (error) {
          updateFile(item.uid, { status: "error", error });
          message.error(
            error?.response?.data?.message || `${item.name} upload failed`,
          );
        }
      }),
    );
  };

  const handleRemoveFile = (uid) => {
    setFileList((prev) => prev.filter((file) => file.uid !== uid));
  };

  const handlePreview = (file) => {
    const fileUrl = getCompanyAssetFileUrl(file);
    if (!fileUrl) return;

    if (isImageFile(file)) {
      setPreviewImage(fileUrl);
      setPreviewTitle(file.name || "Document Preview");
      setPreviewOpen(true);
      return;
    }

    window.open(fileUrl, "_blank", "noopener,noreferrer");
  };

  const handleSubmit = async (values) => {
    const uploading = fileList.some((file) => file.status === "uploading");
    if (uploading) {
      message.warning("Please wait until document upload completes.");
      return;
    }

    setSaving(true);

    const payload = buildCompanyAssetPayload({
      values,
      files: fileList,
    });

    try {
      const response = isEdit
        ? await putRequest({
            url: `companyassets/${editData.id}`,
            cred: payload,
          })
        : await postRequest({
            url: "companyassets",
            cred: payload,
          });
      const result = response?.data;

      if (result?.success) {
        message.success(
          result.message || (isEdit ? "Asset updated!" : "Asset created!"),
        );
        form.resetFields();
        setFileList([]);
        onSuccess?.();
        onClose();
      } else {
        message.error(result?.message || "Something went wrong.");
      }
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Network error. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isEdit ? "Edit Company Asset" : "Add Company Asset"}
      open={open}
      width={700}
      okText={isEdit ? "Update" : "Save"}
      cancelText="Cancel"
      confirmLoading={saving}
      okButtonProps={{ disabled: isUploading }}
      onCancel={handleCancel}
      onOk={() => form.submit()}
      wrapClassName="hide-scrollbar"
      styles={{
        body: {
          maxHeight: "75vh",
          overflowY: "auto",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        },
      }}
    >
      <style>
        {`
          .asset-upload-compact .ant-upload-list {
            margin-top: 6px;
          }

          .asset-upload-compact .ant-upload-list-item {
            margin-top: 4px !important;
          }

          .asset-file-button {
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
            transition: all 0.2s ease
           
          }

          .asset-file-button:hover {
            background: #eef6ff;
            border-color: #1677ff;
          }

          .asset-preview-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-top: 6px;
          }

          .asset-preview-item {
            position: relative;
            width: 64px;
            height: 64px;
            overflow: hidden;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
            background: #f9fafb;
          }

          .asset-preview-image,
          .asset-preview-file {
            width: 100%;
            height: 100%;
          }

          .asset-preview-image {
            object-fit: cover;
            display: block;
          }

          .asset-preview-file {
            display: flex;
            align-items: center;
            justify-content: center;
            color: #64748b;
            font-size: 22px;
          }

          .asset-preview-overlay {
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

          .asset-preview-item:hover .asset-preview-overlay {
            opacity: 1;
          }

          .asset-preview-action {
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

          .asset-preview-action:hover {
            background: rgba(255, 255, 255, 0.38);
          }

          .asset-preview-status {
            position: absolute;
            inset: auto 3px 3px 3px;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.78);
            color: #fff;
            font-size: 11px;
            line-height: 16px;
            text-align: center;
          }

          .asset-preview-status.error {
            background: rgba(220, 38, 38, 0.86);
          }
        `}
      </style>

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Row gutter={[12, 0]}>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Asset Type"
              name="assetType"
              rules={[{ required: true, message: "Enter asset type" }]}
              style={formItemStyle}
            >
              <Input placeholder="Enter Asset Type" style={controlStyle} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              label="Document Name"
              name="documentName"
              rules={[{ required: true, message: "Enter document name" }]}
              style={formItemStyle}
            >
              <Input placeholder="Enter Document Name" style={controlStyle} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              label="Company Name"
              name="companyName"
              style={formItemStyle}
            >
              <Input placeholder="Company Name" style={controlStyle} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item label="Status" name="status" style={formItemStyle}>
              <Select options={STATUS_OPTIONS} style={controlStyle} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              label="Issue Date"
              name="issueDate"
              style={formItemStyle}
            >
              <DatePicker style={datePickerStyle} format="YYYY-MM-DD" />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              label="Expiry Date"
              name="expiryDate"
              style={formItemStyle}
            >
              <DatePicker style={datePickerStyle} format="YYYY-MM-DD" />
            </Form.Item>
          </Col>

          <Col xs={24}>
            <Form.Item label="Upload Documents" style={formItemStyle}>
              <div className="asset-upload-compact">
                {!isUploading && (
                  <>
                    <input
                      id="company-asset-upload"
                      type="file"
                      multiple
                      accept=".pdf,image/*"
                      hidden
                      onChange={handleUpload}
                    />
                    <label
                      className="asset-file-button"
                      htmlFor="company-asset-upload"
                    >
                      <UploadOutlined />
                      Upload files
                    </label>
                  </>
                )}

                {fileList.length > 0 && (
                  <div className="asset-preview-grid">
                    {fileList.map((file) => {
                      const fileUrl = getCompanyAssetFileUrl(file);
                      const isImage = isImageFile(file);
                      const isUploading = file.status === "uploading";
                      const isError = file.status === "error";

                      return (
                        <div
                          className="asset-preview-item"
                          key={file.uid || file.name}
                          title={file.name}
                        >
                          {isImage && fileUrl ? (
                            <img
                              className="asset-preview-image"
                              src={fileUrl}
                              alt={file.name}
                            />
                          ) : (
                            <div className="asset-preview-file">
                              <FileOutlined />
                            </div>
                          )}

                          {!isUploading && !isError && fileUrl && (
                            <div className="asset-preview-overlay">
                              <button
                                type="button"
                                className="asset-preview-action"
                                onClick={() => handlePreview(file)}
                                aria-label={`Preview ${file.name}`}
                              >
                                <EyeOutlined />
                              </button>
                              <button
                                type="button"
                                className="asset-preview-action"
                                onClick={() => handleRemoveFile(file.uid)}
                                aria-label={`Remove ${file.name}`}
                              >
                                <CloseOutlined />
                              </button>
                            </div>
                          )}

                          {isUploading && (
                            <div className="asset-preview-status">
                              Uploading
                            </div>
                          )}
                          {isError && (
                            <div className="asset-preview-status error">
                              Failed
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Form.Item>
          </Col>

          <Col xs={24}>
            <Form.Item label="Remarks" name="remarks" style={formItemStyle}>
              <TextArea rows={2} placeholder="Additional Notes" />
            </Form.Item>
          </Col>
        </Row>
      </Form>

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

export default CompanyAssetsModal;
