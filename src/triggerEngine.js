'use strict';

// src/triggerEngine.js — deterministic phrase-match trigger engine.
// No external LLM required. Returns trigger decision + action card.

const { state } = require('./state');

const INTENTS = [
  {
    intent: 'capture_context',
    patterns: [
      /\bomi[,\s]+capture this\b/i,
      /\bcapture this\b/i,
      /\bsave this\b/i,
      /\bsave what i.?m doing\b/i,
      /\bremember this\b/i,
    ],
  },
  {
    intent: 'capture_followup',
    patterns: [
      /\bfollow[- ]?up\b/i,
      /\bneed to follow up\b/i,
      /\bremind me to follow up\b/i,
    ],
  },
  {
    intent: 'create_task',
    patterns: [
      /\bmake this a task\b/i,
      /\bcreate a task\b/i,
      /\bturn this into a task\b/i,
      /\badd this to my to[- ]?do\b/i,
    ],
  },
  {
    intent: 'recall_context',
    patterns: [
      /\bwhat was i doing\b/i,
      /\bwhat am i doing\b/i,
      /\bwhere was i\b/i,
      /\bwhat was i looking at\b/i,
    ],
  },
];

// Cooldown map: cooldownKey -> last triggered timestamp (ms)
const cooldownMap = new Map();

function getCooldownSeconds() {
  const val = parseInt(process.env.TRIGGER_COOLDOWN_SECONDS || '30', 10);
  return isNaN(val) ? 30 : val;
}

function buildCooldownKey(uid, sessionId, intent) {
  return `${uid || 'anon'}:${sessionId || 'nosession'}:${intent}`;
}

function isOnCooldown(key) {
  const last = cooldownMap.get(key);
  if (!last) return false;
  const elapsed = (Date.now() - last) / 1000;
  return elapsed < getCooldownSeconds();
}

function setcooldown(key) {
  cooldownMap.set(key, Date.now());
}

// Also dedupe by normalized text within cooldown window
const textDedupeMap = new Map();

function isTextDedupe(text) {
  const normalized = text.trim().toLowerCase();
  const last = textDedupeMap.get(normalized);
  if (!last) return false;
  const elapsed = (Date.now() - last) / 1000;
  return elapsed < getCooldownSeconds();
}

function setTextDedupe(text) {
  textDedupeMap.set(text.trim().toLowerCase(), Date.now());
}

function evaluate(transcriptEvent) {
  const { text = '', uid, sessionId } = transcriptEvent;

  // Suppression: empty or too short
  if (!text || text.trim().length < 5) {
    return { triggered: false, reason: 'text too short or empty' };
  }

  // Suppression: text deduplication
  if (isTextDedupe(text)) {
    return { triggered: false, reason: 'duplicate text within cooldown window' };
  }

  // Match intents
  for (const { intent, patterns } of INTENTS) {
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        const cooldownKey = buildCooldownKey(uid, sessionId, intent);

        if (isOnCooldown(cooldownKey)) {
          return {
            triggered: false,
            reason: `cooldown active for ${cooldownKey}`,
            intent,
          };
        }

        // Record cooldown + dedupe
        setcooldown(cooldownKey);
        setTextDedupe(text);

        return {
          triggered: true,
          intent,
          confidence: 0.9,
          reason: `matched pattern: ${pattern.source}`,
          cooldownKey,
          matchedText: text,
        };
      }
    }
  }

  return { triggered: false, reason: 'no phrase match' };
}

function buildActionCard(triggerResult, transcriptEvent, windowsContext) {
  const { intent, matchedText } = triggerResult;
  const { uid, sessionId } = transcriptEvent;
  const processName = windowsContext?.processName || 'unknown';
  const windowTitle = windowsContext?.activeWindowTitle || 'unknown';
  const truncatedTitle = windowTitle.length > 60
    ? windowTitle.slice(0, 57) + '...'
    : windowTitle;

  const intentLabels = {
    capture_context: 'Captured context',
    capture_followup: 'Captured follow-up',
    create_task: 'Task created',
    recall_context: 'Context recalled',
  };

  return {
    createdAt: new Date().toISOString(),
    source: 'omi_windows_buddy',
    uid: uid || 'unknown',
    sessionId: sessionId || 'unknown',
    intent,
    title: intentLabels[intent] || 'Action',
    summary: `You said "${matchedText}" while working in ${processName}: ${truncatedTitle}`,
    transcript: matchedText,
    context: windowsContext || {},
    localNotificationStatus: 'pending',
    omiDirectStatus: 'not_attempted',
    proactiveStatus: 'not_attempted',
  };
}

module.exports = { evaluate, buildActionCard };
