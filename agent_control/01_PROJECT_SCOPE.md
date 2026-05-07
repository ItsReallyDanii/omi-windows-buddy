# 01 — Project Scope

## Project name

`omi-windows-buddy`

## Build target

A Windows Electron companion app for Omi.

## Core value

Omi already knows what the user said. Windows Buddy adds **what the user was looking at / working on**.

## MVP scope

The MVP is complete when this loop works:

```text
live/mock Omi transcript -> Windows active context -> trigger decision -> local + Omi output
```

## Required MVP features

### Electron shell

- Main process.
- Renderer UI.
- Preload bridge.
- Local HTTP server.
- Config panel.
- Debug event viewer.

### Omi integration

- Accept Omi real-time transcript webhook payloads.
- Accept `uid` and `session_id` from query/body.
- Support mock payload mode.
- Return quickly.
- Return proactive notification payload when trigger fires, if configured.
- Direct notification adapter via Omi API when `.env` credentials exist.

### Windows context

Capture:

- active process/app name if available
- active window title
- timestamp
- manual context note
- manual clipboard capture only if user clicks a button

Do **not** capture screenshots by default.

### Trigger engine

Detect explicit phrases:

- `omi capture this`
- `capture this`
- `save this`
- `follow up`
- `remind me`
- `make this a task`
- `what was i doing`

### Output

- local Windows notification
- UI action card/history
- Omi direct notification when credentials are configured
- Omi proactive notification response when webhook mode supports it

## Out of scope for this sprint

- Production code signing.
- Production installer trust.
- Auto-update.
- User accounts.
- OAuth.
- Marketplace submission polish beyond README/demo.
- Direct BLE/audio from DevKit2.
- Cloud hosting.
- Cross-device sync.
- Screenshot OCR or vision model.
- Long-term storage/database.

## Production-later scope

Only after demo submission:

- signed installer
- updater
- hosted relay server
- auth/setup flow
- persistent storage
- production telemetry controls
- better setup wizard
- optional screen/screenshot feature with explicit opt-in
