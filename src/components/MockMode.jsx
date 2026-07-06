import React, { useEffect, useRef, useState } from "react";
import { Target, Play, RotateCcw, Loader2 } from "lucide-react";
import { askClaude, parseJSON } from "../lib/claude.js";
import { useVoice } from "../hooks/useVoice.js";
import { C, MONO, btn, ghostBtn, Chip, ScoreDial, Bubble, Composer, card } from "./ui.jsx";

const SYS =
  "You are a senior AI/ML technical interviewer running a mock interview for an entry-level candidate. " +
  "Ask ONE focused question at a time (mix of ML fundamentals, deep learning, and practical/coding). " +
  "When given the candidate's answer, evaluate it. Always reply with ONLY a JSON object, no markdown, no prose outside JSON. " +
  'Schema: {"feedback": string (2-3 sentences, specific and constructive), "score": number 0-10, "nextQuestion": string}. ' +
  "For the first turn there is no answer to score, so set feedback to an empty string and score to null.";

export default function MockMode() {
  const [turns, setTurns] = useState([]);
  const [pending, setPending] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  const voice = useVoice((t) => setInput((p) => (p ? p + " " : "") + t));

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [turns, pending, loading]);

  const history = () => {
    const msgs = [];
    turns.forEach((t) => {
      msgs.push({ role: "assistant", content: JSON.stringify({ nextQuestion: t.q }) });
      msgs.push({ role: "user", content: t.a });
    });
    if (pending) msgs.push({ role: "assistant", content: JSON.stringify({ nextQuestion: pending }) });
    return msgs;
  };

  const begin = async () => {
    setLoading(true);
    setStarted(true);
    setError("");
    try {
      const raw = await askClaude(
        [{ role: "user", content: "Start the interview. Give me the first question." }],
        SYS
      );
      setPending(parseJSON(raw).nextQuestion);
    } catch (e) {
      setError(msgFor(e));
    }
    setLoading(false);
  };

  const submit = async () => {
    if (!input.trim() || !pending || loading) return;
    const answer = input.trim();
    const q = pending;
    setInput("");
    setPending(null);
    setLoading(true);
    setError("");
    try {
      const raw = await askClaude([...history(), { role: "user", content: answer }], SYS);
      const j = parseJSON(raw);
      setTurns((p) => [...p, { q, a: answer, score: j.score, feedback: j.feedback }]);
      setPending(j.nextQuestion);
    } catch (e) {
      setTurns((p) => [...p, { q, a: answer, score: null, feedback: "" }]);
      setPending(q);
      setError(msgFor(e));
    }
    setLoading(false);
  };

  const reset = () => {
    setTurns([]);
    setPending(null);
    setInput("");
    setStarted(false);
    setError("");
  };

  const scored = turns.filter((t) => typeof t.score === "number");
  const avg = scored.length
    ? (scored.reduce((s, t) => s + t.score, 0) / scored.length).toFixed(1)
    : "—";

  if (!started) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 16,
          height: "100%",
        }}
      >
        <Target size={40} style={{ color: C.teal }} />
        <div>
          <div style={{ color: C.text, fontSize: 20, fontWeight: 600 }}>Mock Interview</div>
          <div style={{ color: C.dim, fontSize: 14, maxWidth: 340, marginTop: 4 }}>
            Claude plays a senior AI/ML interviewer. One question at a time, scored against a rubric.
          </div>
        </div>
        <button onClick={begin} style={btn(C.teal, C.bg)}>
          <Play size={16} /> Start interview
        </button>
        {error && <ErrLine text={error} />}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Chip color={C.teal}>Mock · AI/ML</Chip>
          <span style={{ fontFamily: MONO, fontSize: 12, color: C.dim }}>
            Q{turns.length + (pending ? 1 : 0)} · avg <b style={{ color: C.amber }}>{avg}</b>/10
          </span>
        </div>
        <button onClick={reset} style={ghostBtn}>
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", paddingRight: 4, minHeight: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        {turns.map((t, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Bubble who="interviewer">{t.q}</Bubble>
            <Bubble who="you">{t.a}</Bubble>
            {typeof t.score === "number" && (
              <div style={{ ...card, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <ScoreDial score={t.score} />
                <div style={{ color: C.dim, fontSize: 13.5, lineHeight: 1.5 }}>{t.feedback}</div>
              </div>
            )}
          </div>
        ))}
        {pending && (
          <Bubble who="interviewer" highlight>
            {pending}
          </Bubble>
        )}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.dim, fontSize: 13 }}>
            <Loader2 size={15} className="spin" /> thinking…
          </div>
        )}
        {error && <ErrLine text={error} />}
      </div>

      <Composer
        input={input}
        setInput={setInput}
        onSend={submit}
        loading={loading}
        disabled={!pending}
        voice={voice}
        placeholder="Type or speak your answer…"
      />
    </div>
  );
}

function ErrLine({ text }) {
  return <div style={{ color: C.coral, fontSize: 13, marginTop: 4 }}>{text}</div>;
}

export function msgFor(e) {
  if (e.message === "NO_KEY") return "Add your Anthropic API key in Settings to begin.";
  if (e.message === "BAD_KEY") return "That API key was rejected — check it in Settings.";
  if (e.message === "RATE_LIMIT") return "Rate limited by Anthropic. Wait a moment and retry.";
  return e.message || "Something went wrong. Try again.";
}
