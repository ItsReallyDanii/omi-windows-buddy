'use strict';

// src/state.js — in-memory store for MVP.
// Never persisted to disk. Reset on app restart.

const MAX_HISTORY = 100;

const state = {
  startedAt: new Date().toISOString(),
  latestTranscript: null,
  latestContext: null,
  latestTrigger: null,
  actions: [],       // newest first, capped at MAX_HISTORY
  errors: [],        // newest first, capped at MAX_HISTORY
  webhookCount: 0,
};

function pushAction(action) {
  state.actions.unshift(action);
  if (state.actions.length > MAX_HISTORY) state.actions.length = MAX_HISTORY;
}

function pushError(error) {
  state.errors.unshift({
    ts: new Date().toISOString(),
    message: String(error),
  });
  if (state.errors.length > MAX_HISTORY) state.errors.length = MAX_HISTORY;
}

function clearHistory() {
  state.actions = [];
  state.errors = [];
  state.latestTranscript = null;
  state.latestTrigger = null;
}

function getSnapshot() {
  return {
    startedAt: state.startedAt,
    latestTranscript: state.latestTranscript,
    latestContext: state.latestContext,
    latestTrigger: state.latestTrigger,
    actions: state.actions.slice(0, 20),
    errors: state.errors.slice(0, 20),
    webhookCount: state.webhookCount,
  };
}

module.exports = { state, pushAction, pushError, clearHistory, getSnapshot };
