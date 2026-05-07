# scripts/test-mock-webhook.ps1
# Tests the full mock loop without Omi connected.
# Run this in a separate PowerShell window after `npm run dev`.

$BASE = "http://localhost:8787"

Write-Host ""
Write-Host "=== Omi Windows Buddy — Mock Webhook Test ===" -ForegroundColor Cyan
Write-Host ""

# 1. Health check
Write-Host "1. Health check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$BASE/health" -Method Get
    Write-Host "   status   : $($health.status)" -ForegroundColor Green
    Write-Host "   port     : $($health.port)"
    Write-Host "   uptime   : $($health.uptime)s"
    Write-Host "   webhooks : $($health.webhookCount)"
} catch {
    Write-Host "   FAILED: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "   Is the app running? Try: npm run dev" -ForegroundColor DarkYellow
    exit 1
}

Write-Host ""

# 2. Mock transcript — should trigger
Write-Host "2. Sending mock transcript (should trigger)..." -ForegroundColor Yellow
$body = '{"text":"Omi, capture this follow up."}'
try {
    $resp = Invoke-RestMethod -Method Post `
        -Uri "$BASE/debug/mock-transcript" `
        -ContentType "application/json" `
        -Body $body
    Write-Host "   Response: $($resp | ConvertTo-Json -Compress)" -ForegroundColor Green
} catch {
    Write-Host "   FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Start-Sleep -Milliseconds 500

# 3. Mock transcript — should NOT trigger (too short)
Write-Host "3. Sending non-trigger transcript (should not trigger)..." -ForegroundColor Yellow
$body2 = '{"text":"Hello there."}'
try {
    $resp2 = Invoke-RestMethod -Method Post `
        -Uri "$BASE/debug/mock-transcript" `
        -ContentType "application/json" `
        -Body $body2
    Write-Host "   Response: $($resp2 | ConvertTo-Json -Compress)" -ForegroundColor Green
} catch {
    Write-Host "   FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Start-Sleep -Milliseconds 500

# 4. Mock transcript via /webhook/omi/realtime (Shape A)
Write-Host "4. Sending shape A (object with segments) to real webhook route..." -ForegroundColor Yellow
$bodyA = '{"session_id":"test-session-001","segments":[{"text":"Omi, save this.","speaker":"SPEAKER_00","is_user":true}]}'
try {
    $respA = Invoke-RestMethod -Method Post `
        -Uri "$BASE/webhook/omi/realtime?uid=test-user-001" `
        -ContentType "application/json" `
        -Body $bodyA
    Write-Host "   Response: $($respA | ConvertTo-Json -Compress)" -ForegroundColor Green
} catch {
    Write-Host "   FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Start-Sleep -Milliseconds 500

# 5. Debug events snapshot
Write-Host "5. Fetching debug events snapshot..." -ForegroundColor Yellow
try {
    $events = Invoke-RestMethod -Uri "$BASE/debug/events" -Method Get
    Write-Host "   latestTrigger  : $($events.latestTrigger | ConvertTo-Json -Compress)"
    Write-Host "   actions count  : $($events.actions.Count)"
    Write-Host "   errors count   : $($events.errors.Count)"
} catch {
    Write-Host "   FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Test complete ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Expected results:" -ForegroundColor DarkCyan
Write-Host "  - Test 2: session_id + notification object in response (proactive enabled)"
Write-Host "  - Test 3: session_id only (no notification)"
Write-Host "  - Test 4: triggered action with proactive response"
Write-Host "  - App UI: action cards visible, local notification attempted"
Write-Host ""
