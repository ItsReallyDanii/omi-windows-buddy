'use strict';

// src/notifications.js — local Windows notification via Electron main process.
// Screenshot and clipboard capture are OFF by default and not implemented here.

const { Notification } = require('electron');

/**
 * Show a local Windows notification using Electron's built-in Notification API.
 * Returns a status string; never throws — failures are non-fatal.
 */
function showLocalNotification(title, body) {
  try {
    if (!Notification.isSupported()) {
      return 'unavailable: Notification.isSupported() returned false';
    }

    const note = new Notification({
      title: title || 'Omi Windows Buddy',
      body: body || '',
      silent: false,
    });

    note.show();
    return 'shown';
  } catch (err) {
    return `error: ${err.message}`;
  }
}

/**
 * Build a local notification body from an action card.
 */
function buildNotificationBody(actionCard) {
  const processName = actionCard?.context?.processName || 'unknown';
  const windowTitle = actionCard?.context?.activeWindowTitle || '';
  const truncTitle = windowTitle.length > 50
    ? windowTitle.slice(0, 47) + '...'
    : windowTitle;

  return `${processName} — ${truncTitle}`.trim();
}

module.exports = { showLocalNotification, buildNotificationBody };
