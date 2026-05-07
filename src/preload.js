'use strict';

// src/preload.js — secure preload bridge.
// Exposes only narrowly-scoped functions to the renderer via contextBridge.
// contextIsolation: true, nodeIntegration: false, sandbox: true
//
// SECURITY: Do NOT expose ipcRenderer, require, process, fs, or child_process.

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('omiBuddy', {
  getHealth: () => ipcRenderer.invoke('app:getHealth'),
  getState: () => ipcRenderer.invoke('app:getState'),
  sendMockTranscript: (text) => ipcRenderer.invoke('debug:sendMockTranscript', text),
  setManualContext: (note) => ipcRenderer.invoke('context:setManual', note),
  refreshContext: () => ipcRenderer.invoke('context:refresh'),
  captureClipboardOnce: () => ipcRenderer.invoke('context:captureClipboardOnce'),
  clearHistory: () => ipcRenderer.invoke('debug:clearHistory'),
  // Push updates from main process → renderer
  onStateUpdate: (cb) => {
    ipcRenderer.on('state-update', (_event, data) => cb(data));
  },
});
