# 02 — Environment Precheck

Run before coding.

## Confirm versions

```powershell
node -v
npm -v
git --version
```

Expected known values from Daniel:

```text
node v24.11.1
npm 11.9.0
git version 2.54.0.windows.1
```

## Confirm repo

```powershell
git clone https://github.com/ItsReallyDanii/omi-windows-buddy.git
cd omi-windows-buddy
git status
```

If repo is already connected in the agent environment, inspect it first:

```powershell
pwd
dir
git remote -v
git status
```

## Windows ARM64 caution

Assume this may be Windows ARM64. Avoid packages that compile native modules unless there is no alternative.

Preferred:

- Electron built-ins.
- Node built-ins.
- pure JS packages.
- PowerShell shell-outs for Windows context.

Avoid unless explicitly justified:

- native Node addons.
- screenshot packages requiring native binaries.
- active-window packages that compile native code.
- advanced Windows toast packages requiring COM/native bindings.

## Required local files

Create these:

```text
.env.example
.gitignore
README.md
```

Never commit `.env`.

## Suggested `.env.example`

```env
APP_PORT=8787
OMI_APP_ID=
OMI_APP_SECRET=
OMI_DIRECT_NOTIFICATIONS_ENABLED=false
OMI_PROACTIVE_NOTIFICATIONS_ENABLED=true
LOCAL_NOTIFICATIONS_ENABLED=true
WINDOW_CONTEXT_ENABLED=true
MANUAL_CLIPBOARD_ENABLED=false
SCREENSHOT_ENABLED=false
```

## Cloudflare Quick Tunnel setup

Preferred tunnel for the demo:

```powershell
cloudflared tunnel --url http://localhost:8787
```

If `cloudflared` is missing, install it manually or via package manager, then rerun.

Use the generated `https://*.trycloudflare.com` URL as the Omi webhook base.

Webhook path:

```text
https://<generated>.trycloudflare.com/webhook/omi/realtime
```

## Optional raw payload inspection

Before wiring Omi directly to the app, use webhook.site once to inspect the real payload shape.

Do not block the build on this. The app must support mock payloads.
