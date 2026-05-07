# 10 — Build Plan

## Stage order

```text
0 -> 0.25 -> 1 -> 1.5 -> 2 -> 2.5 -> 3 -> 3.5 -> 4 -> optional 5
```

Stage 0.5 Omi/tunnel setup can happen in parallel with Stage 1.

## Implementation sequence

### Pass 1 — Scaffold

Create:

- `package.json`
- `src/main.js`
- `src/preload.js`
- `src/server.js`
- `src/state.js`
- `src/renderer/index.html`
- `src/renderer/renderer.js`
- `src/renderer/styles.css`
- `.env.example`
- `.gitignore`
- README stub

Scripts:

```json
{
  "start": "electron .",
  "dev": "electron .",
  "package": "electron-forge package",
  "make": "electron-forge make"
}
```

### Pass 2 — Server + UI

Implement:

- health endpoint
- mock transcript endpoint
- event history
- renderer state polling
- debug UI

### Pass 3 — Windows context

Implement `windowsContext.js`:

- PowerShell/Win32 foreground window capture
- manual context fallback
- safe errors

### Pass 4 — Trigger engine

Implement `triggerEngine.js`:

- phrase matching
- cooldown
- dedupe
- action card creation

### Pass 5 — Notifications

Implement `notifications.js`:

- local Electron Notification
- Omi direct notification adapter
- proactive notification response builder

### Pass 6 — README/demo

Create:

- quickstart
- Cloudflare tunnel command
- Omi webhook URL format
- mock payload command
- demo script
- limitations

## Coding style

- Keep functions small.
- Prefer readable code.
- Keep no-op behavior explicit.
- Treat missing Omi credentials as expected.
- Treat Windows context failure as non-fatal.
- Add comments only where behavior is security/privacy relevant.

## Do not pause for packaging

If Stage 3 works, immediately write README/demo before packaging.
