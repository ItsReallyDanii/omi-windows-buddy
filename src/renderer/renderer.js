'use strict';

// src/renderer/renderer.js — UI logic for Omi Windows Buddy debug panel.
// SECURITY: Uses only window.omiBuddy (preload bridge). No Node/IPC access.

const api = window.omiBuddy;

// ── Utilities ────────────────────────────────────────────────────────────────

function fmt(ts) {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleTimeString();
  } catch { return ts; }
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pill(text, cls) {
  return `<span class="status-pill ${cls}">${esc(text)}</span>`;
}

function chip(text, cls) {
  return `<span class="meta-chip ${cls}">${esc(text)}</span>`;
}

// ── Render: health / config ──────────────────────────────────────────────────

function renderHealth(health) {
  const badge = document.getElementById('health-badge');
  const cfgHealth = document.getElementById('cfg-health');
  const cfgAppId = document.getElementById('cfg-app-id');
  const cfgSecret = document.getElementById('cfg-secret');
  const cfgDirect = document.getElementById('cfg-direct');
  const cfgProactive = document.getElementById('cfg-proactive');
  const portEl = document.getElementById('header-port');

  if (!health) return;

  badge.textContent = health.status === 'ok' ? 'ONLINE' : 'ERROR';
  badge.className = `header-badge ${health.status === 'ok' ? 'badge-ok' : 'badge-err'}`;

  if (portEl) portEl.textContent = `:${health.port || 8787}`;

  cfgHealth.textContent = health.status === 'ok' ? 'ok' : 'error';
  cfgHealth.className = `status-pill ${health.status === 'ok' ? 'pill-green' : 'pill-red'}`;

  cfgAppId.textContent = health.omiAppIdConfigured ? 'set' : 'not set';
  cfgAppId.className = `status-pill ${health.omiAppIdConfigured ? 'pill-green' : 'pill-dim'}`;

  cfgSecret.textContent = health.omiSecretConfigured ? 'set' : 'not set';
  cfgSecret.className = `status-pill ${health.omiSecretConfigured ? 'pill-green' : 'pill-dim'}`;

  cfgDirect.textContent = health.omiDirectEnabled ? 'enabled' : 'disabled';
  cfgDirect.className = `status-pill ${health.omiDirectEnabled ? 'pill-green' : 'pill-dim'}`;

  cfgProactive.textContent = health.omiProactiveEnabled ? 'enabled' : 'disabled';
  cfgProactive.className = `status-pill ${health.omiProactiveEnabled ? 'pill-green' : 'pill-dim'}`;
}

// ── Render: Windows context ──────────────────────────────────────────────────

function renderContext(ctx) {
  document.getElementById('ctx-process').textContent = ctx?.processName || '—';
  document.getElementById('ctx-title').textContent = ctx?.activeWindowTitle || '—';
  document.getElementById('ctx-source').textContent = ctx?.source || '—';
  document.getElementById('ctx-captured').textContent = fmt(ctx?.capturedAt);
}

// ── Render: Latest transcript ────────────────────────────────────────────────

function renderTranscript(t) {
  const el = document.getElementById('transcript-container');
  if (!t) { el.innerHTML = `<div class="empty">No transcript received yet.</div>`; return; }

  el.innerHTML = `
    <div class="transcript-block">
      <div class="transcript-text">${esc(t.text || '(empty)')}</div>
      <div class="transcript-meta">
        <span>source: ${esc(t.source)}</span>
        <span>shape: ${esc(t.rawShape)}</span>
        ${t.uid ? `<span>uid: ${esc(t.uid)}</span>` : ''}
        ${t.sessionId ? `<span>session: ${esc(t.sessionId)}</span>` : ''}
        <span>${fmt(t.receivedAt)}</span>
      </div>
    </div>`;
}

// ── Render: Trigger decision ─────────────────────────────────────────────────

function renderTrigger(trig) {
  const el = document.getElementById('trigger-container');
  if (!trig) { el.innerHTML = `<div class="empty">No trigger evaluated yet.</div>`; return; }

  const indCls = trig.triggered ? 'ind-green' : 'ind-dim';
  const statusText = trig.triggered
    ? `<span class="trigger-intent">${esc(trig.intent)}</span>`
    : `<span style="color:var(--text-dim);font-size:12px;">No trigger</span>`;

  el.innerHTML = `
    <div class="trigger-block">
      <div class="trigger-indicator ${indCls}"></div>
      <div class="trigger-detail">
        ${statusText}
        <div class="trigger-reason">${esc(trig.reason || '')}</div>
        ${trig.triggered ? `<div class="trigger-reason" style="margin-top:4px;">confidence: ${trig.confidence ?? '—'}</div>` : ''}
      </div>
    </div>`;
}

// ── Render: Action history ───────────────────────────────────────────────────

function renderActions(actions) {
  const el = document.getElementById('action-container');
  const countEl = document.getElementById('action-count');

  if (!actions || actions.length === 0) {
    el.innerHTML = `<div class="empty">No actions yet. Send a mock transcript to test.</div>`;
    if (countEl) countEl.textContent = '0 actions';
    return;
  }

  if (countEl) countEl.textContent = `${actions.length} action${actions.length !== 1 ? 's' : ''}`;

  el.innerHTML = `<div class="action-list">` +
    actions.map(a => {
      const localChip = chipForStatus(a.localNotificationStatus, 'local: ');
      const omiChip = chipForStatus(a.omiDirectStatus, 'omi: ');
      const proactiveChip = chipForStatus(a.proactiveStatus, 'proactive: ');

      return `
        <div class="action-card">
          <div class="action-card-header">
            <span class="action-title">${esc(a.title)}</span>
            <span class="action-time">${fmt(a.createdAt)}</span>
          </div>
          <div class="action-summary">${esc(a.summary)}</div>
          <div style="font-size:11px; font-family:var(--mono); color:var(--text-dim); margin-bottom:7px;">"${esc((a.transcript || '').slice(0, 80))}"</div>
          <div class="action-meta-row">
            ${localChip}
            ${omiChip}
            ${proactiveChip}
            ${chip(a.intent, 'chip-omi')}
          </div>
        </div>`;
    }).join('') +
    `</div>`;
}

function chipForStatus(status, prefix) {
  if (!status || status === 'not_attempted') return chip(`${prefix}skipped`, 'chip-skip');
  if (status === 'shown' || status.startsWith('sent')) return chip(`${prefix}${status}`, 'chip-local');
  if (status.startsWith('skipped')) return chip(`${prefix}${status}`, 'chip-skip');
  if (status.startsWith('error') || status.startsWith('failed')) return chip(`${prefix}${status}`, 'chip-err');
  return chip(`${prefix}${status}`, 'chip-skip');
}

// ── Render: Errors ────────────────────────────────────────────────────────────

function renderErrors(errors) {
  const el = document.getElementById('error-container');
  if (!errors || errors.length === 0) {
    el.innerHTML = `<div class="empty">No errors.</div>`;
    return;
  }
  el.innerHTML = `<div class="error-list">` +
    errors.map(e => `<div class="error-row">${fmt(e.ts)} — ${esc(e.message)}</div>`).join('') +
    `</div>`;
}

// ── Render: webhook counter ──────────────────────────────────────────────────

function renderWebhookCount(count) {
  const el = document.getElementById('webhook-count');
  if (el) el.textContent = `webhooks: ${count || 0}`;
}

// ── Full state refresh ────────────────────────────────────────────────────────

function applyState(s) {
  if (!s) return;
  renderContext(s.latestContext);
  renderTranscript(s.latestTranscript);
  renderTrigger(s.latestTrigger);
  renderActions(s.actions);
  renderErrors(s.errors);
  renderWebhookCount(s.webhookCount);
}

// ── Event wiring ─────────────────────────────────────────────────────────────

document.getElementById('btn-send-mock').addEventListener('click', async () => {
  const text = document.getElementById('mock-text').value.trim() || 'Omi, capture this follow up.';
  const btn = document.getElementById('btn-send-mock');
  btn.disabled = true;
  btn.textContent = '…';
  try {
    await api.sendMockTranscript(text);
  } catch (err) {
    console.error('sendMockTranscript error:', err);
  }
  btn.disabled = false;
  btn.textContent = '▶ Send';
  const s = await api.getState();
  applyState(s);
});

document.getElementById('btn-refresh-ctx').addEventListener('click', async () => {
  const ctx = await api.refreshContext();
  renderContext(ctx);
});

document.getElementById('btn-set-manual').addEventListener('click', async () => {
  const note = document.getElementById('manual-ctx-input').value.trim();
  if (!note) return;
  const ctx = await api.setManualContext(note);
  renderContext(ctx);
});

document.getElementById('btn-clear').addEventListener('click', async () => {
  await api.clearHistory();
  const s = await api.getState();
  applyState(s);
});

// SECURITY: Clipboard is only captured when user explicitly clicks this button.
document.getElementById('btn-clipboard').addEventListener('click', async () => {
  const result = await api.captureClipboardOnce();
  const preview = document.getElementById('clipboard-preview');
  if (result.ok) {
    preview.style.display = 'block';
    preview.textContent = result.text || '(empty clipboard)';
  } else {
    preview.style.display = 'block';
    preview.textContent = `Error: ${result.error}`;
  }
});

// Push updates from main process
api.onStateUpdate((s) => {
  applyState(s);
});

// ── Initial load ─────────────────────────────────────────────────────────────

async function init() {
  try {
    const health = await api.getHealth();
    renderHealth(health);
  } catch (err) {
    console.error('getHealth error:', err);
  }

  try {
    const s = await api.getState();
    applyState(s);
  } catch (err) {
    console.error('getState error:', err);
  }
}

init();

// Periodic health refresh every 5 seconds
setInterval(async () => {
  try {
    const health = await api.getHealth();
    renderHealth(health);
  } catch { /* non-fatal */ }
}, 5000);
