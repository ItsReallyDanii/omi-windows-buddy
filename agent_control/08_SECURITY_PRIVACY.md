# 08 — Security & Privacy

## Hard rules

- No silent screenshot capture.
- No silent clipboard capture.
- No background audio capture.
- No direct BLE/audio capture in MVP.
- No external LLM calls by default.
- No secrets in renderer.
- No secrets in logs.
- No `.env` in git.
- No arbitrary IPC exposure.
- No arbitrary shell execution from renderer.

## Electron security

Use:

```js
contextIsolation: true
nodeIntegration: false
sandbox: true
```

Expose only specific preload functions.

Bad:

```js
contextBridge.exposeInMainWorld('electron', { ipcRenderer })
```

Good:

```js
contextBridge.exposeInMainWorld('omiBuddy', {
  getState: () => ipcRenderer.invoke('app:getState')
})
```

## Environment variables

Required `.gitignore` entries:

```gitignore
.env
.env.*
!.env.example
node_modules/
out/
dist/
.DS_Store
electron-windows-sign.log
```

## Logs

Allowed:

- event IDs
- timestamps
- status codes
- truncated transcript/context for debug UI

Avoid:

- full raw transcript if user disables debug
- secrets
- authorization headers
- full clipboard content in console logs
- screenshots

## Privacy UI

Show visible toggles/status:

```text
Window context: ON
Clipboard auto-capture: OFF
Screenshot capture: OFF
External LLM: OFF
Omi direct notifications: configured / not configured
```

## Failure visibility

If an action fails, show:

```text
Omi direct notification skipped: missing OMI_APP_SECRET
```

Do not show the secret value.

## Public repo safety checklist

Before pushing:

```powershell
git status
git diff
git grep -n "OMI_APP_SECRET"
git grep -n "Bearer "
git grep -n ".env"
```

Confirm `.env` is ignored.

## Prototype disclaimer

README must include:

```text
This is a prototype/demo. It is not a production-signed Windows application. It does not capture screenshots or clipboard contents automatically.
```
