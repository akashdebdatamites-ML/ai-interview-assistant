// Bring-your-own-key Claude client.
//
// The user's API key lives only in their browser (localStorage) and is sent
// straight to Anthropic — it never touches any server we control. The
// "anthropic-dangerous-direct-browser-access" header opts into calling the
// API from the browser. This is acceptable here precisely because each user
// supplies their OWN key; never ship an app that hardcodes your key this way.

const ENDPOINT = "https://api.anthropic.com/v1/messages";
const KEY_STORAGE = "aiia_anthropic_key";
const MODEL_STORAGE = "aiia_model";

export const MODELS = [
  { id: "claude-sonnet-5", label: "Sonnet — best answers" },
  { id: "claude-haiku-4-5-20251001", label: "Haiku — cheapest & fastest" },
];

export function getKey() {
  try {
    return localStorage.getItem(KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

export function setKey(k) {
  try {
    k ? localStorage.setItem(KEY_STORAGE, k) : localStorage.removeItem(KEY_STORAGE);
  } catch {
    /* storage blocked */
  }
}

export function getModel() {
  try {
    return localStorage.getItem(MODEL_STORAGE) || MODELS[0].id;
  } catch {
    return MODELS[0].id;
  }
}

export function setModel(m) {
  try {
    localStorage.setItem(MODEL_STORAGE, m);
  } catch {
    /* ignore */
  }
}

export async function askClaude(messages, system, maxTokens = 1000) {
  const key = getKey();
  if (!key) throw new Error("NO_KEY");

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: getModel(),
      max_tokens: maxTokens,
      system,
      messages,
    }),
  });

  if (!res.ok) {
    let detail = "";
    try {
      const err = await res.json();
      detail = err?.error?.message || "";
    } catch {
      /* non-json error */
    }
    if (res.status === 401) throw new Error("BAD_KEY");
    if (res.status === 429) throw new Error("RATE_LIMIT");
    throw new Error(detail || `Request failed (${res.status})`);
  }

  const data = await res.json();
  return data.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");
}

export function parseJSON(txt) {
  const clean = txt.replace(/```json/gi, "").replace(/```/g, "").trim();
  return JSON.parse(clean);
}
