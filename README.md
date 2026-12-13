# BriefReady

Paste a vague client request. Get a structured project brief: what is **confirmed** (with the exact quote),
what is **unclear**, what is **missing**, a deliverables checklist, and prioritised questions to send back.
The brief streams in section by section, is fully editable, exports to Markdown and PDF, and is saved to a local history.

- **Live app:** https://breif-ready.vercel.app/
- **Repo:** https://github.com/ClarityForge-BreifReady/BreifReady
- **No login, no demo account.** The app is open. Use the "Try a sample" buttons on the first screen as test data.

> The backend runs on a free hosting tier that sleeps when idle. The first request after idle time can take
> 30-60 seconds. The app shows a notice while it wakes up.

## Features
**These Three are major upgrades we promised**
- **Streaming output (SSE).** Sections appear as the model writes them; stop at any time.
- **Export.** Markdown (.md) download and PDF (via the browser print dialog, using a dedicated print stylesheet).
- **History.** The last 10 briefs are saved in your browser (localStorage). Reopen, edit, delete, clear.

**Our other Features**
- **Confirmed / Unclear / Missing labels** with the quoted source phrase. Each quote is checked against your
  original text and shown as "verified" or "not found in request".
- **Editable everything.** Edit any item, tick checklist items. Edits survive tab switches and go into exports.
- **Questions for the client.** Priority-ordered, one click to copy, or copy as a ready-to-send email.
- Vague-term detection, clarity score, risk meter, draft autosave, keyboard support (Ctrl/Cmd+Enter submits).
- **Rich analysis.** Per-requirement detail and "Done when", possible readings for unclear wording, options to
  offer for missing decisions, a coverage grid across 8 brief areas, and highlighted quotes in the original request.
- **Client answers.** Record the client's replies under each question. They appear in exports and history.
- **Detailed / Compact** view, quote-verification count, project-type chip.
- **Animated guide (Brie)** and illustrations, all optional and reduced-motion aware.
- **Refresh-safe.** The brief on screen (with your edits, ticks, client answers, tab and view mode) survives a page refresh in the same tab.
  Refreshing during generation cannot resume the stream; your text is kept and a notice explains.
- **Opening animation.** A short, skippable intro (click, any key or Skip). Plays once per tab session.
  `?intro=off` in the URL skips it. `FEATURES.intro` in `client/src/config/features.js` removes it.

### Feature flags
`client/src/config/features.js` switches the visual extras (mascot, floating props, scan illustration,
confetti, product info section) on or off. The core app does not depend on them.

### Known limitations (add)
- Richer analysis produces more text, so generation takes longer than a minimal brief. Sections stream in as they finish.
- The free AI tier has rate limits; under heavy use you may see a "busy, try again" message.
- A new browser tab starts fresh (the live-session snapshot is per tab). Use History to reopen earlier briefs.
- A generation in progress cannot be resumed after a refresh.
- No login or demo account exists, so the "Try a sample" buttons on the first screen are the demo data.

## Architecture
```
React (Vite)  --POST /api/analyse/stream-->  Express proxy  --stream-->  Groq (openai/gpt-oss-120b)
     ^                                             |
     |<----- SSE events: status, section, done ----+   (fallback: POST /api/analyse -> single JSON)
localStorage: history + (sessionStorage) draft
```
The server never stores requests. It sanitises input, calls Groq, incrementally extracts each completed JSON
section, normalises it, and verifies quotes.

## Run locally
Requirements: Node 18+ and a free Groq API key (https://console.groq.com).

```bash
git clone https://github.com/ClarityForge-BreifReady/BreifReady.git
cd BreifReady

# 1. Server
cd server
cp .env.example .env        # then put your GROQ_API_KEY in .env
npm install
npm run dev                 # http://localhost:5000

# 2. Client (new terminal)
cd client
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm install
npm run dev                 # http://localhost:5173
```

### Environment variables
| File | Variable | Required | Meaning |
|---|---|---|---|
| server/.env | `GROQ_API_KEY` | yes | Groq API key |
| server/.env | `CLIENT_URL` | in production | Frontend origin, no trailing slash. Comma-separate several |
| server/.env | `PORT` | no | Default 5000 |
| server/.env | `GROQ_MODEL` | no | Default `openai/gpt-oss-120b` |
| server/.env | `GROQ_REASONING_EFFORT` | no | `low` (default), `medium`, `high`, or `off` |
| server/.env | `RATE_LIMIT_MAX` | no | Requests per 15 min per IP (default 60) |
| client/.env | `VITE_API_URL` | yes | Backend URL, no trailing slash |

### Tests and build
```bash
cd server && npm test       # section-stream parser, normaliser, sanitiser
cd client && npm test       # markdown export
cd client && npm run build
```

## API
| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Liveness + whether AI is configured |
| POST | `/api/analyse/stream` | Body `{ "request": "..." }`. Server-Sent Events: `status`, `section {key,value}`, `done {brief,missing}`, `error {message}` |
| POST | `/api/analyse` | Same body. Returns `{ success, data, originalRequest }` (fallback path) |

Limits: 10-5000 characters, at least 3 words, 60 requests / 15 min / IP.

## Deployment
- **Server (Render):** root `server`, build `npm install`, start `npm start`, env `GROQ_API_KEY`, `CLIENT_URL`.
- **Client (Vercel):** root `client`, env `VITE_API_URL` = the Render URL. Redeploy after changing it (Vite inlines env at build time).

## Privacy
Your text is sent to Groq to generate the brief and is not stored by BriefReady's server or logged.
History and the draft stay in your browser only. Use the History panel to delete them.

## Known limitations
- Free-tier cold start (30-60 s on the first request after idle).
- AI output can be wrong. The quote-verification badge helps but does not replace reading the brief.
- English works best; other languages are attempted but untested.
- The PDF export uses the browser print dialog (choose "Save as PDF").
- History is per browser/device; clearing browser data removes it.

## Roadmap
1. Shareable read-only brief links (needs a small database).
2. Re-analyse with the client's answers and diff the two versions.
3. Brief templates (website, app, branding) tuned prompts.
4. One-click export to Notion / Google Docs / Jira.
5. Team workspaces with comments.
6. Multilingual UI and per-language prompts.