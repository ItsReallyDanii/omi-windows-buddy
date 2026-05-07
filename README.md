# Omi Windows Buddy

**Windows Electron companion for Omi — links live transcripts to active Windows context.**

> Prototype status: submission-grade demo, not production-signed Windows release.

---

## What it does

- Receives **Omi real-time transcript webhooks** on a local HTTP server.
- Captures **active Windows app/window title** via PowerShell + Win32 (no screenshots, no clipboard auto-capture).
- Detects explicit **capture/follow-up phrases** with a deterministic trigger engine (no LLM cost).
- Creates **local Windows notifications** and **action cards** in the debug UI.
- Can send **Omi direct notifications** and **proactive notification responses** when credentials are configured via `.env`.

## Why it matters

Omi knows what you said. **Windows Buddy adds what you were looking at.**

When you say *"capture this follow up"* while reviewing a GitHub PR, the action card includes both the transcript and the window context — giving Omi's proactive path real desktop grounding.

---

## Quickstart

```powershell
# 1. Clone
git clone https://github.com/ItsReallyDanii/omi-windows-buddy.git
cd omi-windows-buddy

# 2. Install
npm install

# 3. Configure (optional — for Omi notification path)
copy .env.example .env
# Edit .env with your OMI_APP_ID and OMI_APP_SECRET if you have them

# 4. Run
npm run dev
```

App window opens. Server starts on `http://localhost:8787`.

---

## Mock test (no Omi required)

**Option A — PowerShell script:**

```powershell
.\scripts\test-mock-webhook.ps1
```

**Option B — single command:**

```powershell
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:8787/debug/mock-transcript" `
  -ContentType "application/json" `
  -Body '{"text":"Omi, capture this follow up."}'
```

**Option C — health check:**

```powershell
Invoke-RestMethod http://localhost:8787/health
```

---

## Connect to Omi (real device)

### 1. Expose local server with Cloudflare Tunnel

```powershell
cloudflared tunnel --url http://localhost:8787
```

Note the `https://<random>.trycloudflare.com` URL.

### 2. Configure Omi Integration App

In [Omi Developer Settings](https://omi.me/apps/developer):

- **Webhook URL:** `https://<your-cloudflare-url>/webhook/omi/realtime`
- **Events:** Real-time transcript

### 3. Speak to Omi

Say: *"Omi, capture this follow up."*

The app receives the webhook, attaches Windows context, fires a local notification, and optionally sends an Omi direct/proactive notification.

---

## Supported trigger phrases

| Intent | Phrases |
|---|---|
| `capture_context` | "capture this", "save this", "remember this" |
| `capture_followup` | "follow up", "remind me to follow up" |
| `create_task` | "make this a task", "create a task", "add to my to-do" |
| `recall_context` | "what was I doing", "where was I" |

---

## Environment variables

Copy `.env.example` → `.env` and fill in your values:

```env
APP_PORT=8787
OMI_APP_ID=                          # Your Omi integration app ID
OMI_APP_SECRET=                      # Your Omi integration app secret
OMI_DIRECT_NOTIFICATIONS_ENABLED=false
OMI_PROACTIVE_NOTIFICATIONS_ENABLED=true
TRIGGER_COOLDOWN_SECONDS=30
```

**Never commit `.env` to git.** It is already in `.gitignore`.

---

## API routes

| Method | Route | Description |
|---|---|---|
| `GET` | `/health` | Server health + config status |
| `POST` | `/webhook/omi/realtime` | Real Omi transcript webhook |
| `POST` | `/debug/mock-transcript` | Mock transcript for local testing |
| `GET` | `/debug/events` | In-memory state snapshot |

---

## Privacy posture

- **No silent screenshot capture.**
- **No silent clipboard capture.** Clipboard is manual-only (button click).
- **No background audio capture.**
- **No external LLM calls by default.**
- **No secrets in renderer or logs.** Credentials stay in `.env`.
- Window context (active app/window title) is captured via Win32 shell-out.

---

## Limitations

- **Prototype, not signed.** Windows may show an unsigned app warning.
- **Omi notification path** requires `OMI_APP_ID` + `OMI_APP_SECRET` in `.env`.
- **Windows context** uses PowerShell foreground-window best effort — may show "unavailable" briefly.
- **Cooldown:** same phrase is de-duped for 30 seconds to prevent notification spam.
- **ARM64:** tested on Snapdragon X Elite / Windows ARM64 target — avoids all native npm modules.
- **No persistent storage** — action history is in-memory; resets on app restart.

---

## Roadmap (production-later)

- Signed Windows installer (NSIS/MSIX)
- Auto-updater
- Omi OAuth setup wizard
- Optional screenshot capture with explicit user consent
- Persistent local action storage
- Hosted relay server for shared installs

---

## Submission blurb

> Built a Windows-side Omi companion prototype: real-time Omi transcript webhook → active Windows app/window context → deterministic trigger → local Windows notification + Omi notification/proactive response path. No Mac required, no external LLM cost by default, no silent screenshot/clipboard capture.
> Repo: https://github.com/ItsReallyDanii/omi-windows-buddy

---

## Tech stack

- **Electron** (main + renderer, context isolation, sandbox)
- **Express** (local HTTP server)
- **PowerShell + Win32 user32.dll** (Windows context, no native Node modules)
- **Node.js built-in https** (Omi API calls)
- **dotenv** (secrets)
- Pure JavaScript, no TypeScript, no native addons.
