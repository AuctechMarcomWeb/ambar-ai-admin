// "Added by" / "Last updated by" rows for master view modals.
// The backend sends createdByUser / updatedByUser { name, isFleetController }.
const fmtWhen = (d) => (d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "");

export const authorName = (u) =>
  u?.name ? `${u.name}${u.isFleetController ? " (Fleet Controller)" : ""}` : "—";

export const authorItems = (record = {}) => [
  { key: "createdBy", label: "Added By", children: authorName(record.createdByUser) },
  {
    key: "updatedBy",
    label: "Last Updated By",
    children: record.updatedByUser
      ? `${authorName(record.updatedByUser)}${record.updatedAt ? ` · ${fmtWhen(record.updatedAt)}` : ""}`
      : "—",
  },
];

// Export (Excel / PDF): plain names, empty when not recorded
export const authorExport = (record = {}) => ({
  "Added By": record.createdByUser ? authorName(record.createdByUser) : "",
  "Last Updated By": record.updatedByUser ? authorName(record.updatedByUser) : "",
});
