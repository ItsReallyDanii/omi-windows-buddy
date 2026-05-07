'use strict';

// src/omi.js — Omi webhook payload normalizer and notification adapter.
// Handles both object-with-segments and array-of-segments payload shapes.
// Direct notification is skipped cleanly if credentials are missing.

const https = require('https');

/**
 * Normalize incoming Omi webhook payloads to a consistent internal event.
 * Supports shape A (object with segments) and shape B (array of segments).
 */
function normalizePayload(body, query = {}) {
  let segments = [];
  let sessionId = query.session_id || null;
  let uid = query.uid || null;
  let rawShape = 'unknown';

  if (Array.isArray(body)) {
    // Shape B — array of segments
    segments = body;
    rawShape = 'array_segments';
  } else if (body && typeof body === 'object') {
    // Shape A — object with segments
    segments = Array.isArray(body.segments) ? body.segments : [];
    sessionId = body.session_id || sessionId;
    rawShape = 'object_with_segments';
  }

  if (body && body.uid) uid = body.uid;

  // Concatenate all segment texts
  const text = segments
    .map(s => (s.text || '').trim())
    .filter(Boolean)
    .join(' ');

  return {
    source: 'omi_webhook',
    uid: uid || null,
    sessionId: sessionId || null,
    text,
    segments,
    receivedAt: new Date().toISOString(),
    rawShape,
  };
}

/**
 * Build the Omi proactive notification response body.
 * Returns appropriate JSON depending on whether a trigger fired.
 */
function buildProactiveResponse(sessionId, triggerResult, actionCard, windowsContext) {
  if (!triggerResult || !triggerResult.triggered) {
    return { session_id: sessionId || null };
  }

  const processName = windowsContext?.processName || 'unknown app';
  const windowTitle = windowsContext?.activeWindowTitle || 'unknown window';
  const transcript = actionCard?.transcript || '';

  return {
    session_id: sessionId || null,
    notification: {
      prompt: `The user is working in a Windows app. Current context: ${processName} — ${windowTitle}. They said: "${transcript}". Create a concise proactive reminder or action suggestion in under 50 words. Do not mention data not provided.`,
      params: ['user_name', 'user_context'],
    },
  };
}

/**
 * Send a direct notification to Omi API.
 * Skips cleanly if credentials or uid are missing.
 * Returns a status string for logging.
 */
async function sendDirectNotification(uid, message) {
  const appId = process.env.OMI_APP_ID || '';
  const secret = process.env.OMI_APP_SECRET || '';
  const enabled = (process.env.OMI_DIRECT_NOTIFICATIONS_ENABLED || 'false').toLowerCase() === 'true';

  if (!enabled) return 'skipped: OMI_DIRECT_NOTIFICATIONS_ENABLED=false';
  if (!uid) return 'skipped: missing uid';
  if (!appId) return 'skipped: missing OMI_APP_ID';
  if (!secret) return 'skipped: missing OMI_APP_SECRET';

  const encodedMsg = encodeURIComponent(message);
  const path = `/v2/integrations/${appId}/notification?uid=${uid}&message=${encodedMsg}`;

  return new Promise((resolve) => {
    const options = {
      hostname: 'api.omi.me',
      port: 443,
      path,
      method: 'POST',
      headers: {
        // Never log the secret value — only status/shape
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
        'Content-Length': 0,
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(`sent: HTTP ${res.statusCode}`);
        } else {
          // Log status code only — never expose response body that may echo secret
          resolve(`failed: HTTP ${res.statusCode}`);
        }
      });
    });

    req.on('error', (err) => {
      resolve(`failed: ${err.message}`);
    });

    req.setTimeout(8000, () => {
      req.destroy();
      resolve('failed: request timeout');
    });

    req.end();
  });
}

module.exports = { normalizePayload, buildProactiveResponse, sendDirectNotification };
