# 07 — Output Loop Spec

## Goal

When a trigger fires, produce useful outputs through both local Windows and Omi paths.

## Required outputs

1. UI action card/history.
2. Local Windows notification.
3. Omi direct notification if credentials and `uid` are available.
4. Omi proactive notification response if request/feature path supports it.

## Output order

1. Normalize transcript.
2. Refresh Windows context.
3. Run trigger engine.
4. If no trigger, respond with no-op.
5. If trigger:
   - create action card
   - store in memory
   - show local notification
   - attempt Omi direct notification if enabled
   - return proactive notification JSON if enabled

## Local notification

Use Electron main process `Notification`.

If not supported or not visible:

- record `localNotification.status = unavailable_or_not_visible`
- do not fail the action

## Omi direct notification

Environment:

```env
OMI_APP_ID=
OMI_APP_SECRET=
OMI_DIRECT_NOTIFICATIONS_ENABLED=false
```

Request:

```text
POST https://api.omi.me/v2/integrations/{OMI_APP_ID}/notification?uid={uid}&message={message}
Authorization: Bearer {OMI_APP_SECRET}
```

Rules:

- If disabled, skip.
- If no `uid`, skip.
- If no credentials, skip.
- If API fails, log sanitized error only.
- Never expose secret in UI/logs.

## Omi proactive notification response

Environment:

```env
OMI_PROACTIVE_NOTIFICATIONS_ENABLED=true
```

When enabled and trigger fires, return:

```json
{
  "session_id": "abc123",
  "notification": {
    "prompt": "Daniel is working in a Windows app. Current app/window context: Chrome — GitHub pull request. Transcript: Omi, capture this follow up. Create a concise proactive reminder/action suggestion in under 50 words. Do not mention data not provided.",
    "params": ["user_name", "user_context"]
  }
}
```

When no trigger:

```json
{
  "session_id": "abc123"
}
```

## Local action history

UI should show:

- createdAt
- source
- transcript
- intent
- context title/process
- local notification status
- Omi direct status
- proactive response status

## Validation

Use a mock payload:

```powershell
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:8787/debug/mock-transcript" `
  -ContentType "application/json" `
  -Body '{"text":"Omi, capture this follow up."}'
```

Expected:

- action appears in UI
- context appears
- local notification attempted
- webhook response includes notification if proactive enabled
