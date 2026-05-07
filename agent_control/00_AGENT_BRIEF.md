# 00 — Agent Brief

You are building **Omi Windows Buddy**, a Windows Electron prototype.

## Product sentence

Omi Windows Buddy connects Omi's live transcript stream with the user's current Windows desktop context so spoken phrases like “capture this” or “follow up on this” can produce useful local and Omi-side proactive actions.

## Non-negotiable target

Build a working **submission-grade prototype**, not a production app.

## Must build

1. Electron app shell.
2. Local webhook server.
3. Omi real-time transcript webhook receiver.
4. Mock transcript mode for testing without Omi.
5. Windows active app/window context capture.
6. Deterministic trigger engine.
7. Local Windows notification.
8. Omi direct notification/proactive notification adapter using `.env` credentials when available.
9. Debug UI showing health, latest context, latest transcript/event, trigger decisions, and output history.
10. README and demo instructions.

## Must not build

- Full Omi Desktop clone.
- Mac-specific code path.
- Direct BLE/audio streaming as the default path.
- Required external LLM call.
- Silent screenshot capture.
- Silent clipboard capture.
- Installer/signing before demo loop works.
- Heavy native Node dependencies unless unavoidable.

## Primary constraints

- Windows ARM64 may break native npm modules.
- Prefer pure JavaScript/Node, Electron built-ins, and PowerShell/Win32 shell fallbacks.
- Keep app secrets in `.env`.
- Keep renderer unprivileged.
- Use context isolation and preload APIs.
- Never expose arbitrary `ipcRenderer` to the renderer.

## Working port

Default local server port:

```text
8787
```

Default webhook route:

```text
POST /webhook/omi/realtime
```

Default health route:

```text
GET /health
```

## Winning demo

1. App is open on Windows.
2. User switches to GitHub/VS Code/browser.
3. Omi or mock payload sends transcript: “Omi, capture this follow up.”
4. App captures active app/window title.
5. App shows an action card:
   - transcript
   - app/window
   - timestamp
   - intent
6. Local Windows notification appears.
7. If Omi credentials exist, Omi notification/proactive response path fires too.
