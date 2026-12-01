import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Upload,
  message,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileExcelOutlined,
  SaveOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import * as XLSX from "xlsx";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { getRequest, request } from "../../../Helpers";

dayjs.extend(customParseFormat);

const dateFormat = "DD/MM/YYYY";
const dateInputFormats = [
  "YYYY-MM-DD",
  "M/D/YYYY",
  "MM/DD/YYYY",
  "M/D/YY",
  "MM/DD/YY",
  "DD/MM/YYYY",
  "D/M/YYYY",
  "DD/MM/YY",
  "D/M/YY",
  "D-MMM-YYYY",
  "D-MMM-YY",
  "DD-MMM-YYYY",
  "DD-MMM-YY",
];

const labelStyle = { fontSize: 12, fontWeight: 600 };
const formItemStyle = { marginBottom: 8 };
const controlStyle = { height: 32 };
const datePickerStyle = { width: "100%", height: 32 };

const requiredSheets = [
  "ALL EMPLOYEE DETAILS",
  "PASSPORT DETAILS",
  "ILOE DETAILS",
];

const staffDocumentDateFields = [
  { name: "emiratesIdIssueDate", label: "Emirates ID Issue Date" },
  { name: "emiratesIdExpiryDate", label: "Emirates ID Expiry Date" },
  { name: "passportIssueDate", label: "Passport Issue Date" },
  { name: "passportExpiryDate", label: "Passport Expiry Date" },
  { name: "labourCardIssueDate", label: "Labour Card Issue Date" },
  { name: "labourCardExpiryDate", label: "Labour Card Expiry Date" },
  { name: "iloeIssueDate", label: "ILOE Issue Date" },
  { name: "iloeExpiryDate", label: "ILOE Expiry Date" },
  { name: "insuranceIssueDate", label: "Insurance Issue Date" },
  { name: "insuranceExpiryDate", label: "Insurance Expiry Date" },
];

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();

const cleanText = (value) => String(value || "").trim().replace(/\s+/g, " ");

const headerMap = (row = []) =>
  Object.fromEntries(
    row
      .map((header, index) => [normalizeText(header), index])
      .filter(([header]) => header),
  );

const getCell = (record, names) => {
  if (!record) return "";

  for (const name of names) {
    const index = record.headers[normalizeText(name)];
    if (index !== undefined) return cleanText(record.row[index]);
  }

  return "";
};

const isCompanyHeading = (name, position) =>
  Boolean(name) && !position && normalizeText(name) !== "NAME";

const isCompanyLikeRow = (name) =>
  /LLC$|SERVICES$|SALON$|EMPLOYEES$/i.test(cleanText(name));

const parseSectionedSheet = (workbook, sheetName) => {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return [];

  const rows = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: "",
    raw: false,
  });

  let headers = null;
  let companyName = "";
  const records = [];

  rows.forEach((row, rowIndex) => {
    if (row.some((value) => normalizeText(value) === "NAME")) {
      headers = headerMap(row);
      return;
    }

    if (!headers) return;

    const name = cleanText(row[headers.NAME]);
    const position = cleanText(row[headers.POSITION]);
    const hasData = row.some((value) => cleanText(value));

    if (!hasData || normalizeText(name) === "NAME") return;

    if (normalizeText(name) === "OTHERS") {
      companyName = "OTHERS";
      return;
    }

    if (isCompanyHeading(name, position)) {
      companyName = name;
      return;
    }

    if (!name || !position) return;

    records.push({
      sheetName,
      rowNumber: rowIndex + 1,
      companyName,
      headers,
      row,
      name,
      normalizedName: normalizeText(name),
    });
  });

  return records;
};

const parseFlatSheet = (workbook, sheetName) => {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return [];

  const rows = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: "",
    raw: false,
  });

  let headers = null;
  const records = [];

  rows.forEach((row, rowIndex) => {
    if (row.some((value) => normalizeText(value) === "NAME")) {
      headers = headerMap(row);
      return;
    }

    if (!headers) return;

    const name = cleanText(row[headers.NAME]);
    if (
      !name ||
      normalizeText(name) === "NAME" ||
      normalizeText(name) === "OTHERS" ||
      isCompanyLikeRow(name)
    ) {
      return;
    }

    records.push({
      sheetName,
      rowNumber: rowIndex + 1,
      headers,
      row,
      name,
      normalizedName: normalizeText(name),
    });
  });

  return records;
};

const tokenSet = (value) =>
  new Set(
    normalizeText(value)
      .split(" ")
      .filter((token) => token.length > 1),
  );

const similarityScore = (left, right) => {
  const leftTokens = tokenSet(left);
  const rightTokens = tokenSet(right);
  let matches = 0;

  leftTokens.forEach((token) => {
    if (rightTokens.has(token)) matches += 1;
  });

  return matches / Math.max(leftTokens.size, rightTokens.size, 1);
};

const getPossibleNameMatches = (name, records) =>
  records
    .map((record) => ({
      record,
      score: similarityScore(name, record.name),
    }))
    .filter(({ score }) => score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

const parseDateValue = (value) => {
  if (!value) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return dayjs(value);
  }

  const textValue = cleanText(value);
  if (/\d{5,}/.test(textValue)) return null;

  const parsedDate = dayjs(textValue, dateInputFormats, true);
  if (parsedDate.isValid()) return parsedDate;

  const fallbackDate = dayjs(textValue);
  return fallbackDate.isValid() ? fallbackDate : null;
};

const getParsedDate = (record, names, label, warnings) => {
  const rawValue = getCell(record, names);
  const parsedDate = parseDateValue(rawValue);

  if (rawValue && !parsedDate) warnings.push(`${label} invalid: ${rawValue}`);
  return parsedDate;
};

const getFirstParsedDate = (sources, label, warnings) => {
  for (const { record, names } of sources) {
    const rawValue = getCell(record, names);
    if (!rawValue) continue;

    const parsedDate = parseDateValue(rawValue);
    if (!parsedDate) warnings.push(`${label} invalid: ${rawValue}`);
    return parsedDate;
  }

  return null;
};

const formatDateForApi = (value) => {
  if (!value) return "";
  const parsedDate = dayjs(value);
  return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : "";
};

const buildStaffFormData = (values) => {
  const formData = new FormData();

  const fields = [
    ["Name", values.name],
    ["CompanyId", values.companyId || ""],
    ["CompanyName", values.companyName || ""],
    ["Designation", values.designation || ""],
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
    ["EmiratesIdDocumentUrl", ""],
    ["PassportDocumentUrl", ""],
    ["LabourCardDocumentUrl", ""],
    ["IloeDocumentUrl", ""],
    ["InsuranceDocumentUrl", ""],
  ];

  fields.forEach(([key, value]) => formData.append(key, value ?? ""));
  return formData;
};

const getCompanyId = (companyName, companies) => {
  const normalizedCompanyName = normalizeText(companyName);
  const company = companies.find(
    (item) => normalizeText(item.companyName) === normalizedCompanyName,
  );

  return company?.id;
};

const parseStaffWorkbook = async (file, companies) => {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { cellDates: true });
  const missingSheets = requiredSheets.filter(
    (sheetName) => !workbook.SheetNames.includes(sheetName),
  );

  if (missingSheets.length) {
    throw new Error(`Missing sheet: ${missingSheets.join(", ")}`);
  }

  const mainRecords = parseSectionedSheet(workbook, "ALL EMPLOYEE DETAILS");
  const passportRecords = parseFlatSheet(workbook, "PASSPORT DETAILS");
  const iloeRecords = parseSectionedSheet(workbook, "ILOE DETAILS");
  const passportMap = new Map(
    passportRecords.map((record) => [record.normalizedName, record]),
  );
  const iloeMap = new Map(
    iloeRecords.map((record) => [record.normalizedName, record]),
  );

  return mainRecords.map((mainRecord, index) => {
    const warnings = [];
    const passportRecord = passportMap.get(mainRecord.normalizedName);
    const iloeRecord = iloeMap.get(mainRecord.normalizedName);
    const companyName =
      mainRecord.companyName ||
      "CREATIVE EXPRESS FACILITIES MANAGEMENT SERVICES EMPLOYEES";
    const companyId = getCompanyId(companyName, companies);

    if (!passportRecord) {
      const possibleMatches = getPossibleNameMatches(
        mainRecord.name,
        passportRecords,
      ).map(({ record }) => record.name);

      if (possibleMatches.length) {
        warnings.push(
          `Passport details not exact. Possible: ${possibleMatches.join(", ")}`,
        );
      } else {
        warnings.push("Passport details not found");
      }
    }

    if (!iloeRecord) warnings.push("ILOE details not found");
    if (!companyId && companyName !== "OTHERS") {
      warnings.push(`Company not found in master: ${companyName}`);
    }

    const row = {
      key: `${mainRecord.rowNumber}-${mainRecord.normalizedName}`,
      excelRow: mainRecord.rowNumber,
      status: "pending",
      error: "",
      warnings,
      values: {
        name: mainRecord.name,
        companyId,
        companyName,
        designation: getCell(mainRecord, ["POSITION"]),
        contact: "",
        email: "",
        address: "",
        username: "",
        password: "Pass@123",
        loginAccess: "enabled",
        status: "Active",
        remarks: getCell(mainRecord, ["STATUS"]),
        emiratesId: getCell(mainRecord, ["EID #"]),
        emiratesIdIssueDate: getParsedDate(
          mainRecord,
          ["E.ID ISSUE DATE"],
          "EID issue date",
          warnings,
        ),
        emiratesIdExpiryDate: getParsedDate(
          mainRecord,
          ["E.ID EXPIRY DATE"],
          "EID expiry date",
          warnings,
        ),
        passportNo: getCell(passportRecord, ["PASSPORT NO"]),
        passportIssueDate: getParsedDate(
          passportRecord,
          ["DATE OF ISSUE"],
          "Passport issue date",
          warnings,
        ),
        passportExpiryDate: getParsedDate(
          passportRecord,
          ["DATE OF EXPIRY"],
          "Passport expiry date",
          warnings,
        ),
        LabourCardNo: getCell(mainRecord, ["LABOR CARD NO"]),
        labourCardExpiryDate: getFirstParsedDate(
          [
            { record: mainRecord, names: ["LABOR CARD EXPIRY"] },
            { record: iloeRecord, names: ["LABOR CARD EXPIRY"] },
          ],
          "Labour card expiry date",
          warnings,
        ),
        DateOfBirth: getFirstParsedDate(
          [
            { record: mainRecord, names: ["D.O.B"] },
            { record: passportRecord, names: ["D.O.B"] },
            { record: iloeRecord, names: ["D.O.B"] },
          ],
          "Date of birth",
          warnings,
        ),
        FitnessExpireDM: null,
        IloeNo: "",
        iloeExpiryDate: getParsedDate(
          iloeRecord,
          ["ILOE EXPIRY"],
          "ILOE expiry date",
          warnings,
        ),
        InsuranceNo: "",
        nationality:
          getCell(mainRecord, ["NATIONALITY"]) ||
          getCell(passportRecord, ["NATIONALITY"]),
      },
    };

    if (!row.values.name) warnings.push("Name is missing");
    if (!row.values.designation) warnings.push("Designation is missing");
    if (!row.values.DateOfBirth) warnings.push("Date of birth is missing");
    if (!row.values.LabourCardNo) warnings.push("Labour card no is missing");
    if (!row.values.emiratesId) warnings.push("Emirates ID is missing");
    if (!row.values.passportNo) warnings.push("Passport no is missing");

    return row;
  });
};

const getRowStatusTag = (record) => {
  if (record.status === "saving") {
    return <Tag color="processing">Saving</Tag>;
  }

  if (record.status === "saved") {
    return (
      <Tag color="success" icon={<CheckCircleOutlined />}>
        Saved
      </Tag>
    );
  }

  if (record.status === "error") {
    return (
      <Tag color="error" icon={<CloseCircleOutlined />}>
        Error
      </Tag>
    );
  }

  if (record.warnings?.length) return <Tag color="warning">Review</Tag>;
  return <Tag color="processing">Ready</Tag>;
};

const StaffImportModal = ({ visible, onClose, onSuccess, companies = [] }) => {
  const [form] = Form.useForm();
  const [rows, setRows] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [fileName, setFileName] = useState("");
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [designations, setDesignations] = useState([]);
  const [designationLoading, setDesignationLoading] = useState(false);

  const currentRow = rows[selectedIndex];
  const savedCount = rows.filter((row) => row.status === "saved").length;
  const reviewCount = rows.filter((row) => row.warnings?.length).length;

  const companyOptions = useMemo(
    () =>
      companies.map((company) => ({
        value: company.id,
        label: company.companyName,
      })),
    [companies],
  );

  const setCompanyNameFromId = (companyId) => {
    const company = companies.find((item) => item.id === companyId);
    form.setFieldValue("companyName", company?.companyName || "");
  };

  const fetchDesignations = async () => {
    try {
      setDesignationLoading(true);
      const response = await getRequest("Designations/active");
      const list = Array.isArray(response?.data?.data) ? response.data.data : [];

      setDesignations(
        list
          .map((item) => item?.name)
          .filter(Boolean),
      );
    } catch (error) {
      message.error(
        error?.response?.data?.message || "Failed to fetch designations",
      );
    } finally {
      setDesignationLoading(false);
    }
  };

  useEffect(() => {
    if (!visible) return;
    fetchDesignations();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    if (!currentRow) {
      form.resetFields();
      return;
    }

    form.setFieldsValue(currentRow.values);
  }, [currentRow, form, visible]);

  const resetImport = () => {
    setRows([]);
    setSelectedIndex(0);
    setFileName("");
    setSaving(false);
    form.resetFields();
  };

  const handleClose = () => {
    resetImport();
    onClose();
  };

  const persistCurrentFormValues = () => {
    if (!currentRow) return;

    const values = form.getFieldsValue(true);
    setRows((currentRows) =>
      currentRows.map((row, index) =>
        index === selectedIndex
          ? {
              ...row,
              values,
            }
          : row,
      ),
    );
  };

  const handleSelectRow = (index) => {
    persistCurrentFormValues();
    setSelectedIndex(index);
  };

  const handleBeforeUpload = async (file) => {
    try {
      setParsing(true);
      const parsedRows = await parseStaffWorkbook(file, companies);
      setRows(parsedRows);
      setSelectedIndex(0);
      setFileName(file.name);

      if (parsedRows.length) {
        message.success(`${parsedRows.length} staff rows ready for review`);
      } else {
        message.warning("No staff rows found in this Excel file");
      }
    } catch (error) {
      message.error(error?.message || "Failed to read Excel file");
    } finally {
      setParsing(false);
    }

    return false;
  };

  const updateCurrentRowStatus = (patch) => {
    setRows((currentRows) =>
      currentRows.map((row, index) =>
        index === selectedIndex ? { ...row, ...patch } : row,
      ),
    );
  };

  const saveCurrentRow = async () => {
    if (!currentRow) return;

    try {
      const values = form.getFieldsValue(true);
      setSaving(true);
      updateCurrentRowStatus({ status: "saving", error: "", values });

      const response = await request({
        method: "post",
        url: "Staff",
        cred: buildStaffFormData(values),
      });

      if (response?.data?.success) {
        updateCurrentRowStatus({ status: "saved", error: "", values });
        message.success(`${values.name} saved`);
        if (selectedIndex < rows.length - 1) {
          setSelectedIndex((index) => index + 1);
        }
        if (onSuccess) onSuccess();
      } else {
      throw new Error(response?.data?.message || "Failed to save staff");
      }
    } catch (error) {
      updateCurrentRowStatus({
        status: "error",
        error: error?.response?.data?.message || error?.message || "Failed",
      });
      message.error(
        error?.response?.data?.message || error?.message || "Failed to save",
      );
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: "#",
      width: 46,
      render: (_, __, index) => index + 1,
    },
    {
      title: "Staff",
      dataIndex: ["values", "name"],
      width: 185,
      render: (text, record, index) => (
        <button
          type="button"
          className="w-full cursor-pointer border-0 bg-transparent p-0 text-left"
          onClick={() => handleSelectRow(index)}
        >
          <Tooltip title={text || "-"}>
            <span className="block truncate font-semibold text-slate-800">
              {text || "-"}
            </span>
          </Tooltip>
          <span className="block truncate text-[11px] text-slate-500">
            {record.values.designation || "-"}
          </span>
        </button>
      ),
    },
    {
      title: "Status",
      width: 90,
      render: (_, record) => getRowStatusTag(record),
    },
  ];

  return (
    <Modal
      title={
        <span className="inline-flex items-center gap-2 text-base font-semibold">
          <FileExcelOutlined className="text-[#16a34a]" />
          Import Staff Excel
        </span>
      }
      open={visible}
      onCancel={handleClose}
      width="min(1160px, calc(100vw - 24px))"
      centered
      destroyOnClose
      footer={[
        <Button key="close" onClick={handleClose}>
          Close
        </Button>,
        <Button
          key="previous"
          disabled={!rows.length || selectedIndex === 0 || saving}
          onClick={() => handleSelectRow(selectedIndex - 1)}
        >
          Previous
        </Button>,
        <Button
          key="next"
          disabled={!rows.length || selectedIndex >= rows.length - 1 || saving}
          onClick={() => handleSelectRow(selectedIndex + 1)}
        >
          Next
        </Button>,
        <Button
          key="save"
          type="primary"
          icon={<SaveOutlined />}
          loading={saving}
          disabled={!currentRow}
          onClick={saveCurrentRow}
        >
          Verify & Save
        </Button>,
      ]}
      styles={{
        body: {
          maxHeight: "75vh",
          overflowY: "auto",
        },
      }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
        <Space wrap>
          <Upload
            accept=".xlsx,.xls"
            maxCount={1}
            showUploadList={false}
            beforeUpload={handleBeforeUpload}
          >
            <Button icon={<UploadOutlined />} loading={parsing}>
              Select Excel
            </Button>
          </Upload>
          {fileName && (
            <span className="max-w-[280px] truncate text-sm font-semibold text-slate-700">
              {fileName}
            </span>
          )}
        </Space>

        <Space wrap>
          <Tag color="blue">{rows.length} Rows</Tag>
          <Tag color="green">{savedCount} Saved</Tag>
          <Tag color="orange">{reviewCount} Need Review</Tag>
        </Space>
      </div>

      {!rows.length ? (
        <Alert
          type="info"
          showIcon
          message="Upload ALL EMPLOYEE DETAILS workbook to preview staff rows before saving."
        />
      ) : (
        <Row gutter={[12, 12]}>
          <Col xs={24} lg={9}>
            <Table
              rowKey="key"
              columns={columns}
              dataSource={rows}
              pagination={false}
              size="small"
              scroll={{ y: 520 }}
              rowClassName={(_, index) =>
                index === selectedIndex ? "bg-blue-50" : ""
              }
              onRow={(_, index) => ({
                onClick: () => handleSelectRow(index),
              })}
            />
          </Col>

          <Col xs={24} lg={15}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold text-slate-900">
                {currentRow?.values?.name || "Staff"}
              </div>
              <div className="text-xs text-slate-500">
                Reviewing {selectedIndex + 1} of {rows.length} | Excel row{" "}
                {currentRow?.excelRow || "-"}
              </div>
            </div>
            {currentRow && getRowStatusTag(currentRow)}
          </div>

          {currentRow?.warnings?.length > 0 && (
            <Alert
              className="mb-3"
              type="warning"
              showIcon
              message={currentRow.warnings.join(" | ")}
            />
          )}

          {currentRow?.error && (
            <Alert
              className="mb-3"
              type="error"
              showIcon
              message={currentRow.error}
            />
          )}

          <Form form={form} layout="vertical" style={{ marginTop: 0 }}>
            <Row gutter={[10, 0]}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="name"
                  label={<span style={labelStyle}>Full Name</span>}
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
                  style={formItemStyle}
                >
                  <Select size="middle" style={controlStyle}>
                    <Select.Option value="Active">Active</Select.Option>
                    <Select.Option value="Inactive">Inactive</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <div
              style={{
                marginTop: 2,
                paddingTop: 8,
                borderTop: "1px solid #edf0f5",
              }}
            >
              <Row gutter={[10, 0]}>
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
                      allowClear
                      showSearch
                      optionFilterProp="label"
                      options={companyOptions}
                      onChange={setCompanyNameFromId}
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
                    >
                      {designations.map((name) => (
                        <Select.Option key={name} value={name}>
                          {name}
                        </Select.Option>
                      ))}
                    </Select>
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

                {staffDocumentDateFields.map(({ name, label }) => (
                  <Col xs={24} sm={12} lg={8} key={name}>
                    <Form.Item
                      name={name}
                      label={<span style={labelStyle}>{label}</span>}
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
                ))}
              </Row>
            </div>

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
          </Col>
        </Row>
      )}
    </Modal>
  );
};

export default StaffImportModal;
