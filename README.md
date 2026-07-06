# AI Interview Assistant

A browser-based interview companion for **AI/ML roles**, powered by Claude. Run a scored mock interview, generate a tailored study set from any job description, or rehearse answers out loud — all in one app.

**Bring your own key.** There's no backend. Users supply their own Anthropic API key, which stays in their browser and is sent straight to Anthropic — so the app costs nothing to host and scales to anyone.

<!-- Replace with your deployed URL once live -->
🔗 **Live demo:** _add your GitHub Pages / Vercel link here_

<!-- A screenshot dramatically improves a portfolio repo. Run the app, grab a
     shot of the Mock Interview scoring a question, save it to docs/screenshot.png,
     and uncomment the line below. -->
<!-- ![AI Interview Assistant](docs/screenshot.png) -->

---

## What it does

The app has three modes, switchable from the top tabs:

| Mode | What it does |
|------|--------------|
| **Mock Interview** | Claude plays a senior AI/ML interviewer, asking one question at a time and scoring each answer 0–10 against a rubric with written feedback. A running average tracks your session. |
| **Prep Coach** | Paste a topic or a full job description and get 7 tailored Q&A cards, ordered easy → hard, each with a strong model answer. |
| **Rehearsal** | Feed it a question and get the key points to hit plus a natural spoken answer you can play back — practice out loud before the real thing. |

Every mode supports **voice**: speak your answers with the mic button, and have responses read back to you. Voice uses the browser's built-in Web Speech API, so there's nothing extra to install.

## How the bring-your-own-key model works

Most AI demos either hardcode the author's API key (which leaks money and secrets) or need a server to hide it. This app does neither:

- The user pastes their Anthropic key into Settings once.
- The key is stored in `localStorage` — **only** in that browser.
- Requests go directly from the browser to `api.anthropic.com` using Anthropic's `anthropic-dangerous-direct-browser-access` header.

The key never touches any server the author controls, because there is no server. That makes the app free to host, safe to open-source, and infinitely scalable — every user pays only for their own usage.

## Tech stack

- **React 18** + **Vite** — fast, static single-page app
- **lucide-react** — icons
- **Anthropic Messages API** — `claude-sonnet-5` (best) or `claude-haiku-4-5` (cheapest), switchable in Settings
- **Web Speech API** — speech-to-text and text-to-speech, no dependencies
- No backend, no database, no build secrets. Production bundle is ~53 KB gzipped.

## Run it locally

```bash
npm install
npm run dev
```

Open the printed localhost URL, click **Add key** in the top right, and paste an Anthropic API key from <https://console.anthropic.com/settings/keys>.

To produce a production build:

```bash
npm run build      # outputs to dist/
npm run preview    # serve the built app locally
```

## Deploy

Because it's a static site, it deploys anywhere. Three easy options:

**GitHub Pages (automated).** A workflow at `.github/workflows/deploy.yml` builds and publishes on every push to `main`. Just enable it once: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

**Vercel / Netlify.** Import the repo, framework preset **Vite**, build command `npm run build`, output directory `dist`.

**Hugging Face Spaces.** Create a Static Space and push this repo to it.

No environment variables or secrets are needed on any host — the key is supplied by each user at runtime.

## Roadmap

- Export a session transcript + scores as PDF
- Difficulty and subtopic selector for Mock mode
- Support for additional interview tracks (QA, backend, data)
- Per-answer breakdown across the rubric (correctness / depth / communication)

## License

MIT — see [LICENSE](LICENSE).
