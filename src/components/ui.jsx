import React from "react";
import { Mic, MicOff, Send, Loader2 } from "lucide-react";

export const C = {
  bg: "#12151C",
  panel: "#1A1F2B",
  panelHi: "#222838",
  border: "#2C3444",
  text: "#E6E9F0",
  dim: "#8A93A6",
  teal: "#35E0C1",
  amber: "#F5B851",
  coral: "#FF6B6B",
};

export const MONO =
  "ui-monospace, 'JetBrains Mono', 'SF Mono', Menlo, monospace";

export const btn = (bg, fg) => ({
  background: bg,
  color: fg,
  border: "none",
  borderRadius: 8,
  padding: "9px 15px",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
});

export const ghostBtn = {
  background: "transparent",
  color: C.dim,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  padding: "8px 11px",
  fontSize: 12.5,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
};

export const inputStyle = {
  background: C.panel,
  color: C.text,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  padding: "10px 13px",
  fontSize: 14,
  outline: "none",
  width: "100%",
};

export const card = {
  background: C.panel,
  border: `1px solid ${C.border}`,
  borderRadius: 10,
  padding: 13,
};

export function Chip({ children, color = C.dim }) {
  return (
    <span
      style={{
        fontFamily: MONO,
        fontSize: 11,
        letterSpacing: 0.5,
        color,
        border: `1px solid ${color}55`,
        borderRadius: 4,
        padding: "2px 7px",
        textTransform: "uppercase",
      }}
    >
      {children}
    </span>
  );
}

export function ScoreDial({ score }) {
  const pct = Math.max(0, Math.min(10, score)) / 10;
  const col = score >= 7 ? C.teal : score >= 4 ? C.amber : C.coral;
  return (
    <div
      style={{
        width: 46,
        height: 46,
        borderRadius: "50%",
        background: `conic-gradient(${col} ${pct * 360}deg, ${C.border} 0deg)`,
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: "50%",
          background: C.panel,
          display: "grid",
          placeItems: "center",
          fontFamily: MONO,
          fontWeight: 700,
          color: col,
          fontSize: 14,
        }}
      >
        {score}
      </div>
    </div>
  );
}

export function Bubble({ who, children, highlight }) {
  const isYou = who === "you";
  return (
    <div style={{ display: "flex", justifyContent: isYou ? "flex-end" : "flex-start" }}>
      <div
        style={{
          maxWidth: "82%",
          background: isYou ? C.panelHi : highlight ? "#1E2A2A" : C.panel,
          border: `1px solid ${highlight ? C.teal + "66" : C.border}`,
          borderRadius: 10,
          padding: "10px 13px",
          color: C.text,
          fontSize: 14.5,
          lineHeight: 1.5,
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 10,
            letterSpacing: 0.5,
            marginBottom: 4,
            color: highlight ? C.teal : C.dim,
          }}
        >
          {isYou ? "YOU" : "INTERVIEWER"}
        </div>
        {children}
      </div>
    </div>
  );
}

// Text input + optional mic + send, used by chat-style modes.
export function Composer({ input, setInput, onSend, loading, disabled, voice, placeholder }) {
  return (
    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
      {voice.supported && (
        <button
          onClick={voice.listening ? voice.stop : voice.start}
          style={{ ...ghostBtn, padding: "8px 12px" }}
          title="Voice input"
        >
          {voice.listening ? (
            <MicOff size={16} style={{ color: C.coral }} />
          ) : (
            <Mic size={16} />
          )}
        </button>
      )}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSend()}
        placeholder={placeholder}
        disabled={disabled}
        style={{ ...inputStyle, opacity: disabled ? 0.5 : 1 }}
      />
      <button
        onClick={onSend}
        disabled={loading || disabled}
        style={{ ...btn(C.teal, C.bg), padding: "9px 16px", flexShrink: 0 }}
      >
        {loading ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
      </button>
    </div>
  );
}
