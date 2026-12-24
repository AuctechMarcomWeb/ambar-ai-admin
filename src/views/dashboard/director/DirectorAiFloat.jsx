// Amber AI for the Director dashboard (Gemini-style).
// Floating button (bottom-right) → side drawer chat: gradient greeting,
// suggestion cards, clean answers, pill input, and a full "Live" voice mode
// whose glow follows the Director's voice (Chrome / Edge / Safari).
// API: POST ai/director/ask (Claude or Gemini, picked on the server).
import React, { useContext, useEffect, useRef, useState } from "react";
import { Drawer } from "antd";
import {
  ArrowUpOutlined,
  HistoryOutlined,
  DeleteOutlined,
  MessageOutlined,
  SearchOutlined,
  PlusOutlined,
  AudioOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  EditOutlined,
  SoundOutlined,
  MutedOutlined,
  PauseOutlined,
  ReloadOutlined,
  StarFilled,
  TeamOutlined,
  TruckOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { deleteRequest, getRequest, postRequest, putRequest } from "../../../Helpers";
import { AppContext } from "../../../Context/AppContext";
import "./directorAi.css";

const STARTERS = [
  { q: "How many trips are late today, and why?", icon: <ClockCircleOutlined />, bg: "#e8f0fe", fg: "#1a73e8" },
  { q: "Show this week's expenses by type", icon: <WalletOutlined />, bg: "#e6f4ea", fg: "#188038" },
  { q: "Which vehicles are inside the factory right now?", icon: <TruckOutlined />, bg: "#f3e8fd", fg: "#8e24aa" },
  { q: "Which driver has the most delays?", icon: <TeamOutlined />, bg: "#fce8e6", fg: "#d93025" },
];
const PROVIDER = { anthropic: "Claude", gemini: "Gemini" };
const MAX_TURNS = 20;

const errText = (e) => e?.response?.data?.message || e?.message || "AI could not answer. Please try again.";
// Browser text-to-speech: Indian-English voice for romanised Hinglish, Hindi for Devanagari
const TTS = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
const forSpeech = (t) =>
  String(t || "")
    .replace(/[*_#`>|]/g, " ")
    .replace(/₹\s?([\d,]+(?:\.\d+)?)/g, "$1 rupees")
    .replace(/\s*[•·]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
const pickVoice = (lang) => {
  const voices = TTS?.getVoices() || [];
  const want = lang.toLowerCase();
  return (
    voices.find((v) => v.lang?.toLowerCase().replace("_", "-") === want && /google|natural|online/i.test(v.name)) ||
    voices.find((v) => v.lang?.toLowerCase().replace("_", "-") === want) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith(want.slice(0, 2))) ||
    null
  );
};

const SpeechRec = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

// Sparkle icon (four-point star)
const Spark = ({ spin }) => (
  <div className={`aai-spark${spin ? " spin" : ""}`}>
    <StarFilled />
  </div>
);

const Answer = ({ data, onAsk, onRetry, busy, speaking, onSpeak }) => (
  <div className="aai-ai">
    <Spark />
    <div className="aai-ai-body">
      <div className="aai-answer">{data.answer}</div>

      {data.kpis?.length ? (
        <div className="aai-kpis">
          {data.kpis.map((k, i) => (
            <div key={i} className={`aai-kpi ${k.tone || "info"}`}>
              <b>{k.value}</b>
              <span>{k.label}</span>
            </div>
          ))}
        </div>
      ) : null}

      {data.table?.rows?.length ? (
        <div className="aai-table">
          {data.table.title ? <div className="aai-table-title">{data.table.title}</div> : null}
          <div className="aai-table-wrap">
            <table>
              <thead>
                <tr>
                  {data.table.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.table.rows.map((r, ri) => (
                  <tr key={ri}>
                    {data.table.columns.map((c, ci) => (
                      <td key={c}>{r[ci]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className="aai-actions">
        {onSpeak ? (
          <button type="button" className={`aai-icon-btn${speaking ? " on" : ""}`} title={speaking ? "Stop" : "Read aloud"} onClick={onSpeak}>
            {speaking ? <PauseOutlined /> : <SoundOutlined />}
          </button>
        ) : null}
        <button type="button" className="aai-icon-btn" title="Ask again" disabled={busy} onClick={onRetry}>
          <ReloadOutlined />
        </button>
        {speaking ? <span className="aai-speaking">Speaking…</span> : null}
        {data.meta && !speaking ? (
          <span className="aai-meta">
            {(data.meta.ms / 1000).toFixed(1)}s · {PROVIDER[data.meta.provider] || "AI"} · live data
          </span>
        ) : null}
      </div>

      {data.followUps?.length ? (
        <div className="aai-follows">
          {data.followUps.map((q) => (
            <button key={q} type="button" className="aai-follow" disabled={busy} onClick={() => onAsk(q)}>
              {q}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  </div>
);

/* ── history (saved on the server – same in the app and here) ───────── */
const MAX_CHATS = 50;
const legacyKey = (uid) => `amberAI.chats.${uid || "me"}`; // old browser-only history
const dataOf = (r) => r?.data?.data;
const sortChats = (list) => [...list].sort((a, b) => b.updatedAt - a.updatedAt);
const fetchChats = async () => {
  try {
    const list = dataOf(await getRequest("ai/director/chats"));
    return Array.isArray(list) ? sortChats(list) : null;
  } catch {
    return null;
  }
};
// One-time upload of the history this browser kept before the server had it
const uploadLegacy = async (uid) => {
  let old = null;
  try {
    old = JSON.parse(localStorage.getItem(legacyKey(uid)) || "null");
  } catch {
    old = null;
  }
  if (!Array.isArray(old) || !old.length) return;
  const chats = old
    .map((c) => ({
      id: String(c.id).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64),
      updatedAt: c.updatedAt,
      turns: (c.turns || []).filter((t) => t.answer || t.error).slice(-MAX_TURNS),
    }))
    .filter((c) => c.id.length >= 4 && c.turns.length)
    .slice(0, 30);
  try {
    if (chats.length) await postRequest({ url: "ai/director/chats/import", cred: { chats } });
    localStorage.removeItem(legacyKey(uid));
  } catch {
    // try again next time
  }
};
const groupChats = (list, query) => {
  const q = query.trim().toLowerCase();
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const today = d.getTime();
  const groups = [
    { title: "Today", items: [] },
    { title: "Yesterday", items: [] },
    { title: "Previous 7 days", items: [] },
    { title: "Older", items: [] },
  ];
  list
    .filter((c) => !q || String(c.title).toLowerCase().includes(q) || (c.questions || []).some((x) => String(x).toLowerCase().includes(q)))
    .forEach((c) => {
      const g = c.updatedAt >= today ? 0 : c.updatedAt >= today - 86400000 ? 1 : c.updatedAt >= today - 6 * 86400000 ? 2 : 3;
      groups[g].items.push(c);
    });
  return groups.filter((g) => g.items.length);
};
const timeLabel = (ts) => {
  const d = new Date(ts);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const DirectorAiFloat = () => {
  const { user } = useContext(AppContext) || {};
  const firstName = String(user?.name || "").trim().split(/\s+/)[0] || "Director";

  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [turns, setTurns] = useState([]);
  const uid = user?.id || user?._id || user?.userId || "me";
  const [chats, setChats] = useState([]);
  const [opening, setOpening] = useState(false);
  const [historyNote, setHistoryNote] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyQuery, setHistoryQuery] = useState("");
  const [activeChat, setActiveChat] = useState(null);
  const chatIdRef = useRef(null);
  const openedTurns = useRef(null);
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [status, setStatus] = useState(null);

  // voice
  const [live, setLive] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [voiceErr, setVoiceErr] = useState("");
  const recRef = useRef(null);
  const liveRef = useRef(null);
  const audioRef = useRef(null); // { stream, ctx, raf }
  const sendOnEnd = useRef(true);

  const endRef = useRef(null);
  const inputRef = useRef(null);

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

  /* ── spoken answers ─────────────────────────────── */
  const [speakingId, setSpeakingId] = useState(null);
  const [muted, setMuted] = useState(false);
  const dictated = useRef(false);
  const stopSpeaking = () => {
    TTS?.cancel();
    setSpeakingId(null);
  };
  const speak = (id, raw) => {
    if (!TTS) return;
    TTS.cancel();
    const say = forSpeech(raw);
    if (!say) return;
    const lang = /[\u0900-\u097F]/.test(say) ? "hi-IN" : "en-IN";
    const u = new SpeechSynthesisUtterance(say);
    u.lang = lang;
    const v = pickVoice(lang);
    if (v) u.voice = v;
    u.rate = 1;
    u.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
    u.onerror = u.onend;
    setSpeakingId(id);
    TTS.speak(u);
  };
  useEffect(() => {
    TTS?.getVoices(); // voices load async in Chrome
    return () => TTS?.cancel();
  }, []);
  useEffect(() => {
    if (!open) stopSpeaking();
  }, [open]);

  // Voice questions get a spoken answer (unless muted)
  const ask = async (raw, { voice: byVoice = false } = {}) => {
    const question = String(raw ?? text).trim();
    if (question.length < 2 || busy) return;
    if (!chatIdRef.current) {
      chatIdRef.current = `c${Date.now()}`;
      setActiveChat(chatIdRef.current);
    }
    const speakBack = (byVoice || (raw == null && dictated.current)) && !muted;
    dictated.current = false;
    stopSpeaking();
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
      if (speakBack && data?.answer) speak(id, data.answer);
    } catch (e) {
      setTurns((p) => p.map((t) => (t.id === id ? { ...t, error: errText(e) } : t)));
    } finally {
      setBusy(false);
    }
  };

  /* ── voice ─────────────────────────────────────────── */
  const stopMeter = () => {
    const a = audioRef.current;
    if (!a) return;
    cancelAnimationFrame(a.raf);
    a.stream?.getTracks().forEach((t) => t.stop());
    a.ctx?.close?.().catch(() => {});
    audioRef.current = null;
    liveRef.current?.style.setProperty("--lvl", 0);
  };

  // Mic loudness → CSS --lvl (0..1) so the orb and glow follow the voice
  const startMeter = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const an = ctx.createAnalyser();
      an.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize);
      let lvl = 0;
      const tick = () => {
        if (!audioRef.current) return;
        an.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i += 1) {
          const v = (buf[i] - 128) / 128;
          sum += v * v;
        }
        lvl = lvl * 0.7 + Math.min(1, Math.sqrt(sum / buf.length) * 6) * 0.3;
        liveRef.current?.style.setProperty("--lvl", lvl.toFixed(3));
        audioRef.current.raf = requestAnimationFrame(tick);
      };
      audioRef.current = { stream, ctx, raf: 0 };
      tick();
    } catch {
      // no meter – the orb just breathes
    }
  };

  const closeLive = () => {
    stopMeter();
    setLive(false);
    setListening(false);
  };

  const startVoice = () => {
    if (!SpeechRec || busy) return;
    dictRef.current?.abort();
    stopSpeaking();
    setHeard("");
    setVoiceErr("");
    setLive(true);
    sendOnEnd.current = true;
    const rec = new SpeechRec();
    rec.lang = "hi-IN"; // Hindi + English words both come through
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    let lastText = "";
    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
        const t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalText += t;
        else interim += t;
      }
      lastText = (finalText + interim).trim();
      setHeard(lastText);
    };
    rec.onerror = (e) => {
      if (e.error === "aborted") return;
      setVoiceErr(
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "Microphone permission is off. Allow the mic in your browser."
          : e.error === "no-speech"
          ? "Didn't catch that. Tap the mic and try again."
          : "Voice didn't work. Try again or type your question.",
      );
    };
    rec.onend = () => {
      setListening(false);
      stopMeter();
      recRef.current = null;
      const q = (finalText || lastText).trim();
      if (sendOnEnd.current && q.length >= 2) {
        setLive(false);
        ask(q, { voice: true });
      } else if (sendOnEnd.current) {
        setVoiceErr((v) => v || "Didn't catch that. Tap the mic and try again.");
      }
    };
    recRef.current = rec;
    setListening(true);
    rec.start();
    startMeter();
  };

  // Mic in the input bar: words are written into the box live; edit, then Send
  const [dictating, setDictating] = useState(false);
  const dictRef = useRef(null);
  const toggleDictation = () => {
    if (dictRef.current) {
      dictRef.current.stop();
      return;
    }
    if (!SpeechRec || busy) return;
    stopSpeaking();
    const base = text.trim();
    const rec = new SpeechRec();
    rec.lang = "hi-IN";
    rec.interimResults = true;
    rec.continuous = true;
    let finalText = "";
    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
        const t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalText += `${t} `;
        else interim += t;
      }
      setText([base, (finalText + interim).trim()].filter(Boolean).join(" "));
      dictated.current = true;
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setVoiceErr("Microphone permission is off. Allow the mic in your browser.");
      }
    };
    rec.onend = () => {
      dictRef.current = null;
      setDictating(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    };
    dictRef.current = rec;
    setVoiceErr("");
    setDictating(true);
    rec.start();
  };

  const stopVoice = () => recRef.current?.stop();
  const cancelVoice = () => {
    sendOnEnd.current = false;
    recRef.current?.abort();
    closeLive();
  };
  const voiceToKeyboard = () => {
    sendOnEnd.current = false;
    recRef.current?.abort();
    if (heard) setText(heard);
    closeLive();
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  useEffect(
    () => () => {
      sendOnEnd.current = false;
      dictRef.current?.abort();
      recRef.current?.abort();
      stopMeter();
    },
    [],
  );

  // Load when the drawer or the history panel opens (chats asked in the app show up too)
  useEffect(() => {
    if (!open && !historyOpen) return undefined;
    let alive = true;
    uploadLegacy(uid)
      .then(fetchChats)
      .then((list) => alive && list && setChats(list));
    return () => {
      alive = false;
    };
  }, [open, historyOpen, uid]);

  // Save the chat after every answer
  useEffect(() => {
    if (busy || !chatIdRef.current || turns === openedTurns.current) return;
    const done = turns.filter((t) => t.answer || t.error).slice(-MAX_TURNS);
    if (!done.length) return;
    const id = chatIdRef.current;
    putRequest({ url: `ai/director/chats/${encodeURIComponent(id)}`, cred: { turns: done } })
      .then((r) => {
        const d = dataOf(r) || {};
        const item = {
          id,
          title: d.title || done[0].question.slice(0, 120),
          updatedAt: d.updatedAt || Date.now(),
          count: done.length,
          questions: done.map((t) => t.question),
        };
        setChats((list) => sortChats([item, ...list.filter((c) => c.id !== id)]).slice(0, MAX_CHATS));
      })
      .catch(() => {});
  }, [turns, busy]);

  const newChat = () => {
    if (busy) return;
    stopSpeaking();
    setTurns([]);
    chatIdRef.current = null;
    setActiveChat(null);
    setHistoryOpen(false);
    setHistoryNote("");
  };
  const openChat = async (c) => {
    if (busy || opening) return;
    stopSpeaking();
    setHistoryOpen(false);
    setHistoryNote("");
    setOpening(true);
    let saved = null;
    try {
      saved = dataOf(await getRequest(`ai/director/chats/${encodeURIComponent(c.id)}`))?.turns;
    } catch {
      saved = null;
    }
    setOpening(false);
    if (!Array.isArray(saved)) {
      setHistoryNote("Couldn't open this chat. Please try again.");
      return;
    }
    chatIdRef.current = c.id;
    setActiveChat(c.id);
    openedTurns.current = saved;
    setTurns(saved);
  };
  const removeChat = async (c) => {
    if (!window.confirm(`Delete this chat?\n\n"${c.title}"`)) return;
    try {
      await deleteRequest(`ai/director/chats/${encodeURIComponent(c.id)}`);
    } catch {
      // already gone
    }
    setChats((list) => list.filter((x) => x.id !== c.id));
    if (c.id === chatIdRef.current) {
      setTurns([]);
      chatIdRef.current = null;
      setActiveChat(null);
    }
  };
  const removeAll = async () => {
    if (!window.confirm("Delete all history? It will be removed from both the app and the admin panel.")) return;
    try {
      await deleteRequest("ai/director/chats");
    } catch {
      // ignore
    }
    setChats([]);
    setTurns([]);
    chatIdRef.current = null;
    setActiveChat(null);
  };

  const providers = (status?.providers || []).map((p) => PROVIDER[p] || p).join(" + ");
  const canSend = text.trim().length >= 2 && !busy;
  const liveStatus = voiceErr || (listening ? (heard ? "Listening…" : "Go ahead, I'm listening") : "Thinking…");

  return (
    <>
      <button type="button" className="aai-fab" title="Ask Amber AI" aria-label="Open Amber AI" onClick={() => setOpen(true)}>
        <StarFilled />
      </button>

      <Drawer
        open={open}
        onClose={() => {
          cancelVoice();
          setOpen(false);
        }}
        width={Math.min(580, typeof window !== "undefined" ? window.innerWidth : 580)}
        closable={false}
        styles={{ body: { padding: 0, display: "flex", flexDirection: "column" }, header: { display: "none" } }}
        destroyOnClose={false}
      >
        <div className="aai">
          <div className="aai-head">
            <button type="button" className="aai-icon-btn" title="Chat history" onClick={() => setHistoryOpen(true)}>
              <HistoryOutlined />
            </button>
            <div className="aai-head-title">
              Amber AI {providers ? <span className="aai-badge">{providers}</span> : null}
            </div>
            {TTS ? (
              <button
                type="button"
                className="aai-icon-btn"
                title={muted ? "Voice replies: off" : "Voice replies: on"}
                onClick={() => {
                  if (!muted) stopSpeaking();
                  setMuted((m) => !m);
                }}
              >
                {muted ? <MutedOutlined /> : <SoundOutlined />}
              </button>
            ) : null}
            <button
              type="button"
              className="aai-icon-btn"
              title="New chat"
              disabled={!turns.length || busy}
              onClick={newChat}
            >
              <EditOutlined />
            </button>
            <button type="button" className="aai-icon-btn" title="Close" onClick={() => setOpen(false)}>
              <CloseOutlined />
            </button>
          </div>

          <div className="aai-scroll">
            {opening ? (
              <div className="aai-ai" style={{ justifyContent: "center", padding: "30px 0" }}>
                <Spark spin />
                <div className="aai-thinking">Opening chat…</div>
              </div>
            ) : null}
            {historyNote ? <div className="aai-warn">{historyNote}</div> : null}
            {!turns.length && !opening ? (
              <div className="aai-empty">
                <h2 className="aai-hello">Hello, {firstName}</h2>
                <div className="aai-hello-sub">What would you like to know?</div>
                <div className="aai-note">Ask about trips, vehicles, drivers, delays or expenses — type or speak.</div>
                {status?.configured === false ? (
                  <div className="aai-warn">AI is not set up yet. Add ANTHROPIC_API_KEY or GEMINI_API_KEY in the backend .env.</div>
                ) : null}
                {status?.configured === "forbidden" ? <div className="aai-warn">Amber AI is available for the Director login only.</div> : null}
                <div className="aai-cards">
                  {STARTERS.map((c) => (
                    <button key={c.q} type="button" className="aai-card" disabled={busy} onClick={() => ask(c.q)}>
                      {c.q}
                      <span className="aai-card-ico" style={{ background: c.bg, color: c.fg }}>
                        {c.icon}
                      </span>
                    </button>
                  ))}
                </div>
                {chats.length ? (
                  <div className="aai-recent">
                    <div className="aai-recent-head">
                      <b>Recent chats</b>
                      <button type="button" onClick={() => setHistoryOpen(true)}>
                        See all
                      </button>
                    </div>
                    {chats.slice(0, 3).map((c) => (
                      <button key={c.id} type="button" className="aai-recent-item" onClick={() => openChat(c)}>
                        <MessageOutlined /> <span>{c.title}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {turns.map((t) => (
              <div key={t.id} className="aai-turn">
                <div className="aai-user">
                  <div>{t.question}</div>
                </div>
                {t.answer ? (
                  <Answer
                    data={t.answer}
                    onAsk={ask}
                    onRetry={() => ask(t.question)}
                    busy={busy}
                    speaking={speakingId === t.id}
                    onSpeak={TTS ? () => (speakingId === t.id ? stopSpeaking() : speak(t.id, t.answer.answer)) : null}
                  />
                ) : t.error ? (
                  <div className="aai-ai">
                    <Spark />
                    <div className="aai-ai-body aai-err">
                      {t.error}
                      <br />
                      <button type="button" disabled={busy} onClick={() => ask(t.question)}>
                        <ReloadOutlined /> Try again
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="aai-ai">
                    <Spark spin />
                    <div className="aai-ai-body">
                      <div className="aai-thinking">Checking your data… {elapsed}s</div>
                      <div className="aai-shimmer" style={{ width: "92%" }} />
                      <div className="aai-shimmer" style={{ width: "75%" }} />
                      <div className="aai-shimmer" style={{ width: "55%" }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="aai-bottom">
            <div className="aai-pill">
              <textarea
                ref={inputRef}
                rows={1}
                value={text}
                maxLength={1000}
                placeholder={dictating ? "Listening… your words will appear here" : "Ask Amber AI"}
                disabled={busy}
                readOnly={dictating}
                onChange={(e) => {
                  setText(e.target.value);
                  if (!e.target.value) dictated.current = false;
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask();
                  }
                }}
              />
              {SpeechRec ? (
                <button
                  type="button"
                  className={`aai-round${dictating ? " rec" : ""}`}
                  title={dictating ? "Stop" : "Dictate"}
                  disabled={busy}
                  onClick={toggleDictation}
                >
                  {dictating ? <i className="aai-stop" /> : <AudioOutlined />}
                </button>
              ) : null}
              {dictating ? null : canSend ? (
                <button type="button" className="aai-round grad" title="Send" onClick={() => ask()}>
                  <ArrowUpOutlined />
                </button>
              ) : SpeechRec ? (
                <button type="button" className="aai-round grad" title="Live voice mode" disabled={busy} onClick={startVoice}>
                  <span className="aai-wave">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </button>
              ) : null}
            </div>
            {voiceErr && !live ? <div className="aai-disclaimer aai-rec-note">{voiceErr}</div> : null}
            <div className={`aai-disclaimer${dictating ? " aai-rec-note" : ""}`}>
              {dictating
                ? "● Listening — click ■ when done, then Send"
                : "Amber AI answers from your live data. Please double-check important details."}
            </div>
          </div>

          {historyOpen ? (
            <>
              <div className="aai-hist-backdrop" onClick={() => setHistoryOpen(false)} />
              <div className="aai-hist">
                <div className="aai-hist-head">
                  <b>Your chats</b>
                  <button type="button" className="aai-icon-btn" title="Close" onClick={() => setHistoryOpen(false)}>
                    <CloseOutlined />
                  </button>
                </div>
                <button type="button" className="aai-hist-new" onClick={newChat}>
                  <span>
                    <PlusOutlined />
                  </span>
                  New chat
                </button>
                <div className="aai-hist-search">
                  <SearchOutlined />
                  <input value={historyQuery} onChange={(e) => setHistoryQuery(e.target.value)} placeholder="Search chats" />
                </div>
                <div className="aai-hist-list">
                  {!chats.length ? (
                    <div className="aai-hist-empty">No chats yet. Everything you ask will be saved here.</div>
                  ) : (
                    (() => {
                      const groups = groupChats(chats, historyQuery);
                      return groups.length ? (
                        groups.map((g) => (
                          <div key={g.title}>
                            <div className="aai-hist-group">{g.title}</div>
                            {g.items.map((c) => (
                              <div key={c.id} className={`aai-hist-item${c.id === activeChat ? " active" : ""}`} onClick={() => openChat(c)}>
                                <MessageOutlined />
                                <div>
                                  <div className="t">{c.title}</div>
                                  <div className="m">
                                    {c.count ?? c.questions?.length ?? 0} questions · {timeLabel(c.updatedAt)}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  title="Delete"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeChat(c);
                                  }}
                                >
                                  <DeleteOutlined />
                                </button>
                              </div>
                            ))}
                          </div>
                        ))
                      ) : (
                        <div className="aai-hist-empty">No chats match "{historyQuery}".</div>
                      );
                    })()
                  )}
                </div>
                {chats.length ? (
                  <button type="button" className="aai-hist-clear" onClick={removeAll}>
                    <DeleteOutlined /> Delete all history
                  </button>
                ) : null}
              </div>
            </>
          ) : null}

          {live ? (
            <div className="aai-live" ref={liveRef}>
              <div className="aai-live-glow" />
              <div className="aai-live-top">
                <span className="aai-live-pill">
                  <i className={listening ? "" : "off"} /> Live
                </span>
                <button type="button" className="aai-live-btn" title="Close" onClick={cancelVoice}>
                  <CloseOutlined />
                </button>
              </div>
              <div className="aai-live-center">
                <div className="aai-orb-box">
                  <div className="aai-halo" />
                  <div className="aai-orb">
                    <span>
                      <StarFilled />
                    </span>
                  </div>
                </div>
                <div className={`aai-live-status${voiceErr ? " err" : ""}`}>{liveStatus}</div>
                <div className="aai-live-text">{heard || " "}</div>
              </div>
              <div className="aai-live-controls">
                <button type="button" className="aai-live-btn" title="Type instead" onClick={voiceToKeyboard}>
                  <EditOutlined />
                </button>
                {voiceErr ? (
                  <button type="button" className="aai-live-main grad" title="Try again" onClick={startVoice}>
                    <AudioOutlined />
                  </button>
                ) : (
                  <button type="button" className="aai-live-main" title="Stop & send" disabled={!listening} onClick={stopVoice}>
                    <i />
                  </button>
                )}
                <button type="button" className="aai-live-btn cancel" title="Cancel" onClick={cancelVoice}>
                  <CloseOutlined />
                </button>
              </div>
              <div className="aai-live-hint">{listening ? "Click the middle button when you finish" : " "}</div>
            </div>
          ) : null}
        </div>
      </Drawer>
    </>
  );
};

export default DirectorAiFloat;
