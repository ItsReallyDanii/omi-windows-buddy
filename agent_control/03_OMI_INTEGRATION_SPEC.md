# 03 — Omi Integration Spec

## Integration type

Use Omi **Integration Apps**, specifically the **real-time transcript webhook** path.

## Why

This avoids:

- Mac desktop requirement.
- direct BLE/audio setup.
- Deepgram cost.
- external LLM cost.

Omi sends transcript segments to a webhook; our app adds Windows context and returns/dispatches actions.

## Webhook route

```text
POST /webhook/omi/realtime
```

Also support:

```text
POST /debug/mock-transcript
GET /debug/events
GET /health
```

## Expected incoming Omi shapes

Support both array and object forms because docs/examples may vary.

### Shape A — object with segments

```json
{
  "session_id": "abc123",
  "segments": [
    {
      "text": "Omi, capture this follow up.",
      "speaker": "SPEAKER_00",
      "is_user": true
    }
  ]
}
```

### Shape B — array of segments

```json
[
  {
    "text": "Omi, capture this follow up.",
    "speaker": "SPEAKER_00",
    "is_user": true
  }
]
```

### Query params

Support:

```text
uid=<omi user id>
session_id=<session id>
```

If `session_id` exists in both query and body, prefer body, but preserve query value in debug metadata.

## Normalized internal event

Convert every webhook payload to this shape internally:

```json
{
  "source": "omi_webhook",
  "uid": "user123",
  "sessionId": "abc123",
  "text": "Omi, capture this follow up.",
  "segments": [],
  "receivedAt": "ISO timestamp",
  "rawShape": "object_with_segments | array_segments | unknown"
}
```

## Proactive notification response

When trigger fires and proactive mode is enabled, webhook may return:

```json
{
  "session_id": "abc123",
  "notification": {
    "prompt": "The user is working in {appContext}. They said: {transcript}. Create a concise proactive suggestion in under 50 words. Do not mention private data beyond the window title.",
    "params": ["user_name", "user_context"]
  }
}
```

If no trigger:

```json
{
  "session_id": "abc123"
}
```

## Direct notification adapter

When direct notifications are enabled and credentials exist, send:

```text
POST https://api.omi.me/v2/integrations/{OMI_APP_ID}/notification?uid={uid}&message={message}
Authorization: Bearer {OMI_APP_SECRET}
```

Requirements:

- Use `.env`.
- If `uid`, `OMI_APP_ID`, or `OMI_APP_SECRET` are missing, do not throw fatal app error.
- Record a debug warning.
- Continue local notification/UI action.

## Rate limits / behavior

- Do not spam.
- Add basic cooldown per user/session/intent.
- Default cooldown: 30 seconds.
- Dedupe repeated identical transcript text for at least 30 seconds.

## Failure behavior

If Omi path fails:

- Local notification still fires.
- UI records failure.
- App remains usable.
- README explains that local demo loop is still valid.
