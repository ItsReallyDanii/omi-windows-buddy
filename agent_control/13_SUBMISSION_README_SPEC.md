# 13 — Submission README Spec

The repo README must be optimized for a reviewer skimming quickly.

## README outline

```markdown
# Omi Windows Buddy

One-line value proposition.

## Demo

Short GIF/video link or screenshot placeholders.

## What it does

- Receives Omi real-time transcript webhooks.
- Captures active Windows app/window context.
- Detects explicit capture/follow-up phrases.
- Creates local Windows notification/action cards.
- Can send Omi direct/proactive notifications when credentials are configured.

## Why it matters

Omi knows what you said. Windows Buddy adds what you were looking at.

## Quickstart

npm install
npm run dev
cloudflared tunnel --url http://localhost:8787

## Omi setup

Webhook URL:
https://<trycloudflare-url>/webhook/omi/realtime

## Mock test

PowerShell mock payload command.

## Privacy

- No silent screenshots.
- No silent clipboard capture.
- No external LLM calls by default.
- Secrets only in .env.

## Limitations

- Prototype, not signed production app.
- Omi notification path requires app credentials.
- Windows context uses shell/foreground-window best effort.
- Packaging/signing later.

## Roadmap

- signed installer
- setup wizard
- richer Omi auth flow
- optional screenshot with explicit consent
- stable hosted relay
```

## Tone

Direct. Technical. No hype.

## Required line

```text
Prototype status: submission-grade demo, not production-signed Windows release.
```
