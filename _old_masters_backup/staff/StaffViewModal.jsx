import React from "react";
import { Modal } from "antd";
import {
  BankOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseOutlined,
  FileTextOutlined,
  IdcardOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
  WarningOutlined,
} from "@ant-design/icons";

const emptyValue = "-";

const isEmpty = (value) =>
  value === null || value === undefined || value === "" || value === "—";

const formatValue = (value) => (isEmpty(value) ? emptyValue : value);

const getInitials = (name = "") =>
  String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "ST";

const getDate = (value) => {
  if (isEmpty(value)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = getDate(value);
  if (!date) return formatValue(value);

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDocumentUrls = (value) =>
  String(value || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);

const isImageUrl = (url = "") =>
  /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(url.split("?")[0]);

const getExpiryState = (value) => {
  const date = getDate(value);

  if (!date) {
    return {
      label: "Not Set",
      tone: "neutral",
      icon: <CalendarOutlined />,
      tagColor: "default",
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  const daysLeft = Math.ceil((date - today) / (1000 * 60 * 60 * 24));

  if (date < today) {
    return {
      label: "Expired",
      tone: "danger",
      icon: <WarningOutlined />,
      tagColor: "error",
    };
  }

  if (daysLeft <= 30) {
    return {
      label: "Expiring Soon",
      tone: "warning",
      icon: <WarningOutlined />,
      tagColor: "warning",
    };
  }

  return {
    label: "Valid",
    tone: "success",
    icon: <CheckCircleOutlined />,
    tagColor: "success",
  };
};

const toneStyles = {
  success: {
    border: "!border-l-4 !border-l-emerald-500",
    text: "text-emerald-700",
    icon: "bg-emerald-100 text-emerald-700",
    dot: "bg-emerald-500",
  },
  warning: {
    border: "!border-l-4 !border-l-amber-500",
    text: "text-amber-700",
    icon: "bg-amber-50 text-amber-600",
    dot: "bg-amber-500",
  },
  danger: {
    border: "!border-l-4 !border-l-rose-500",
    text: "text-rose-700",
    icon: "bg-rose-50 text-rose-600",
    dot: "bg-rose-500",
  },
  neutral: {
    border: "!border-l-4 !border-l-slate-300",
    text: "text-slate-500",
    icon: "bg-slate-50 text-slate-500",
    dot: "bg-slate-300",
  },
};

const statusColor = (value) => {
  const normalizedValue = String(value || "").toLowerCase();
  if (normalizedValue === "active" || normalizedValue === "enabled") {
    return "bg-emerald-100 text-emerald-700";
  }
  if (normalizedValue === "inactive" || normalizedValue === "disabled") {
    return "bg-rose-100 text-rose-700";
  }
  return "bg-slate-100 text-slate-600";
};

const expiryBadgeClass = (tone) => {
  if (tone === "success") return "bg-emerald-100 text-emerald-700";
  if (tone === "warning") return "bg-amber-100 text-amber-700";
  if (tone === "danger") return "bg-rose-100 text-rose-700";
  return "bg-slate-100 text-slate-500";
};

const SectionTitle = ({ icon, children }) => (
  <div className="!mb-2 !mt-4 flex items-center gap-2">
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#155bd5] text-sm text-white">
      {icon}
    </span>
    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600">
      {children}
    </span>
    <span className="h-px flex-1 border-t border-dashed border-slate-200" />
  </div>
);

const QuickInfo = ({ icon, label, value, mono = false }) => (
  <div className="flex min-w-0 items-center gap-2 rounded-md border border-slate-200 bg-white !px-3 !py-2 shadow-sm">
    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-50 text-sm text-[#155bd5]">
      {icon}
    </span>
    <div className="min-w-0">
      <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
        {label}
      </div>
      <div
        title={formatValue(value)}
        className={[
          "truncate text-[13px] font-semibold text-slate-700",
          mono ? "font-mono" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {formatValue(value)}
      </div>
    </div>
  </div>
);

const PersonalInfoItem = ({ icon, label, value, mono = false }) => (
  <div className="flex min-w-0 gap-2.5">
    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm text-slate-500">
      {icon}
    </span>
    <div className="min-w-0">
      <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
        {label}
      </div>
      <div
        title={formatValue(value)}
        className={[
          "mt-0.5 truncate text-[12px] font-semibold text-slate-800",
          mono ? "font-mono text-[12px]" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {formatValue(value)}
      </div>
    </div>
  </div>
);

const SmallDetail = ({ label, value, mono = false }) => (
  <div className="min-w-0">
    <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
      {label}
    </div>
    <div
      title={formatValue(value)}
      className={[
        "truncate text-[13px] font-semibold text-slate-700",
        mono ? "font-mono" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {formatValue(value)}
    </div>
  </div>
);

const AttachmentPreview = ({ url, label, index }) => {
  const image = isImageUrl(url);

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title={`${label} ${index + 1}`}
      className="flex h-8 w-8 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50 text-[#155bd5] transition-colors hover:border-slate-300"
    >
      {image ? (
        <img
          src={url}
          alt={`${label} ${index + 1}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <FileTextOutlined className="text-sm" />
      )}
    </a>
  );
};

const DocumentCard = ({ title, icon, number, issueDate, expiryDate, urls }) => {
  const state = getExpiryState(expiryDate);
  const styles = toneStyles[state.tone];
  const visibleUrls = urls.slice(0, 4);
  const extraCount = urls.length - visibleUrls.length;

  return (
    <div
      className={`min-h-[150px] rounded-lg border border-slate-200 bg-white p-3 shadow-sm ${styles.border}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base ${styles.icon}`}
          >
            {icon}
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-bold text-slate-800">
              {title}
            </div>
            <div
              title={formatValue(number)}
              className="truncate font-mono text-[12px] font-semibold text-slate-500"
            >
              {formatValue(number)}
            </div>
          </div>
        </div>
        {/* <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${expiryBadgeClass(state.tone)}`}
        >
          {state.icon}
          {state.label}
        </span> */}
      </div>

      <div className="!mt-3 grid grid-cols-2 gap-3">
        <SmallDetail label="Issue Date" value={formatDate(issueDate)} />
        <SmallDetail
          label="Expiry Date"
          value={formatDate(expiryDate)}
          mono={false}
        />
      </div>

      {urls.length > 0 && (
        <div className="!mt-3">
          <div className="!mb-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
            {urls.length} Attachments
          </div>
          <div className="flex flex-wrap gap-1.5">
            {visibleUrls.map((url, index) => (
              <AttachmentPreview
                key={`${url}-${index}`}
                url={url}
                label={title}
                index={index}
              />
            ))}
            {extraCount > 0 && (
              <span className="flex h-8 w-8 items-center justify-center rounded border border-dashed border-slate-300 bg-slate-50 text-[11px] font-bold text-slate-400">
                +{extraCount}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const DocumentSummaryPill = ({ document }) => {
  const state = getExpiryState(document.expiryDate);
  const styles = toneStyles[state.tone];

  return (
    <span className="flex items-center gap-2 whitespace-nowrap">
      <span className={`h-2 w-2 rounded-full ${styles.dot}`} />
      <span className="font-semibold text-white text-[13px]">
        {document.shortTitle}
      </span>
      <span className="text-white/70 text-[11px]">{state.label}</span>
    </span>
  );
};

const StaffViewModal = ({ visible, onCancel, staff }) => {
  if (!staff) return null;

  const documents = [
    {
      title: "Emirates ID",
      shortTitle: "Emirates",
      icon: <IdcardOutlined />,
      number: staff.emiratesId,
      issueDate: staff.emiratesIdIssueDate,
      expiryDate: staff.emiratesIdExpiryDate,
      urls: getDocumentUrls(staff.emiratesIdDocument),
    },
    {
      title: "Passport",
      shortTitle: "Passport",
      icon: <FileTextOutlined />,
      number: staff.passportNo,
      issueDate: staff.passportIssueDate,
      expiryDate: staff.passportExpiryDate,
      urls: getDocumentUrls(staff.passportDocument),
    },
    {
      title: "Labour Card",
      shortTitle: "Labour",
      icon: <SafetyCertificateOutlined />,
      number: staff.LabourCardNo,
      issueDate: staff.labourCardIssueDate,
      expiryDate: staff.labourCardExpiryDate,
      urls: getDocumentUrls(staff.labourCardDocument),
    },
    {
      title: "ILOE",
      shortTitle: "ILOE",
      icon: <SafetyCertificateOutlined />,
      number: staff.IloeNo,
      issueDate: staff.iloeIssueDate,
      expiryDate: staff.iloeExpiryDate,
      urls: getDocumentUrls(staff.iloeDocument),
    },
    {
      title: "Insurance",
      shortTitle: "Insurance",
      icon: <SafetyCertificateOutlined />,
      number: staff.InsuranceNo,
      issueDate: staff.insuranceIssueDate,
      expiryDate: staff.insuranceExpiryDate,
      urls: getDocumentUrls(staff.insuranceDocument),
    },
  ];

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onCancel}
      width="min(860px, calc(100vw - 24px))"
      centered
      destroyOnClose
      wrapClassName="staff-view-modal"
      closeIcon={<CloseOutlined />}
      styles={{
        content: {
          padding: 0,
          overflow: "hidden",
          borderRadius: 20,
        },
        body: {
          maxHeight: "70vh",
          overflowY: "auto",
          background: "#f8fafc",
          padding: 0,
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE
        },
        footer: {
          margin: 0,
          padding: "12px 24px",
          borderTop: "1px solid #eef2f7",
          background: "#fff",
        },
      }}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium text-slate-400">
            Last updated: {formatDate(staff.updatedAt)}
          </span>
          {/* <button
            type="button"
            onClick={onCancel}
            className="rounded-md bg-[#1677ff] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#155bd5]"
          >
            Close
          </button> */}
        </div>
      }
    >
      <style>
        {`
          .staff-view-modal .ant-modal-close {
            color: #fff;
          }

          .staff-view-modal .ant-modal-close:hover {
            color: #fff;
            background: rgba(255, 255, 255, 0.12);
          }
        `}
      </style>

      <div className="relative overflow-hidden bg-[#244fd6] !px-5 !pb-5 !pt-5 text-white">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute right-20 top-20 h-36 w-36 rounded-full bg-white/8" />

        <div className="relative flex items-center gap-4">
          <div className="relative">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-xl font-bold shadow-inner">
              {getInitials(staff.name)}
            </div>
            {String(staff.status || "").toLowerCase() === "active" && (
              <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-[#244fd6] bg-emerald-400" />
            )}
          </div>

          <div className="min-w-0">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">
              {formatValue(staff.staffId)}
            </div>
            <div className="mt-1 truncate text-xl font-bold">
              {formatValue(staff.name)}
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-white/75">
              <span>{formatValue(staff.designation)}</span>
              <span>•</span>
              <span>{formatValue(staff.companyName)}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-semibold ${statusColor(staff.status)}`}
              >
                <CheckCircleOutlined />
                {formatValue(staff.status)}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-semibold ${statusColor(staff.loginAccess)}`}
              >
                <SafetyCertificateOutlined />
                Login: {formatValue(staff.loginAccess)}
              </span>
            </div>
          </div>
        </div>

        {/* <div className="relative mt-4 flex flex-wrap gap-x-4 gap-y-2 rounded-xl bg-white/14 !px-4 !py-3 text-sm font-semibold text-white/80">
          {documents.map((document) => (
            <DocumentSummaryPill key={document.title} document={document} />
          ))}
        </div> */}
      </div>

      <div className="!px-5 !pb-5 !pt-3">
        <SectionTitle icon={<UserOutlined />}>
          Personal Information
        </SectionTitle>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <PersonalInfoItem
              icon={<SafetyCertificateOutlined />}
              label="Role"
              value={staff.role}
            />
            <PersonalInfoItem
              icon={<SafetyCertificateOutlined />}
              label="Designation"
              value={staff.designation}
            />
            <PersonalInfoItem
              icon={<IdcardOutlined />}
              label="Nationality"
              value={staff.nationality}
            />
            <PersonalInfoItem
              icon={<PhoneOutlined />}
              label="Contact"
              value={staff.contact}
              mono
            />
            <PersonalInfoItem
              icon={<MailOutlined />}
              label="Email"
              value={staff.email}
            />
            <PersonalInfoItem
              icon={<UserOutlined />}
              label="Username"
              value={staff.username}
              mono
            />
            <PersonalInfoItem
              icon={<CalendarOutlined />}
              label="Date of Birth"
              value={formatDate(staff.DateOfBirth)}
            />
            <PersonalInfoItem
              icon={<BankOutlined />}
              label="Company"
              value={staff.companyName}
            />
          </div>
        </div>

        <SectionTitle icon={<IdcardOutlined />}>
          Documents & Expiry
        </SectionTitle>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {documents.map((document) => (
            <DocumentCard key={document.title} {...document} />
          ))}
        </div>

        <SectionTitle icon={<FileTextOutlined />}>Other Details</SectionTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <QuickInfo
            icon={<CalendarOutlined />}
            label="Move-in Date"
            value={formatDate(staff.moveInDate)}
          />
          <QuickInfo
            icon={<IdcardOutlined />}
            label="Job Title"
            value={staff.jobTitle}
          />
          <QuickInfo
            icon={<FileTextOutlined />}
            label="Remarks"
            value={staff.remarks}
          />
        </div>
      </div>
    </Modal>
  );
};

export default StaffViewModal;
