import React, { useState } from "react";
import { Zap, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { askClaude, parseJSON } from "../lib/claude.js";
import { useVoice, speak } from "../hooks/useVoice.js";
import { C, MONO, btn, ghostBtn, Chip, inputStyle, card } from "./ui.jsx";
import { msgFor } from "./MockMode.jsx";

export default function LiveMode() {
  const [q, setQ] = useState("");
  const [ans, setAns] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const voice = useVoice((t) => setQ((p) => (p ? p + " " : "") + t));

  const help = async () => {
    if (!q.trim() || loading) return;
    setLoading(true);
    setAns(null);
    setError("");
    try {
      const raw = await askClaude(
        [
          {
            role: "user",
            content:
              `I'm rehearsing for an AI/ML interview and want to practice answering:\n"${q}"\n\n` +
              'Return ONLY JSON, no markdown: {"structure": [3-5 short bullet points to hit], ' +
              '"spoken": "a natural 4-6 sentence answer I could say out loud"}.',
          },
        ],
        "You are a sharp interview rehearsal coach for AI/ML candidates. Concise, correct, confident. JSON only.",
        900
      );
      setAns(parseJSON(raw));
    } catch (e) {
      setError(msgFor(e));
    }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <Chip color={C.coral}>Rehearsal</Chip>
        <span style={{ color: C.dim, fontSize: 12 }}>Feed it a question, practice the answer</span>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && help()}
          placeholder="What question do you want to practice?"
          style={inputStyle}
        />
        {voice.supported && (
          <button
            onClick={voice.listening ? voice.stop : voice.start}
            style={{ ...ghostBtn, padding: "8px 12px", flexShrink: 0 }}
          >
            {voice.listening ? <MicOff size={16} style={{ color: C.coral }} /> : <Mic size={16} />}
          </button>
        )}
        <button onClick={help} disabled={loading} style={{ ...btn(C.coral, "#fff"), flexShrink: 0 }}>
          {loading ? <Loader2 size={16} className="spin" /> : <Zap size={16} />}
          Draft
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", paddingRight: 4, minHeight: 0 }}>
        {error && <div style={{ color: C.coral, fontSize: 13 }}>{error}</div>}
        {!ans && !loading && !error && (
          <div style={{ textAlign: "center", padding: "56px 0", color: C.dim, fontSize: 14 }}>
            Rehearse out loud. It drafts the points to hit and a spoken version you can play back.
          </div>
        )}
        {ans && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={card}>
              <div style={{ fontFamily: MONO, fontSize: 11, color: C.teal, letterSpacing: 0.5, marginBottom: 8 }}>
                POINTS TO HIT
              </div>
              <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                {ans.structure.map((s, i) => (
                  <li key={i} style={{ display: "flex", gap: 8, color: C.text, fontSize: 14, lineHeight: 1.45 }}>
                    <span style={{ color: C.teal }}>▸</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            <div style={card}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontFamily: MONO, fontSize: 11, color: C.amber, letterSpacing: 0.5 }}>
                  SAY IT LIKE THIS
                </div>
                <button onClick={() => speak(ans.spoken)} style={ghostBtn}>
                  <Volume2 size={13} /> Play
                </button>
              </div>
              <div style={{ color: C.dim, fontSize: 14, lineHeight: 1.55 }}>{ans.spoken}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
