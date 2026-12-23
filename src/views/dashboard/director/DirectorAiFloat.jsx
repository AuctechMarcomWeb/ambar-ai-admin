// Floating "Ask AI" button (bottom-right of the Director dashboard) → side drawer chat.
// Type or speak (browser mic, Chrome/Edge) a question about trips, vehicles, drivers,
// delays or expenses. API: POST ai/director/ask (Claude or Gemini, picked on the server).
import React, { useEffect, useRef, useState } from "react";
import { Alert, Button, Drawer, FloatButton, Input, Spin, Table, Tag, Tooltip } from "antd";
import { AudioOutlined, DeleteOutlined, RobotOutlined, SendOutlined, StopOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { getRequest, postRequest } from "../../../Helpers";

const STARTERS = [
  "Aaj kitni trips late hain aur kyun?",
  "Is hafte ka total kharcha type-wise batao",
  "Kaun si gaadi abhi factory mein sabse zyada der se khadi hai?",
  "Kis driver ka kharcha is mahine sabse zyada hai?",
];
const TONE = { good: "green", bad: "red", warn: "gold", info: "blue" };
const PROVIDER = { anthropic: "Claude", gemini: "Gemini" };
const MAX_TURNS = 20;

const errText = (e) => e?.response?.data?.message || e?.message || "AI could not answer. Please try again.";

// Browser speech-to-text (Chrome / Edge / Safari). null when not supported.
const SpeechRec = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const Answer = ({ data, onAsk, busy }) => (
  <div style={{ background: "#fff", border: "1px solid #eee", borderRadius: 12, padding: 12, marginBottom: 14 }}>
    <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.55 }}>{data.answer}</div>
    {data.kpis?.length ? (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
        {data.kpis.map((k, i) => (
          <Tag key={i} color={TONE[k.tone] || "blue"} style={{ padding: "4px 10px", fontSize: 13 }}>
            <b>{k.value}</b> · {k.label}
          </Tag>
        ))}
      </div>
    ) : null}
    {data.table?.rows?.length ? (
      <div style={{ marginTop: 12 }}>
        {data.table.title ? <div style={{ fontWeight: 600, marginBottom: 6 }}>{data.table.title}</div> : null}
        <Table
          size="small"
          bordered
          pagination={data.table.rows.length > 10 ? { pageSize: 10, size: "small" } : false}
          scroll={{ x: true }}
          columns={data.table.columns.map((c, i) => ({ title: c, dataIndex: i, key: i }))}
          dataSource={data.table.rows.map((r, i) => ({ ...r, key: i }))}
        />
      </div>
    ) : null}
    {data.followUps?.length ? (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
        {data.followUps.map((q) => (
          <Button key={q} size="small" shape="round" disabled={busy} onClick={() => onAsk(q)}>
            {q}
          </Button>
        ))}
      </div>
    ) : null}
    {data.meta ? (
      <div style={{ fontSize: 11, color: "#999", marginTop: 8 }}>
        {(data.meta.ms / 1000).toFixed(1)}s · {PROVIDER[data.meta.provider] || data.meta.provider || ""}
      </div>
    ) : null}
  </div>
);

const DirectorAiFloat = () => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [turns, setTurns] = useState([]); // { id, question, answer?, error? }
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [status, setStatus] = useState(null);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const endRef = useRef(null);

  // First open: check the key and warm the data snapshot so the first answer is quick
  useEffect(() => {
    if (!open || status) return;
    getRequest("ai/director/status")
      .then((r) => setStatus(r?.data?.data || { configured: null }))
      .catch((e) => setStatus({ configured: e?.response?.status === 403 ? "forbidden" : null }));
  }, [open, status]);

  useEffect(() => {
    if (!busy) return undefined;
    setElapsed(0);
    const id = setInterval(() => setElapsed((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, [busy]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, busy]);

  useEffect(() => () => recRef.current?.abort?.(), []);

  const ask = async (raw) => {
    const question = String(raw ?? text).trim();
    if (question.length < 2 || busy) return;
    setText("");
    const id = Date.now();
    const history = turns
      .filter((t) => t.answer)
      .slice(-3)
      .flatMap((t) => [
        { role: "user", content: t.question },
        { role: "assistant", content: t.answer.answer },
      ]);
    setTurns((p) => [...p, { id, question }].slice(-MAX_TURNS));
    setBusy(true);
    try {
      const r = await postRequest({ url: "ai/director/ask", cred: { question, history } });
      const data = r?.data?.data;
      setTurns((p) => p.map((t) => (t.id === id ? (data ? { ...t, answer: data } : { ...t, error: errText() }) : t)));
    } catch (e) {
      setTurns((p) => p.map((t) => (t.id === id ? { ...t, error: errText(e) } : t)));
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    if (!SpeechRec) return;
    const rec = new SpeechRec();
    rec.lang = "hi-IN"; // Hindi + English words both come through
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
        const t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalText += t;
        else interim += t;
      }
      setText((finalText + interim).trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => {
      setListening(false);
      recRef.current = null;
      if (finalText.trim().length >= 2) ask(finalText);
    };
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const providers = (status?.providers || []).map((p) => PROVIDER[p] || p).join(" + ");

  return (
    <>
      <Tooltip title="Ask Amber AI" placement="left">
        <FloatButton
          type="primary"
          icon={<RobotOutlined />}
          description="AI"
          shape="circle"
          style={{ right: 28, bottom: 28, width: 60, height: 60 }}
          onClick={() => setOpen(true)}
        />
      </Tooltip>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        width={Math.min(560, typeof window !== "undefined" ? window.innerWidth : 560)}
        title={
          <span>
            <RobotOutlined style={{ color: "#5B2FC9", marginRight: 8 }} />
            Amber AI
            {providers ? <span style={{ fontSize: 12, color: "#999", fontWeight: 400 }}> · {providers}</span> : null}
          </span>
        }
        extra={
          turns.length ? (
            <Button size="small" icon={<DeleteOutlined />} disabled={busy} onClick={() => setTurns([])}>
              Clear
            </Button>
          ) : null
        }
        styles={{ body: { display: "flex", flexDirection: "column", padding: 0, background: "#f7f5fc" } }}
      >
        <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
          {status?.configured === false ? (
            <Alert type="warning" showIcon style={{ marginBottom: 12 }} message="AI is not set up yet. Add ANTHROPIC_API_KEY or GEMINI_API_KEY in the backend .env and restart." />
          ) : null}
          {status?.configured === "forbidden" ? (
            <Alert type="info" showIcon style={{ marginBottom: 12 }} message="Amber AI is available for the Director login only." />
          ) : null}

          {!turns.length ? (
            <div style={{ textAlign: "center", padding: "24px 8px" }}>
              <RobotOutlined style={{ fontSize: 40, color: "#5B2FC9" }} />
              <h3 style={{ margin: "10px 0 4px" }}>Namaste! Kya jaanna hai?</h3>
              <div style={{ color: "#777", marginBottom: 16 }}>Trips, gaadiyan, drivers, delay ya kharche – kuch bhi poochiye.</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {STARTERS.map((q) => (
                  <Button key={q} icon={<ThunderboltOutlined />} style={{ textAlign: "left", height: "auto", whiteSpace: "normal" }} onClick={() => ask(q)}>
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}

          {turns.map((t) => (
            <div key={t.id}>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
                <div style={{ background: "#5B2FC9", color: "#fff", padding: "8px 12px", borderRadius: "12px 12px 2px 12px", maxWidth: "85%", whiteSpace: "pre-wrap" }}>{t.question}</div>
              </div>
              {t.answer ? (
                <Answer data={t.answer} onAsk={ask} busy={busy} />
              ) : t.error ? (
                <Alert type="error" showIcon style={{ marginBottom: 14 }} message={t.error} action={<Button size="small" disabled={busy} onClick={() => ask(t.question)}>Retry</Button>} />
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#777", marginBottom: 14 }}>
                  <Spin size="small" /> Data dekh raha hoon… {elapsed}s
                </div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div style={{ borderTop: "1px solid #eee", background: "#fff", padding: 12 }}>
          {listening ? <div style={{ color: "#d4380d", fontSize: 12, marginBottom: 6 }}>● Sun raha hoon… boliye (Hindi / English)</div> : null}
          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <Input.TextArea
              value={text}
              onChange={(e) => setText(e.target.value)}
              autoSize={{ minRows: 1, maxRows: 4 }}
              maxLength={1000}
              placeholder="Kuch bhi poochiye… e.g. UP32AB1234 abhi kahan hai?"
              disabled={busy}
              readOnly={listening}
              onPressEnter={(e) => {
                if (!e.shiftKey) {
                  e.preventDefault();
                  ask();
                }
              }}
            />
            {SpeechRec ? (
              <Tooltip title={listening ? "Stop" : "Boliye"}>
                <Button danger={listening} shape="circle" icon={listening ? <StopOutlined /> : <AudioOutlined />} disabled={busy} onClick={toggleMic} />
              </Tooltip>
            ) : null}
            <Button type="primary" shape="circle" icon={<SendOutlined />} loading={busy} disabled={text.trim().length < 2} onClick={() => ask()} />
          </div>
        </div>
      </Drawer>
    </>
  );
};

export default DirectorAiFloat;
