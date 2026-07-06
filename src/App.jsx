import React, { useState } from "react";
import { Target, BookOpen, Zap, Award, Settings, X, ExternalLink, Check } from "lucide-react";
import { C, MONO, btn, ghostBtn, inputStyle } from "./components/ui.jsx";
import { getKey, setKey, getModel, setModel, MODELS } from "./lib/claude.js";
import MockMode from "./components/MockMode.jsx";
import CoachMode from "./components/CoachMode.jsx";
import LiveMode from "./components/LiveMode.jsx";

const TABS = [
  { id: "mock", label: "Mock Interview", icon: Target, color: C.teal },
  { id: "coach", label: "Prep Coach", icon: BookOpen, color: C.amber },
  { id: "live", label: "Rehearsal", icon: Zap, color: C.coral },
];

export default function App() {
  const [mode, setMode] = useState("mock");
  const [showSettings, setShowSettings] = useState(!getKey());
  const [hasKey, setHasKey] = useState(!!getKey());

  return (
    <div style={{ minHeight: "100vh", color: C.text, padding: 24 }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        {/* header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 9,
                background: C.panelHi,
                border: `1px solid ${C.border}`,
                display: "grid",
                placeItems: "center",
              }}
            >
              <Award size={20} style={{ color: C.teal }} />
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: -0.2 }}>
                AI Interview Assistant
              </div>
              <div style={{ fontFamily: MONO, fontSize: 11, color: C.dim, letterSpacing: 0.5 }}>
                AI/ML TRACK · POWERED BY CLAUDE
              </div>
            </div>
          </div>
          <button onClick={() => setShowSettings(true)} style={ghostBtn} title="Settings">
            <Settings size={15} />
            {!hasKey && <span style={{ color: C.amber }}>Add key</span>}
          </button>
        </div>

        {/* tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {TABS.map((t) => {
            const active = mode === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setMode(t.id)}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  background: active ? C.panelHi : "transparent",
                  color: active ? t.color : C.dim,
                  border: `1px solid ${active ? t.color + "77" : C.border}`,
                  borderRadius: 9,
                  padding: "10px 8px",
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all .15s",
                }}
              >
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
        </div>

        {/* body */}
        <div
          style={{
            background: "#0E1117",
            border: `1px solid ${C.border}`,
            borderRadius: 14,
            padding: 16,
            height: 500,
          }}
        >
          {mode === "mock" && <MockMode />}
          {mode === "coach" && <CoachMode />}
          {mode === "live" && <LiveMode />}
        </div>

        <div style={{ textAlign: "center", marginTop: 12, fontFamily: MONO, fontSize: 10.5, color: C.dim }}>
          Your API key stays in your browser · voice uses your browser's speech engine
        </div>
      </div>

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onSaved={() => setHasKey(!!getKey())}
        />
      )}
    </div>
  );
}

function SettingsModal({ onClose, onSaved }) {
  const [key, setKeyLocal] = useState(getKey());
  const [model, setModelLocal] = useState(getModel());
  const [saved, setSaved] = useState(false);

  const save = () => {
    setKey(key.trim());
    setModel(model);
    onSaved();
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(6,8,12,0.72)",
        display: "grid",
        placeItems: "center",
        padding: 16,
        zIndex: 50,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 460,
          background: C.panel,
          border: `1px solid ${C.border}`,
          borderRadius: 14,
          padding: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>Settings</div>
          <button onClick={onClose} style={{ ...ghostBtn, padding: 6 }}>
            <X size={16} />
          </button>
        </div>

        <label style={{ fontSize: 13, color: C.dim, display: "block", marginBottom: 6 }}>
          Anthropic API key
        </label>
        <input
          type="password"
          value={key}
          onChange={(e) => setKeyLocal(e.target.value)}
          placeholder="sk-ant-…"
          style={{ ...inputStyle, marginBottom: 8, fontFamily: MONO }}
        />
        <div
          style={{
            fontSize: 12,
            color: C.dim,
            lineHeight: 1.5,
            marginBottom: 16,
            background: "#0E1117",
            border: `1px solid ${C.border}`,
            borderRadius: 8,
            padding: 10,
          }}
        >
          Your key is stored only in this browser and sent straight to Anthropic — never to any
          other server.{" "}
          <a
            href="https://console.anthropic.com/settings/keys"
            target="_blank"
            rel="noreferrer"
            style={{ color: C.teal, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 3 }}
          >
            Get a key <ExternalLink size={11} />
          </a>
        </div>

        <label style={{ fontSize: 13, color: C.dim, display: "block", marginBottom: 6 }}>
          Model
        </label>
        <select
          value={model}
          onChange={(e) => setModelLocal(e.target.value)}
          style={{ ...inputStyle, marginBottom: 18, cursor: "pointer" }}
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id} style={{ background: C.panel }}>
              {m.label}
            </option>
          ))}
        </select>

        <button onClick={save} style={{ ...btn(C.teal, C.bg), width: "100%", justifyContent: "center" }}>
          {saved ? (
            <>
              <Check size={16} /> Saved
            </>
          ) : (
            "Save"
          )}
        </button>
      </div>
    </div>
  );
}
