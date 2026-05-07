# 09 — Checkpoints

## Stage 0 — Control docs

Proceed if:

- scope is Electron Windows prototype
- no Omi Desktop clone
- no Mac requirement
- no external LLM requirement

## Stage 0.25 — Environment preflight

Proceed if:

```powershell
node -v
npm -v
git --version
git status
```

all work.

## Stage 0.5 — Tunnel/Omi developer setup

Proceed if:

- a public HTTPS tunnel can point to local port `8787`
- webhook URL can be entered in Omi Developer settings/app config
- secrets remain outside repo

Fallback:

- use mock payload mode and webhook.site raw inspection

## Stage 1 — Electron scaffold

Proceed if:

```powershell
npm install
npm run dev
```

opens the app and:

```text
GET http://localhost:8787/health
```

returns OK.

## Stage 1.5 — Omi webhook handshake

Proceed if:

- mock payload reaches app
- payload appears in UI
- app responds quickly
- real Omi payload works if configured

Fallback:

- mock payload mode

## Stage 2 — Windows context bridge

Proceed if:

- app/process/window title updates when switching apps
- context appears in UI
- no silent clipboard/screenshot

Fallback:

- manual context field

## Stage 2.5 — Trigger engine

Proceed if:

- `Omi, capture this follow up` triggers action
- unrelated text does not trigger action
- dedupe/cooldown works

Fallback:

- restrict to explicit phrase `Omi, capture this`

## Stage 3 — Output loop

Proceed if:

- action card created
- local notification attempted
- Omi output attempted or skipped with clean reason
- proactive response JSON is valid when enabled

Fallback:

- local notification + UI history

## Stage 3.5 — Safety hardening

Proceed if:

- no secrets in git
- `.env` ignored
- renderer has no Node access
- no hidden capture
- errors are visible and non-fatal

## Stage 4 — Submission package

Proceed if:

- README explains project in under 30 seconds
- demo script exists
- repo is public
- limitations are clear
- no production overclaim

## Stage 5 — Optional packaging

Proceed only if Stage 4 is safe.

Skip if packaging consumes time.
