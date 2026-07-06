import React, { useState } from "react";
import { BookOpen, Loader2, ChevronRight } from "lucide-react";
import { askClaude, parseJSON } from "../lib/claude.js";
import { C, MONO, btn, Chip, inputStyle, card } from "./ui.jsx";
import { msgFor } from "./MockMode.jsx";

export default function CoachMode() {
  const [topic, setTopic] = useState("");
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");

  const gen = async () => {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setCards([]);
    setError("");
    try {
      const raw = await askClaude(
        [
          {
            role: "user",
            content:
              `Generate interview prep for an AI/ML role based on this topic or job description:\n"${topic}"\n\n` +
              "Return ONLY a JSON array of 7 objects, no markdown. Each: " +
              '{"question": string, "answer": string (a strong 3-5 sentence model answer), "difficulty": "easy"|"medium"|"hard"}. ' +
              "Order easy to hard.",
          },
        ],
        "You are an expert AI/ML interview coach. Output valid JSON only.",
        1600
      );
      setCards(parseJSON(raw));
    } catch (e) {
      setError(msgFor(e));
    }
    setLoading(false);
  };

  const diffColor = (d) => (d === "hard" ? C.coral : d === "medium" ? C.amber : C.teal);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <Chip color={C.amber}>Prep Coach</Chip>
        <span style={{ color: C.dim, fontSize: 12 }}>Paste a topic or job description</span>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && gen()}
          placeholder="e.g. transformers & attention, or paste a JD…"
          style={inputStyle}
        />
        <button onClick={gen} disabled={loading} style={{ ...btn(C.amber, C.bg), flexShrink: 0 }}>
          {loading ? <Loader2 size={16} className="spin" /> : <BookOpen size={16} />}
          Generate
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", paddingRight: 4, minHeight: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {error && <div style={{ color: C.coral, fontSize: 13 }}>{error}</div>}
        {cards.length === 0 && !loading && !error && (
          <div style={{ textAlign: "center", padding: "56px 0", color: C.dim, fontSize: 14 }}>
            Your Q&amp;A set will appear here. Click a card to reveal the model answer.
          </div>
        )}
        {cards.map((c, i) => (
          <div key={i} style={card}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 12,
                textAlign: "left",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <span style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <span style={{ fontFamily: MONO, color: C.dim, fontSize: 13 }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ color: C.text, fontSize: 14.5, lineHeight: 1.45 }}>{c.question}</span>
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <Chip color={diffColor(c.difficulty)}>{c.difficulty}</Chip>
                <ChevronRight
                  size={16}
                  style={{
                    color: C.dim,
                    transform: open === i ? "rotate(90deg)" : "none",
                    transition: "transform .15s",
                  }}
                />
              </span>
            </button>
            {open === i && (
              <div style={{ color: C.dim, fontSize: 13.5, lineHeight: 1.55, marginTop: 10, paddingLeft: 28 }}>
                {c.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
