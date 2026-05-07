# 04 — Electron Architecture

## Design rule

Keep privileged code in the Electron main process. Keep renderer UI unprivileged.

## Recommended stack

- JavaScript, not TypeScript, for speed.
- Electron.
- Minimal CSS/HTML/renderer JS.
- Node built-in `http` or lightweight Express.
- `dotenv` for env.
- No framework unless already present.
- No native modules unless unavoidable.

## Proposed directory structure

```text
omi-windows-buddy/
  agent_control/
    ...
  src/
    main.js
    preload.js
    server.js
    state.js
    omi.js
    windowsContext.js
    triggerEngine.js
    notifications.js
    renderer/
      index.html
      renderer.js
      styles.css
  scripts/
    test-mock-webhook.ps1
  .env.example
  .gitignore
  package.json
  forge.config.js
  README.md
```

## Main process responsibilities

- Create BrowserWindow.
- Load renderer.
- Configure context isolation.
- Start local HTTP server.
- Register IPC handlers.
- Read environment config.
- Own Windows context capture.
- Own Omi notification adapter.
- Own local notification adapter.
- Own in-memory event/action store.

## Renderer responsibilities

- Show health.
- Show latest transcript event.
- Show latest Windows context.
- Show trigger decision.
- Show output history.
- Provide manual test buttons.
- Provide manual context input.
- Provide manual clipboard capture button if implemented.
- Never access Node APIs directly.

## Preload responsibilities

Expose narrowly-scoped APIs only:

```js
window.omiBuddy = {
  getHealth: () => ipcRenderer.invoke('app:getHealth'),
  getState: () => ipcRenderer.invoke('app:getState'),
  sendMockTranscript: (text) => ipcRenderer.invoke('debug:sendMockTranscript', text),
  refreshContext: () => ipcRenderer.invoke('context:refresh'),
  captureClipboardOnce: () => ipcRenderer.invoke('context:captureClipboardOnce'),
  clearHistory: () => ipcRenderer.invoke('debug:clearHistory')
}
```

Do **not** expose:

```js
ipcRenderer
require
process.env
fs
child_process
arbitrary shell execution
```

## Local server

Default port:

```text
8787
```

Routes:

```text
GET  /health
POST /webhook/omi/realtime
POST /debug/mock-transcript
GET  /debug/events
```

## State model

Keep in memory for MVP.

```js
{
  health: {},
  latestTranscript: {},
  latestContext: {},
  latestTrigger: {},
  actions: [],
  errors: []
}
```

Limit history:

```text
latest 100 events/actions/errors
```

## Electron security settings

Use:

```js
webPreferences: {
  preload: path.join(__dirname, 'preload.js'),
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true
}
```

If `sandbox: true` conflicts with preload implementation, document the reason before changing it.

## Notifications

Use Electron main process `Notification` first.

If Windows notifications do not display in dev mode, still record UI action history. Do not spend too much time on advanced COM/toast integration before the demo loop works.

## Packaging

Only after Stage 4:

```powershell
npm run package
npm run make
```

Do not block submission on signed installer.
