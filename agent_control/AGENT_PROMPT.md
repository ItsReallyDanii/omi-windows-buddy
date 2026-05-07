# Agent Prompt — Build Omi Windows Buddy

You are working in the connected repo:

```text
https://github.com/ItsReallyDanii/omi-windows-buddy
```

Read the entire `agent_control/` folder before editing.

## Mission

Build **Omi Windows Buddy**, a submission-grade Windows Electron prototype:

```text
Omi real-time transcript webhook
  -> Electron local server
  -> Windows active app/window context
  -> deterministic trigger engine
  -> local Windows notification + Omi notification/proactive response path
```

## Hard scope

Build the demo loop. Do not build a full Omi Desktop clone.

## Known environment

```text
Node v24.11.1
npm 11.9.0
git 2.54.0.windows.1
Target OS: Windows, assume Windows ARM64/Snapdragon X Elite until proven otherwise
```

## Required implementation

1. Create Electron app scaffold.
2. Add secure preload bridge.
3. Start local HTTP server on `APP_PORT` default `8787`.
4. Add routes:
   - `GET /health`
   - `POST /webhook/omi/realtime`
   - `POST /debug/mock-transcript`
   - `GET /debug/events`
5. Normalize Omi webhook payloads from object-with-segments or array-of-segments into an internal transcript event.
6. Capture Windows active process/window title using PowerShell/Win32 shell-out first; avoid native npm modules.
7. Add manual context fallback.
8. Implement trigger engine for:
   - `omi capture this`
   - `capture this`
   - `save this`
   - `follow up`
   - `remind me`
   - `make this a task`
   - `what was i doing`
9. Add cooldown/dedupe.
10. Create action cards/history.
11. Add local Windows notification with Electron `Notification`.
12. Add Omi direct notification adapter using:
   - `OMI_APP_ID`
   - `OMI_APP_SECRET`
   - `OMI_DIRECT_NOTIFICATIONS_ENABLED`
   - request: `POST https://api.omi.me/v2/integrations/{app_id}/notification?uid={uid}&message={message}`
13. Add Omi proactive notification response path when enabled.
14. Add debug UI showing:
   - health
   - config status
   - latest transcript
   - latest Windows context
   - trigger decision
   - action history
   - errors/skipped outputs
15. Add `.env.example`, `.gitignore`, README, and PowerShell mock test script.

## Security rules

- No silent screenshots.
- No silent clipboard capture.
- Clipboard manual only.
- Screenshot disabled/off by default.
- External LLM disabled/off by default.
- No `.env` committed.
- No secrets in renderer/UI/logs.
- No arbitrary IPC exposure.
- Use `contextIsolation: true`.
- Use `nodeIntegration: false`.
- Prefer `sandbox: true`; if changed, document why.

## Dependency rule

Because this may run on Windows ARM64:

- Avoid native dependencies.
- Prefer pure JS and PowerShell.
- Do not add screenshot/native active-window libraries before proving they install cleanly.
- If a dependency fails, remove it and use fallback.

## Validation commands

After implementation, run:

```powershell
npm install
npm run dev
```

In another PowerShell window:

```powershell
Invoke-RestMethod http://localhost:8787/health
```

Mock transcript:

```powershell
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:8787/debug/mock-transcript" `
  -ContentType "application/json" `
  -Body '{"text":"Omi, capture this follow up."}'
```

Expected:

- App opens.
- Health OK.
- Mock transcript appears in UI.
- Active Windows context appears or manual fallback is available.
- Trigger fires.
- Action card appears.
- Local notification is attempted.
- Omi notification is skipped cleanly unless configured.
- No secrets are committed.

## README requirements

README must include:

- value proposition
- quickstart
- mock test command
- Cloudflare tunnel command:
  `cloudflared tunnel --url http://localhost:8787`
- Omi webhook path:
  `/webhook/omi/realtime`
- privacy posture
- limitations
- production-later roadmap
- submission blurb

## Stop condition

When the end-to-end mock loop works, stop coding and report:

1. Files changed.
2. Commands run.
3. What passed.
4. What failed or was skipped.
5. Exact next manual validation step for Daniel.
6. Whether Stage 5 packaging should be attempted or skipped.

Do not start installer/signing unless explicitly instructed after the demo loop works.
