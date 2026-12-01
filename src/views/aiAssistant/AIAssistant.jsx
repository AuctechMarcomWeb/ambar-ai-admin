import React, { useEffect, useRef, useState } from "react";
import { Button, Input, Select, Tag, Tooltip, message } from "antd";
import {
  RobotOutlined,
  SendOutlined,
  UserOutlined,
  ClearOutlined,
  LockOutlined,
  ClockCircleOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Option } = Select;

// ========== DUMMY AI RESPONSES (no API / no LLM connected) ==========
// Each answer = backend-calculated facts + record references + optional suggestion
const LAST_UPDATED = "2026-12-01 10:30";

const KNOWLEDGE = [
  {
    keywords: ["transit"],
    question: "How many vehicles are in transit?",
    facts: ["1 vehicle is currently in transit: DL01 EF 9012 (TRIP-0002) to ITC Ltd, Saharanpur.", "Last status update: 2026-12-02 10:15 by Transport Manager."],
    refs: [{ label: "TRIP-0002", to: "/transport/trip" }],
    note: "Status is based on recorded activity, not live GPS location.",
  },
  {
    keywords: ["delayed", "delay"],
    question: "Which vehicles are delayed and why?",
    facts: ["TRIP-0003 - MH12 GH 3456 (Pune to Lucknow) is delayed: Highway blocked near Kanpur.", "LU-0002 - Loading of HR26 CD 5678 started 50 min late: Forklift breakdown (Maintenance)."],
    refs: [{ label: "TRIP-0003", to: "/transport/trip" }, { label: "LU-0002", to: "/transport/loading-unloading" }],
    suggestion: "Consider assigning a follow-up task for TRIP-0003 and checking forklift maintenance.",
  },
  {
    keywords: ["dispatch", "pending dispatch"],
    question: "Which dispatches are pending?",
    facts: ["1 dispatch pending: DSP-0001 - SO-2026-1101 for Reliance Retail Ltd (4500 PCS), planned 2026-12-01 12:00.", "Release authorisation is not yet recorded."],
    refs: [{ label: "DSP-0001", to: "/transport/dispatch" }],
  },
  {
    keywords: ["expense", "transport expense"],
    question: "What are this month's approved transport expenses?",
    facts: ["Approved transport expenses (Nov 2026): ₹9,450 (1 bill - Diesel, TEX-0001).", "Pending approval: ₹1,180 (Toll). Correction required: ₹46,500 (Transporter bill - possible duplicate)."],
    refs: [{ label: "Transport Expenses", to: "/transport/expenses" }],
  },
  {
    keywords: ["not returned", "return"],
    question: "Which vehicles have not returned?",
    facts: ["MH12 GH 3456 (TRIP-0003) is overdue - expected return 2026-11-30 20:00.", "DL01 EF 9012 (TRIP-0002) is expected on 2026-12-03 08:00."],
    refs: [{ label: "Vehicle Return", to: "/transport/vehicle-return" }],
  },
  {
    keywords: ["overdue task", "tasks", "task"],
    question: "Which employees have overdue tasks?",
    facts: ["Amit Kumar: 2 overdue tasks (incl. TSK-0002 - Follow up delayed trip TRIP-0003, deadline 2026-12-01).", "Karan Mehta: 3 overdue tasks."],
    refs: [{ label: "Task Management", to: "/work/tasks" }, { label: "Performance Report", to: "/work/performance-report" }],
    note: "Performance assessment remains subject to human review.",
  },
  {
    keywords: ["licence", "license", "expire", "expiry"],
    question: "Which licences expire next month?",
    facts: ["Factory Licence (CDOC-0003) expires 2026-12-31 - renewal at Inspection stage.", "Vehicle Insurance UP16 AB 1234 (CDOC-0001) expires 2026-12-20.", "Already expired: PUC HR26 CD 5678 (expired 2026-11-28)."],
    refs: [{ label: "Compliance Documents", to: "/compliance/documents" }, { label: "Expiry Report", to: "/compliance/expiry-report" }],
  },
  {
    keywords: ["purchase", "approval"],
    question: "Which purchases await approval?",
    facts: ["PRQ-0002 - Printing ink Cyan 20 LTR: Stock checked, awaiting technical verification.", "PO-0002 (Om Spare Parts): Quotation received, purchase approval pending."],
    refs: [{ label: "Purchase Requests", to: "/purchase/requests" }, { label: "Purchase Orders", to: "/purchase/orders" }],
  },
  {
    keywords: ["maintenance", "unresolved"],
    question: "Which maintenance requests remain unresolved?",
    facts: ["PRQ-0003 - DG annual service (Emergency): PO-0003 overdue, technician not arrived.", "PRQ-0002 - Printing ink request still open."],
    refs: [{ label: "Purchase Requests", to: "/purchase/requests" }],
  },
  {
    keywords: ["repair", "outside", "material"],
    question: "What material is outside for repair?",
    facts: ["MO-0002 - Gear Box Assembly x2 at Sharma Machine Works (overdue, revised return 2026-12-04).", "MO-0003 - Motor 15 HP: 1 of 3 returned, 2 outstanding at Power Electricals."],
    refs: [{ label: "Outward Register", to: "/material-outward/register" }],
  },
  {
    keywords: ["critical", "alert", "open alert"],
    question: "Which critical alerts remain open?",
    facts: ["ALT-0003 (Critical) - PUC of HR26 CD 5678 expired, escalated to Directors.", "ALT-0004 (High) - Trip TRIP-0003 delayed > 24 hours, open."],
    refs: [{ label: "Alert Center", to: "/monitoring/alerts" }],
  },
  {
    keywords: ["summary", "daily", "today"],
    question: "Give me today's summary",
    facts: ["Vehicles: 1 in transit, 1 delayed, 1 overdue return.", "Dispatch: 1 pending, 1 released. POD: 1 pending, 1 awaiting verification.", "Compliance: 1 expired, 2 expiring within 30 days.", "Alerts: 1 critical escalated, 1 open, 2 in progress."],
    refs: [{ label: "Dashboard", to: "/dashboard" }],
  },
];

const SUGGESTED = KNOWLEDGE.map((k) => k.question);

const findAnswer = (text) => {
  const q = text.toLowerCase();
  return KNOWLEDGE.find((k) => k.keywords.some((w) => q.includes(w)));
};

const AIAssistant = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: "ai",
      facts: ["Hello! I can answer questions about vehicles, dispatch, tasks, compliance, purchases, material outward and alerts.", "I am read-only - I cannot approve, change, close or reassign anything."],
    },
  ]);
  const [input, setInput] = useState("");
  const [facility, setFacility] = useState("All Facilities");
  const [period, setPeriod] = useState("This Month");
  const [thinking, setThinking] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    // Scroll only the chat box (not the whole page)
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, thinking]);

  const ask = (text) => {
    const question = text.trim();
    if (!question) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setThinking(true);

    setTimeout(() => {
      const answer = findAnswer(question);
      setMessages((prev) => [
        ...prev,
        answer
          ? { role: "ai", ...answer, filters: `${facility} · ${period}` }
          : {
              role: "ai",
              facts: ["This information is not available in the current records. I will not guess an answer."],
              unavailable: true,
            },
      ]);
      setThinking(false);
    }, 600);
  };

  const handleClear = () => {
    setMessages((prev) => prev.slice(0, 1));
    message.success("Conversation cleared");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.05)]">
        {/* Header */}
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <RobotOutlined className="text-xl text-[#c89a3d]" />
            <span className="text-[17px] font-bold text-gray-900">
              Director AI Assistant
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              <LockOutlined /> Director only · Read-only
            </span>
          </div>
          <Button
            icon={<ClearOutlined />}
            onClick={handleClear}
            className="!rounded-md !font-semibold"
          >
            Clear Chat
          </Button>
        </div>

        <div className="p-4">
          {/* Filters */}
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-gray-200 bg-slate-50 p-3 sm:flex-row sm:flex-wrap sm:items-end">
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                FACILITY
              </span>
              <Select value={facility} onChange={setFacility} className="w-full sm:!w-[220px]">
                <Option value="All Facilities">All Facilities</Option>
                <Option value="Amber Packages - Unit 1">Amber Packages - Unit 1</Option>
                <Option value="Amber Packages - Warehouse">Amber Packages - Warehouse</Option>
              </Select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500 mx-1">
                PERIOD
              </span>
              <Select value={period} onChange={setPeriod} className="w-full sm:!w-[170px]">
                <Option value="Today">Today</Option>
                <Option value="This Week">This Week</Option>
                <Option value="This Month">This Month</Option>
              </Select>
            </label>
            <span className="text-xs text-slate-500 sm:ml-auto">
              <ClockCircleOutlined /> Data last updated: {LAST_UPDATED}
            </span>
          </div>

          {/* Suggested questions */}
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTED.map((q) => (
              <Tag
                key={q}
                onClick={() => ask(q)}
                className="!cursor-pointer !rounded-full !px-3 !py-1 hover:!border-[#c89a3d] hover:!text-[#c89a3d]"
              >
                {q}
              </Tag>
            ))}
          </div>

          {/* Chat */}
          <div
            ref={chatRef}
            className="h-[50vh] overflow-y-auto rounded-lg border border-gray-100 bg-white p-4"
          >
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="mb-3 flex justify-end gap-2">
                  <div className="max-w-[75%] rounded-xl bg-[#1677ff] px-4 py-2 text-sm text-white">
                    {m.text}
                  </div>
                  <UserOutlined className="mt-2 text-gray-400" />
                </div>
              ) : (
                <div key={i} className="mb-3 flex gap-2">
                  <RobotOutlined className="mt-2 text-[#c89a3d]" />
                  <div
                    className={`max-w-[80%] rounded-xl border px-4 py-3 text-sm ${
                      m.unavailable ? "border-red-100 bg-red-50" : "border-gray-200 bg-slate-50"
                    }`}
                  >
                    {m.filters && (
                      <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.04em] text-slate-500">
                        Facts · {m.filters}
                      </div>
                    )}
                    <ul className="m-0 list-disc pl-4 text-gray-800">
                      {m.facts.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                    {m.suggestion && (
                      <div className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-amber-800">
                        <b>Suggestion:</b> {m.suggestion}
                      </div>
                    )}
                    {m.note && <div className="mt-2 text-xs italic text-slate-500">{m.note}</div>}
                    {m.refs && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.refs.map((r) => (
                          <Tooltip key={r.label} title="Open record">
                            <Tag
                              color="blue"
                              icon={<LinkOutlined />}
                              className="!cursor-pointer !rounded-full"
                              onClick={() => navigate(r.to)}
                            >
                              {r.label}
                            </Tag>
                          </Tooltip>
                        ))}
                      </div>
                    )}
                    {m.filters && (
                      <div className="mt-2 text-[11px] text-slate-400">
                        Last updated: {LAST_UPDATED}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}
            {thinking && (
              <div className="mb-3 flex gap-2 text-sm text-slate-400">
                <RobotOutlined className="text-[#c89a3d]" /> Checking records...
              </div>
            )}
          </div>

          {/* Input */}
          <div className="mt-3 flex gap-2">
            <Input
              placeholder="Ask about vehicles, dispatch, tasks, compliance, purchases, alerts..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPressEnter={() => ask(input)}
              size="large"
              allowClear
            />
            <Button
              type="primary"
              size="large"
              icon={<SendOutlined />}
              onClick={() => ask(input)}
              loading={thinking}
              className="!rounded-md !font-semibold"
            >
              Ask
            </Button>
          </div>
          <div className="mt-2 text-xs text-slate-400">
            AI cannot approve expenses or purchases, change records, alter expiry dates, reassign
            employees or close tasks / renewals / alerts.
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
