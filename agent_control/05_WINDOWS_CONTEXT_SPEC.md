# 05 — Windows Context Spec

## Goal

Attach simple current Windows context to an Omi transcript.

## Minimum useful context

```json
{
  "platform": "win32",
  "capturedAt": "ISO timestamp",
  "activeWindowTitle": "string",
  "processName": "string or unknown",
  "source": "powershell_user32 | fallback_manual | unknown"
}
```

## Primary approach

Use PowerShell + Win32 API shell-out from the Electron main process.

Reason: avoids native Node modules that may fail on Windows ARM64.

## Candidate PowerShell method

Use `GetForegroundWindow`, `GetWindowText`, and `GetWindowThreadProcessId`.

Agent may implement equivalent code, but must avoid heavy native npm packages first.

Pseudo PowerShell:

```powershell
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class Win32 {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
}
"@

$hwnd = [Win32]::GetForegroundWindow()
$sb = New-Object System.Text.StringBuilder 1024
[void][Win32]::GetWindowText($hwnd, $sb, $sb.Capacity)
$pidNum = 0
[void][Win32]::GetWindowThreadProcessId($hwnd, [ref]$pidNum)
$proc = Get-Process -Id $pidNum -ErrorAction SilentlyContinue
[pscustomobject]@{
  title = $sb.ToString()
  processName = $proc.ProcessName
  pid = $pidNum
} | ConvertTo-Json -Compress
```

## Fallbacks

### Fallback A — manual context

A UI input field:

```text
What are you working on right now?
```

The output loop can still demonstrate value.

### Fallback B — process list heuristic

If foreground API fails, show the app's manual context and timestamp.

### Fallback C — no context

Still process transcript and create action, but label context as unavailable.

## Clipboard policy

Default: off.

Only capture clipboard when the user clicks:

```text
Capture clipboard once
```

Rules:

- Never poll clipboard.
- Never capture clipboard automatically on transcript trigger.
- Show captured clipboard text visibly in UI before using it.
- Add max length, e.g. 1000 chars.

## Screenshot policy

Default: off and not required.

Do not implement screenshot capture unless all core demo stages are done.

If implemented later:

- explicit button only
- visible status indicator
- no auto OCR
- no external vision model by default
- no screenshots saved without user opt-in

## Context update cadence

- Refresh context on webhook event.
- Refresh context when user clicks refresh.
- Optional UI polling every 2–5 seconds if cheap and stable.
- Avoid aggressive polling.
