'use strict';

// src/windowsContext.js — capture active foreground window title and process name.
// Uses PowerShell + Win32 shell-out only; no native npm modules.
// Safe on Windows ARM64 / Snapdragon X Elite.

const { execFile } = require('child_process');
const { promisify } = require('util');
const execFileAsync = promisify(execFile);

// PowerShell inline script that uses Win32 user32.dll to get foreground window.
const PS_SCRIPT = `
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class Win32Helper {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
}
"@
$hwnd = [Win32Helper]::GetForegroundWindow()
$sb = New-Object System.Text.StringBuilder 1024
[void][Win32Helper]::GetWindowText($hwnd, $sb, $sb.Capacity)
$pidNum = 0
[void][Win32Helper]::GetWindowThreadProcessId($hwnd, [ref]$pidNum)
$proc = Get-Process -Id $pidNum -ErrorAction SilentlyContinue
[pscustomobject]@{
  title = $sb.ToString()
  processName = if ($proc) { $proc.ProcessName } else { "unknown" }
  pid = $pidNum
} | ConvertTo-Json -Compress
`.trim();

async function captureWindowsContext() {
  const capturedAt = new Date().toISOString();

  try {
    const { stdout } = await execFileAsync('powershell.exe', [
      '-NoProfile',
      '-NonInteractive',
      '-WindowStyle', 'Hidden',
      '-Command', PS_SCRIPT,
    ], { timeout: 5000 });

    const raw = stdout.trim();
    if (!raw) throw new Error('Empty PowerShell output');

    const parsed = JSON.parse(raw);

    return {
      platform: 'win32',
      capturedAt,
      activeWindowTitle: parsed.title || 'unknown',
      processName: parsed.processName || 'unknown',
      source: 'powershell_user32',
    };
  } catch (err) {
    // Fallback: return unknown context, non-fatal
    return {
      platform: 'win32',
      capturedAt,
      activeWindowTitle: 'unavailable',
      processName: 'unavailable',
      source: 'fallback_manual',
      error: err.message,
    };
  }
}

module.exports = { captureWindowsContext };
