// Dispatch (loading stage) events of a trip, from the report rows:
//   loadingAck     – why loading was late (reason, expected time, by whom)
//   loadingReverts – Start Loading tapped by mistake and reverted
import React from "react";
import { Tag, Tooltip } from "antd";
import dayjs from "dayjs";

const when = (v) => (v ? dayjs(v).format("DD MMM, hh:mm A") : "-");

export const ackText = (a) =>
  a ? `${a.reason}${a.expectedBy ? ` (expected ${when(a.expectedBy)})` : ""} – ${a.by || "-"}` : "";

export const revertsText = (list = []) =>
  list.map((r) => `${when(r.at)} by ${r.by || "-"}: ${r.reason}${r.startedAt ? ` (started ${when(r.startedAt)})` : ""}`).join(" | ");

export const LoadingEventsCell = ({ row }) => {
  const ack = row?.loadingAck;
  const reverts = row?.loadingReverts || [];
  if (!ack && !reverts.length) return "-";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {ack ? (
        <Tooltip title={`By ${ack.by || "-"} at ${when(ack.at)}${ack.expectedBy ? ` · expected ${when(ack.expectedBy)}` : ""}`}>
          <span style={{ fontSize: 12 }}>
            <Tag color="orange" style={{ marginRight: 4 }}>Late</Tag>
            {ack.reason}
          </span>
        </Tooltip>
      ) : null}
      {reverts.length ? (
        <Tooltip title={reverts.map((r) => `${when(r.at)} · ${r.by || "-"}: ${r.reason}`).join("\n")} overlayStyle={{ whiteSpace: "pre-line" }}>
          <Tag color="red" style={{ width: "fit-content" }}>Start reverted ×{reverts.length}</Tag>
        </Tooltip>
      ) : null}
    </div>
  );
};
