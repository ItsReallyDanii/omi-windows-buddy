# 12 — Demo Script

## Goal

60–90 second video showing the loop.

## Demo title

**Omi Windows Buddy — Windows context for Omi proactive agents**

## Script

### 0–10 sec — Setup

Show app open.

Say:

```text
This is Omi Windows Buddy, a Windows Electron companion that adds current desktop context to Omi's real-time transcript events.
```

Show UI:

- health OK
- local webhook URL
- context status ON
- clipboard/screenshot OFF

### 10–25 sec — Windows context

Switch between:

- GitHub repo
- VS Code
- browser tab

Click refresh context or let it update.

Say:

```text
The app sees the active Windows app and title, without screenshots or clipboard capture.
```

### 25–45 sec — Trigger

Use Omi real transcript if working. Otherwise use mock transcript button.

Transcript:

```text
Omi, capture this follow up.
```

Show:

- transcript received
- trigger = capture_followup
- active app/window attached

### 45–65 sec — Output

Show:

- local notification
- action card/history
- Omi notification/proactive response status if configured

Say:

```text
Now Omi's speech context is linked to what I was working on in Windows, creating a proactive action instead of just another transcript.
```

### 65–90 sec — Close

Show README or repo.

Say:

```text
This is prototype-scoped: Windows context bridge, Omi webhook integration, local notification, and Omi output path. Production later is signing, installer, updater, and richer permission controls.
```

## Submission blurb

```text
Built a Windows-side Omi companion prototype: real-time Omi transcript webhook -> active Windows app/window context -> deterministic trigger -> local Windows notification + Omi notification/proactive response path. No Mac required, no external LLM cost by default, no silent screenshot/clipboard capture. Repo: https://github.com/ItsReallyDanii/omi-windows-buddy
```

## Backup blurb if Omi output blocks

```text
Built the Windows context/proactivity layer for Omi: Electron app receives Omi-compatible transcript payloads, attaches active Windows app/window context, classifies capture/follow-up triggers, and produces local actions/notifications. Omi direct/proactive notification adapter is included behind .env config. Repo: https://github.com/ItsReallyDanii/omi-windows-buddy
```
