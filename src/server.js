'use strict';

// src/server.js — local HTTP server using Express.
// All webhook processing runs through here; state is shared with main process.

const express = require('express');
const { state, pushAction, pushError, getSnapshot } = require('./state');
const { normalizePayload, buildProactiveResponse, sendDirectNotification } = require('./omi');
const { captureWindowsContext } = require('./windowsContext');
const { evaluate, buildActionCard } = require('./triggerEngine');
const { showLocalNotification, buildNotificationBody } = require('./notifications');

let _win = null; // BrowserWindow ref for IPC-style push

function createServer(win) {
  _win = win;

  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // ── GET /health ──────────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      uptime: Math.floor(process.uptime()),
      port: process.env.APP_PORT || 8787,
      startedAt: state.startedAt,
      webhookCount: state.webhookCount,
      omiDirectEnabled: (process.env.OMI_DIRECT_NOTIFICATIONS_ENABLED || 'false').toLowerCase() === 'true',
      omiProactiveEnabled: (process.env.OMI_PROACTIVE_NOTIFICATIONS_ENABLED || 'true').toLowerCase() === 'true',
    });
  });

  // ── POST /webhook/omi/realtime ────────────────────────────────────────────────
  app.post('/webhook/omi/realtime', async (req, res) => {
    try {
      state.webhookCount++;
      const transcriptEvent = normalizePayload(req.body, req.query);
      await processTranscriptEvent(transcriptEvent, res);
    } catch (err) {
      pushError(`webhook error: ${err.message}`);
      res.status(500).json({ error: 'internal error' });
    }
  });

  // ── POST /debug/mock-transcript ───────────────────────────────────────────────
  app.post('/debug/mock-transcript', async (req, res) => {
    try {
      const text = req.body?.text || 'Omi, capture this follow up.';
      const transcriptEvent = {
        source: 'mock',
        uid: req.body?.uid || null,
        sessionId: req.body?.session_id || `mock-${Date.now()}`,
        text,
        segments: [{ text, speaker: 'SPEAKER_00', is_user: true }],
        receivedAt: new Date().toISOString(),
        rawShape: 'mock',
      };
      await processTranscriptEvent(transcriptEvent, res);
    } catch (err) {
      pushError(`mock error: ${err.message}`);
      res.status(500).json({ error: 'internal error' });
    }
  });

  // ── GET /debug/events ─────────────────────────────────────────────────────────
  app.get('/debug/events', (_req, res) => {
    res.json(getSnapshot());
  });

  return app;
}

// Core output loop — called for both real and mock transcript events.
async function processTranscriptEvent(transcriptEvent, res) {
  // 1. Store latest transcript
  state.latestTranscript = transcriptEvent;

  // 2. Capture Windows context
  const windowsContext = await captureWindowsContext();
  state.latestContext = windowsContext;

  // 3. Run trigger engine
  const triggerResult = evaluate({ ...transcriptEvent, windowsContext });
  state.latestTrigger = triggerResult;

  // 4. If no trigger → return no-op
  const proactiveEnabled = (process.env.OMI_PROACTIVE_NOTIFICATIONS_ENABLED || 'true').toLowerCase() === 'true';

  if (!triggerResult.triggered) {
    const response = buildProactiveResponse(transcriptEvent.sessionId, null, null, null);
    pushUIUpdate();
    return res.json(response);
  }

  // 5. Build action card
  const actionCard = buildActionCard(triggerResult, transcriptEvent, windowsContext);

  // 6. Local notification
  const notifTitle = actionCard.title;
  const notifBody = buildNotificationBody(actionCard);
  const localStatus = showLocalNotification(notifTitle, notifBody);
  actionCard.localNotificationStatus = localStatus;

  // 7. Omi direct notification (async, non-blocking for response)
  sendDirectNotification(transcriptEvent.uid, buildOmiMessage(actionCard))
    .then(status => {
      actionCard.omiDirectStatus = status;
      pushUIUpdate();
    })
    .catch(err => {
      actionCard.omiDirectStatus = `error: ${err.message}`;
    });

  // 8. Store action card
  pushAction(actionCard);

  // 9. Build proactive response
  const proactiveResponse = proactiveEnabled
    ? buildProactiveResponse(transcriptEvent.sessionId, triggerResult, actionCard, windowsContext)
    : { session_id: transcriptEvent.sessionId };

  actionCard.proactiveStatus = proactiveEnabled ? 'included_in_response' : 'disabled';

  // 10. Push UI update
  pushUIUpdate();

  return res.json(proactiveResponse);
}

function buildOmiMessage(actionCard) {
  const processName = actionCard?.context?.processName || 'unknown';
  const windowTitle = actionCard?.context?.activeWindowTitle || '';
  const truncTitle = windowTitle.length > 40 ? windowTitle.slice(0, 37) + '...' : windowTitle;
  const transcript = actionCard?.transcript || '';
  const truncTranscript = transcript.length > 80 ? transcript.slice(0, 77) + '...' : transcript;
  return `Captured follow-up from Windows context: ${processName} — ${truncTitle}. Transcript: "${truncTranscript}"`;
}

function pushUIUpdate() {
  try {
    if (_win && !_win.isDestroyed()) {
      _win.webContents.send('state-update', getSnapshot());
    }
  } catch (_) {
    // non-fatal
  }
}

module.exports = { createServer, pushUIUpdate };
