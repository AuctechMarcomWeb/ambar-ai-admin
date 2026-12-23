// Acknowledgement Time master — how many minutes each role gets for its stage.
// After this time the stage is late and its owner must record a delay reason
// (acknowledge) in the app. The app, dashboard and reports all use these values.
// API: GET /sla-times · PUT /sla-times { items: [{ key, minutes }] }
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Card, Table, InputNumber, Button, Tag, Alert, Space, Tooltip, message } from "antd";
import { SaveOutlined, UndoOutlined, ReloadOutlined, ClockCircleOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { getRequest, putRequest } from "../../../Helpers";

const ROLE_COLOR = { GATE: "gold", TRANSPORT_MANAGER: "blue", DISPATCH: "purple", ACCOUNT: "green" };

const asHours = (m) => {
  const v = Number(m) || 0;
  const h = Math.floor(v / 60);
  const min = v % 60;
  if (!h) return `${min} min`;
  return min ? `${h} hr ${min} min` : `${h} hr`;
};

const AcknowledgementTimeMaster = () => {
  const [rows, setRows] = useState([]);
  const [edits, setEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getRequest("sla-times");
      setRows(res?.data?.data || []);
      setEdits({});
      setError("");
    } catch (e) {
      setError(e?.response?.data?.message || "Could not load acknowledgement times.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const valueOf = (r) => (edits[r.key] !== undefined ? edits[r.key] : r.minutes);
  const changed = useMemo(
    () => rows.filter((r) => edits[r.key] !== undefined && edits[r.key] !== r.minutes),
    [rows, edits],
  );
  const invalid = changed.some((r) => !edits[r.key] || edits[r.key] < 1 || edits[r.key] > 1440);

  const save = async () => {
    if (!changed.length) return;
    setSaving(true);
    try {
      const res = await putRequest({
        url: "sla-times",
        cred: { items: changed.map((r) => ({ key: r.key, minutes: edits[r.key] })) },
      });
      setRows(res?.data?.data || rows);
      setEdits({});
      message.success("Acknowledgement time saved. The app picks it up within 5 minutes.");
    } catch (e) {
      message.error(e?.response?.data?.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { title: "#", width: 50, render: (_, __, i) => i + 1 },
    {
      title: "Role",
      dataIndex: "roleLabel",
      width: 170,
      render: (v, r) => <Tag color={ROLE_COLOR[r.role] || "default"}>{v}</Tag>,
    },
    { title: "Stage", dataIndex: "stage", width: 200, render: (v) => <b>{v}</b> },
    {
      title: "Acknowledgement Time (minutes)",
      key: "minutes",
      width: 230,
      render: (_, r) => (
        <InputNumber
          min={1}
          max={1440}
          precision={0}
          value={valueOf(r)}
          onChange={(v) => setEdits((p) => ({ ...p, [r.key]: v }))}
          addonAfter="min"
          style={{ width: 170 }}
          status={edits[r.key] !== undefined && (!edits[r.key] || edits[r.key] < 1) ? "error" : undefined}
        />
      ),
    },
    {
      title: "In hours",
      key: "hours",
      width: 130,
      render: (_, r) => <span className="text-gray-600">{asHours(valueOf(r))}</span>,
    },
    {
      title: "Default",
      dataIndex: "defaultMinutes",
      width: 110,
      render: (v, r) => (
        <Space size={4}>
          <span className="text-gray-500">{v} min</span>
          {valueOf(r) !== v ? (
            <Tooltip title="Reset to default">
              <Button size="small" type="text" icon={<UndoOutlined />} onClick={() => setEdits((p) => ({ ...p, [r.key]: v }))} />
            </Tooltip>
          ) : null}
        </Space>
      ),
    },
    {
      title: "Last Updated",
      dataIndex: "updatedAt",
      render: (v) => (v ? dayjs(v).format("DD MMM YYYY, hh:mm A") : <span className="text-gray-400">Default (never changed)</span>),
    },
  ];

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="m-0 text-lg font-semibold">
            <ClockCircleOutlined className="me-2" />
            Acknowledgement Time Master
          </h4>
          <div className="text-xs text-gray-500">
            Time each role gets for its stage. After this, the stage shows as late and the role must record a delay reason.
          </div>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={load} disabled={saving}>
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={save}
            loading={saving}
            disabled={!changed.length || invalid}
          >
            Save{changed.length ? ` (${changed.length})` : ""}
          </Button>
        </Space>
      </div>
      {error ? <Alert type="error" message={error} className="mb-3" showIcon /> : null}
      <Alert
        type="info"
        showIcon
        className="mb-3"
        message="Loading / Unloading time is used for both Outward (loading) and Inward (unloading) trips. Allowed: 1 to 1440 minutes (24 hours)."
      />
      <Table rowKey="key" loading={loading} columns={columns} dataSource={rows} pagination={false} scroll={{ x: 1000 }} />
    </Card>
  );
};

export default AcknowledgementTimeMaster;
