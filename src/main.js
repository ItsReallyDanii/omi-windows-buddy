'use strict';

// src/main.js — Electron main process.
// Owns: BrowserWindow, IPC handlers, HTTP server lifecycle, Windows context.
// Renderer is fully unprivileged (contextIsolation: true, nodeIntegration: false, sandbox: true).

require('dotenv').config();

const { app, BrowserWindow, ipcMain, clipboard, Notification } = require('electron');
const path = require('path');
const { createServer } = require('./server');
const { state, pushError, clearHistory, getSnapshot } = require('./state');
const { captureWindowsContext } = require('./windowsContext');

const PORT = parseInt(process.env.APP_PORT || '8787', 10);

let mainWindow = null;
let httpServer = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 820,
    title: 'Omi Windows Buddy',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Start HTTP server after window is ready
  const expressApp = createServer(mainWindow);
  httpServer = expressApp.listen(PORT, '127.0.0.1', () => {
    console.log(`[omi-buddy] HTTP server listening on http://127.0.0.1:${PORT}`);
  });

  httpServer.on('error', (err) => {
    pushError(`HTTP server error: ${err.message}`);
    console.error('[omi-buddy] HTTP server error:', err.message);
  });

  // Seed initial context
  captureWindowsContext().then(ctx => {
    state.latestContext = ctx;
  }).catch(() => {});
}

// ── IPC Handlers ──────────────────────────────────────────────────────────────

ipcMain.handle('app:getHealth', () => ({
  status: 'ok',
  uptime: Math.floor(process.uptime()),
  port: PORT,
  startedAt: state.startedAt,
  webhookCount: state.webhookCount,
  omiDirectEnabled: (process.env.OMI_DIRECT_NOTIFICATIONS_ENABLED || 'false').toLowerCase() === 'true',
  omiProactiveEnabled: (process.env.OMI_PROACTIVE_NOTIFICATIONS_ENABLED || 'true').toLowerCase() === 'true',
  omiAppIdConfigured: Boolean(process.env.OMI_APP_ID),
  omiSecretConfigured: Boolean(process.env.OMI_APP_SECRET),
}));

ipcMain.handle('app:getState', () => getSnapshot());

ipcMain.handle('debug:sendMockTranscript', async (_event, text) => {
  // Directly invoke the server-side mock endpoint logic
  const { normalizePayload, buildProactiveResponse, sendDirectNotification } = require('./omi');
  const { evaluate, buildActionCard } = require('./triggerEngine');
  const { showLocalNotification, buildNotificationBody } = require('./notifications');

  const transcriptEvent = {
    source: 'mock_ipc',
    uid: null,
    sessionId: `mock-ipc-${Date.now()}`,
    text: text || 'Omi, capture this follow up.',
    segments: [{ text, speaker: 'SPEAKER_00', is_user: true }],
    receivedAt: new Date().toISOString(),
    rawShape: 'mock',
  };

  state.latestTranscript = transcriptEvent;

  const windowsContext = await captureWindowsContext();
  state.latestContext = windowsContext;

  const triggerResult = evaluate({ ...transcriptEvent, windowsContext });
  state.latestTrigger = triggerResult;

  if (triggerResult.triggered) {
    const actionCard = buildActionCard(triggerResult, transcriptEvent, windowsContext);
    const localStatus = showLocalNotification(actionCard.title, buildNotificationBody(actionCard));
    actionCard.localNotificationStatus = localStatus;

    // Omi direct (non-blocking)
    sendDirectNotification(null, `Mock: ${actionCard.summary}`)
      .then(s => { actionCard.omiDirectStatus = s; })
      .catch(() => {});

    actionCard.proactiveStatus = 'ipc_mode_n/a';

    const { pushAction } = require('./state');
    pushAction(actionCard);
  }

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('state-update', getSnapshot());
  }

  return { ok: true, triggered: triggerResult.triggered, intent: triggerResult.intent };
});

ipcMain.handle('context:refresh', async () => {
  const ctx = await captureWindowsContext();
  state.latestContext = ctx;
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('state-update', getSnapshot());
  }
  return ctx;
});

ipcMain.handle('context:setManual', (_event, note) => {
  state.latestContext = {
    platform: 'win32',
    capturedAt: new Date().toISOString(),
    activeWindowTitle: note || 'manual entry',
    processName: 'manual',
    source: 'fallback_manual',
  };
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('state-update', getSnapshot());
  }
  return state.latestContext;
});

// SECURITY: Clipboard is only captured when the user explicitly invokes this handler.
// No automatic clipboard polling or auto-capture on transcript.
ipcMain.handle('context:captureClipboardOnce', () => {
  try {
    const text = clipboard.readText().slice(0, 1000);
    return { ok: true, text, capturedAt: new Date().toISOString() };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('debug:clearHistory', () => {
  clearHistory();
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('state-update', getSnapshot());
  }
  return { ok: true };
});

// ── App lifecycle ─────────────────────────────────────────────────────────────

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (httpServer) httpServer.close();
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
