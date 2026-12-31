// Trip details side panel (Admin / Director): every invoice and every photo
// of one trip – gate-in, loading (1–5), invoice (older trips), unloading.
// API: GET /trips/:id
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { Drawer, Descriptions, Tag, Image, Empty, Spin, Alert, Divider, Typography } from "antd";
import { getRequest } from "../../Helpers";

const fmt = (v) => (v ? dayjs(v).format("DD MMM YYYY, hh:mm A") : "-");

// Same list the server uses: new list column, else the old single text column
// "Ravi (Fleet Controller)" – steps the Fleet Controller did for another role stay visible
export const who = (u) =>
  u?.name ? `${u.name}${(u.roles || []).includes("FLEET_CONTROLLER") ? " (Fleet Controller)" : ""}` : "";

export const invoicesOf = (t) =>
  t?.billNumbers?.length
    ? t.billNumbers
    : String(t?.billNumber || "").split(",").map((x) => x.trim()).filter(Boolean);

const loadingPhotosOf = (t) =>
  t?.loadingPhotos?.length ? t.loadingPhotos : t?.loadingPhoto ? [t.loadingPhoto] : [];

const PhotoGroup = ({ title, photos }) => (
  <>
    <Divider orientation="left" plain>
      {title} {photos.length ? `(${photos.length})` : ""}
    </Divider>
    {photos.length ? (
      <Image.PreviewGroup>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {photos.map((src) => (
            <Image key={src} src={src} width={110} height={110} style={{ objectFit: "cover", borderRadius: 8 }} />
          ))}
        </div>
      </Image.PreviewGroup>
    ) : (
      <Typography.Text type="secondary">No photo</Typography.Text>
    )}
  </>
);

const TripDetailsDrawer = ({ tripId, open, onClose }) => {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !tripId) return undefined;
    let alive = true;
    setLoading(true);
    setError("");
    setTrip(null);
    getRequest(`trips/${tripId}`)
      .then((res) => alive && setTrip(res?.data?.data || null))
      .catch((e) => alive && setError(e?.response?.data?.message || e?.message || "Could not load trip."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [open, tripId]);

  const invoices = invoicesOf(trip);
  // Dispatch stage: late reason (acknowledged after assignment) and Start Loading reverts
  const meta = (l) => { try { return typeof l.metadata === "string" ? JSON.parse(l.metadata) : l.metadata || {}; } catch { return {}; } };
  const logs = trip?.logs || [];
  const loadingAck = [...logs].reverse().find((l) => l.action === "ACKNOWLEDGE_DELAY" && trip.assignedAt && new Date(l.performedAt) >= new Date(trip.assignedAt) && (!trip.loadingAt || new Date(l.performedAt) <= new Date(trip.loadingAt)));
  const ackExpected = loadingAck ? meta(loadingAck).expectedBy : null;
  const reverts = logs.filter((l) => l.action === "CANCELLED" && meta(l).type === "UNDO" && meta(l).step === "LOADING_START");
  const isInward = trip?.movementCategory === "INLOADING";

  return (
    <Drawer
      title={trip ? `Trip ${trip.tripNumber}` : "Trip details"}
      width={560}
      open={open}
      onClose={onClose}
      destroyOnHidden
    >
      {loading ? <Spin /> : null}
      {error ? <Alert type="error" message={error} showIcon /> : null}
      {!loading && !error && !trip ? <Empty /> : null}
      {trip ? (
        <>
          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label="Vehicle">{trip.vehicle?.registrationNumber || trip.vehicleRegNo}</Descriptions.Item>
            <Descriptions.Item label="Ownership">{trip.vehicle?.ownershipType || "-"}</Descriptions.Item>
            <Descriptions.Item label="Driver">{trip.driver?.name || "-"}</Descriptions.Item>
            <Descriptions.Item label="Company">{trip.company?.companyName || "-"}</Descriptions.Item>
            <Descriptions.Item label={isInward ? "Supplier" : "Customer"}>
              {(isInward ? trip.vendor?.vendorName : trip.customer?.partyName) || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Dispatch Manager">{trip.dispatchManager?.name || "-"}</Descriptions.Item>
            <Descriptions.Item label="Status">{trip.status}</Descriptions.Item>
            <Descriptions.Item label={isInward ? "Unloaded" : "Loaded"}>
              {fmt(trip.loadingAt)}
              {trip.loadingByUser?.name ? ` · ${who(trip.loadingByUser)}` : ""}
            </Descriptions.Item>
            {trip.loadingRemark ? <Descriptions.Item label="Loading remark">{trip.loadingRemark}</Descriptions.Item> : null}
            {loadingAck ? (
              <Descriptions.Item label={isInward ? "Unloading late – reason" : "Loading late – reason"}>
                {loadingAck.note || "-"}
                {ackExpected ? ` · expected ${fmt(ackExpected)}` : ""}
                {loadingAck.performer?.name ? ` · ${who(loadingAck.performer)}` : ""}
              </Descriptions.Item>
            ) : null}
            {reverts.length ? (
              <Descriptions.Item label="Start reverted">
                {reverts.map((l) => (
                  <div key={l.id}>
                    {fmt(l.performedAt)}{l.performer?.name ? ` · ${who(l.performer)}` : ""}: {l.note || "-"}
                  </div>
                ))}
              </Descriptions.Item>
            ) : null}
          </Descriptions>

          <Divider orientation="left" plain>
            Invoices {invoices.length ? `(${invoices.length})` : ""}
          </Divider>
          {invoices.length ? (
            <>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {invoices.map((n) => (
                  <Tag key={n} color="blue" style={{ fontSize: 13, padding: "2px 8px" }}>{n}</Tag>
                ))}
              </div>
              <Typography.Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
                Recorded {fmt(trip.billGeneratedAt)}
                {trip.billGeneratedByUser?.name ? ` by ${who(trip.billGeneratedByUser)}` : ""}
                {trip.billRemark ? ` · ${trip.billRemark}` : ""}
              </Typography.Paragraph>
            </>
          ) : (
            <Typography.Text type="secondary">No invoice yet</Typography.Text>
          )}

          <PhotoGroup title={isInward ? "Unloading photos" : "Loading photos"} photos={loadingPhotosOf(trip)} />
          {trip.gateInPhoto ? <PhotoGroup title="Gate-in photo" photos={[trip.gateInPhoto]} /> : null}
          {trip.billPhoto ? <PhotoGroup title="Invoice photo (older trip)" photos={[trip.billPhoto]} /> : null}
          {trip.unloadingPhoto ? <PhotoGroup title="Unloading at customer" photos={[trip.unloadingPhoto]} /> : null}
        </>
      ) : null}
    </Drawer>
  );
};

export default TripDetailsDrawer;
