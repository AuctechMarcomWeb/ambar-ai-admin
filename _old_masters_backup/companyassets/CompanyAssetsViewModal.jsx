import React from "react";
import { Modal } from "antd";
import {
  BankOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  IdcardOutlined,
  SafetyCertificateOutlined,
  WarningOutlined,
} from "@ant-design/icons";

const emptyValue = "-";

const isEmpty = (value) =>
  value === null || value === undefined || value === "" || value === "—";

const formatValue = (value) => (isEmpty(value) ? emptyValue : value);

const getDocumentUrls = (value) =>
  String(value || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);

const isImageUrl = (url = "") =>
  /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(url.split("?")[0]);

const formatDate = (value) => {
  if (isEmpty(value)) return emptyValue;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name = "") =>
  String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "AS";

const getExpiryState = (value) => {
  if (isEmpty(value)) {
    return {
      label: "Not Set",
      tone: "neutral",
      icon: <CalendarOutlined />,
    };
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return {
      label: "Not Set",
      tone: "neutral",
      icon: <CalendarOutlined />,
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  const daysLeft = Math.ceil((date - today) / 86400000);

  if (date < today) {
    return {
      label: "Expired",
      tone: "danger",
      icon: <WarningOutlined />,
    };
  }

  if (daysLeft <= 30) {
    return {
      label: "Expiring Soon",
      tone: "warning",
      icon: <WarningOutlined />,
    };
  }

  return {
    label: "Valid",
    tone: "success",
    icon: <CheckCircleOutlined />,
  };
};

const toneStyles = {
  success: {
    border: "!border-l-4 !border-l-emerald-500",
    text: "text-emerald-700",
    icon: "bg-emerald-100 text-emerald-700",
    badge: "bg-emerald-100 text-emerald-700",
    dot: "bg-emerald-500",
  },
  warning: {
    border: "!border-l-4 !border-l-amber-500",
    text: "text-amber-700",
    icon: "bg-amber-50 text-amber-600",
    badge: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  danger: {
    border: "!border-l-4 !border-l-rose-500",
    text: "text-rose-700",
    icon: "bg-rose-50 text-rose-600",
    badge: "bg-rose-100 text-rose-700",
    dot: "bg-rose-500",
  },
  neutral: {
    border: "!border-l-4 !border-l-slate-300",
    text: "text-slate-500",
    icon: "bg-slate-50 text-slate-500",
    badge: "bg-slate-100 text-slate-500",
    dot: "bg-slate-300",
  },
};

const statusClass = (status) => {
  const value = String(status || "").toLowerCase();
  if (value === "active" || value === "renewed") {
    return "bg-emerald-100 text-emerald-700";
  }
  if (value === "expired" || value === "cancelled") {
    return "bg-rose-100 text-rose-700";
  }
  return "bg-slate-100 text-slate-600";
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

const SummaryPill = ({ label, value, tone = "success" }) => (
  <span className="flex items-center gap-2 whitespace-nowrap">
    <span className={`h-2 w-2 rounded-full ${toneStyles[tone].dot}`} />
    <span className="text-[13px] font-semibold text-white">{label}</span>
    <span className="text-[11px] text-white/70">{formatValue(value)}</span>
  </span>
);

const InfoItem = ({ icon, label, value, mono = false }) => (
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
          "mt-0.5 truncate text-[14px] font-semibold text-slate-800",
          mono ? "font-mono text-[13px]" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {formatValue(value)}
      </div>
    </div>
  </div>
);

const DocumentPreview = ({ url, index }) => {
  const image = isImageUrl(url);

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title={`Document ${index + 1}`}
      className="flex h-12 w-12 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50 text-[#155bd5] transition-colors hover:border-slate-300"
    >
      {image ? (
        <img
          src={url}
          alt={`Document ${index + 1}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <FilePdfOutlined className="text-lg" />
      )}
    </a>
  );
};

const CompanyAssetsViewModal = ({ visible, onCancel, asset }) => {
  if (!asset) return null;

  const expiry = getExpiryState(asset.expiryDate);
  const expiryStyle = toneStyles[expiry.tone];
  const documentUrls = getDocumentUrls(asset.documentUrl);

  return (
    <Modal
      title={null}
      open={visible}
      onCancel={onCancel}
      width="min(760px, calc(100vw - 24px))"
      centered
      destroyOnClose
      wrapClassName="company-asset-view-modal"
      closeIcon={<CloseOutlined />}
      styles={{
        content: { padding: 0, overflow: "hidden", borderRadius: 20 },
        body: {
          maxHeight: "70vh",
          overflowY: "auto",
          background: "#f8fafc",
          padding: 0,
          scrollbarWidth: "none",
          msOverflowStyle: "none",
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
            Last updated: {formatDate(asset.updatedAt)}
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md bg-[#1677ff] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#155bd5]"
          >
            Close
          </button>
        </div>
      }
    >
      <style>
        {`
          .company-asset-view-modal .ant-modal-close {
            color: #fff;
          }

          .company-asset-view-modal .ant-modal-close:hover {
            color: #fff;
            background: rgba(255, 255, 255, 0.12);
          }
        `}
      </style>

      <div className="relative overflow-hidden bg-[#244fd6] !px-5 !pb-5 !pt-5 text-white">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute right-20 top-20 h-36 w-36 rounded-full bg-white/8" />

        <div className="relative flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-xl font-bold shadow-inner">
            {getInitials(asset.documentName || asset.assetType)}
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">
              {formatValue(asset.assetCode)}
            </div>
            <div className="mt-1 truncate text-xl font-bold">
              {formatValue(asset.documentName)}
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-white/75">
              <span>{formatValue(asset.assetType)}</span>
              <span>•</span>
              <span>{formatValue(asset.companyName)}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <span
                className={`inline-flex rounded-full px-3 py-0.5 text-[11px] font-semibold ${statusClass(asset.status)}`}
              >
                {formatValue(asset.status)}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-semibold ${expiryStyle.badge}`}
              >
                {expiry.icon}
                {expiry.label}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-4 flex flex-wrap gap-x-4 gap-y-2 rounded-xl bg-white/14 !px-4 !py-3 text-sm font-semibold text-white/80">
          <SummaryPill label="Issue" value={formatDate(asset.issueDate)} />
          <SummaryPill
            label="Expiry"
            value={formatDate(asset.expiryDate)}
            tone={expiry.tone}
          />
          <SummaryPill label="Files" value={documentUrls.length || 0} />
        </div>
      </div>

      <div className="!px-5 !pb-5 !pt-3">
        <SectionTitle icon={<SafetyCertificateOutlined />}>
          Asset Information
        </SectionTitle>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem
              icon={<IdcardOutlined />}
              label="Asset Code"
              value={asset.assetCode}
              mono
            />
            <InfoItem
              icon={<SafetyCertificateOutlined />}
              label="Asset Type"
              value={asset.assetType}
            />
            <InfoItem
              icon={<BankOutlined />}
              label="Company"
              value={asset.companyName}
            />
            <InfoItem
              icon={<FileTextOutlined />}
              label="Document Name"
              value={asset.documentName}
            />
            <InfoItem
              icon={<CalendarOutlined />}
              label="Issue Date"
              value={formatDate(asset.issueDate)}
            />
            <InfoItem
              icon={<CalendarOutlined />}
              label="Expiry Date"
              value={formatDate(asset.expiryDate)}
            />
          </div>
        </div>

        <SectionTitle icon={<CalendarOutlined />}>Expiry Status</SectionTitle>
        <div
          className={`rounded-lg border border-slate-200 bg-white p-3 shadow-sm ${expiryStyle.border}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base ${expiryStyle.icon}`}
              >
                {expiry.icon}
              </span>
              <div className="min-w-0">
                <div className="truncate text-[15px] font-bold text-slate-800">
                  {expiry.label}
                </div>
                <div className={`text-[13px] font-semibold ${expiryStyle.text}`}>
                  {formatDate(asset.expiryDate)}
                </div>
              </div>
            </div>
            <span
              className={`inline-flex rounded-full px-3 py-0.5 text-[11px] font-semibold ${statusClass(asset.status)}`}
            >
              {formatValue(asset.status)}
            </span>
          </div>
        </div>

        <SectionTitle icon={<FilePdfOutlined />}>Documents</SectionTitle>
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          {documentUrls.length ? (
            <div className="flex flex-wrap gap-2">
              {documentUrls.map((url, index) => (
                <DocumentPreview key={`${url}-${index}`} url={url} index={index} />
              ))}
            </div>
          ) : (
            <span className="text-sm font-semibold text-slate-400">
              No documents uploaded
            </span>
          )}
        </div>

        <SectionTitle icon={<FileTextOutlined />}>Other Details</SectionTitle>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-md border border-slate-200 bg-white !px-3 !py-2 shadow-sm">
            <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
              Remarks
            </div>
            <div
              title={formatValue(asset.remarks)}
              className="truncate text-[13px] font-semibold text-slate-700"
            >
              {formatValue(asset.remarks)}
            </div>
          </div>
          <div className="rounded-md border border-slate-200 bg-white !px-3 !py-2 shadow-sm">
            <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
              Created At
            </div>
            <div className="truncate text-[13px] font-semibold text-slate-700">
              {formatDate(asset.createdAt)}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CompanyAssetsViewModal;
