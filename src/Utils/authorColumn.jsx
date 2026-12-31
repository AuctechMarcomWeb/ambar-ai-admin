// "ADDED BY" column for master lists: who added the record, a Fleet
// Controller tag, and who last changed it when that is someone else.
import React from "react";
import { Tooltip } from "antd";

const fmt = (d) => (d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "");

const FcTag = () => (
  <span className="ml-1 rounded-md bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-600">Fleet Controller</span>
);

export const authorColumn = () => ({
  title: "ADDED BY",
  key: "addedBy",
  render: (_, r) => {
    const c = r.createdByUser;
    const u = r.updatedByUser;
    if (!c && !u) return <span>-</span>;
    return (
      <div style={{ lineHeight: 1.45, minWidth: 130 }}>
        {c ? (
          <Tooltip title={r.createdAt ? `Added ${fmt(r.createdAt)}` : ""}>
            <div>
              <span style={{ fontWeight: 600 }}>{c.name}</span>
              {c.isFleetController ? <FcTag /> : null}
            </div>
          </Tooltip>
        ) : (
          <div style={{ color: "#94a3b8" }}>-</div>
        )}
        {u && u.id !== c?.id ? (
          <Tooltip title={r.updatedAt ? `Updated ${fmt(r.updatedAt)}` : ""}>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              Updated by {u.name}
              {u.isFleetController ? <FcTag /> : null}
            </div>
          </Tooltip>
        ) : null}
      </div>
    );
  },
});
