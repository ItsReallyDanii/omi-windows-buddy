# 06 — Trigger Engine Spec

## Goal

Detect moments where transcript + Windows context should become a useful action.

## No external LLM required

Use deterministic rules first.

## Input

```json
{
  "text": "Omi, capture this follow up.",
  "segments": [],
  "uid": "user123",
  "sessionId": "abc123",
  "windowsContext": {}
}
```

## Output

```json
{
  "triggered": true,
  "intent": "capture_followup",
  "confidence": 0.9,
  "reason": "matched phrase: capture this + follow up",
  "cooldownKey": "user123:abc123:capture_followup"
}
```

## Intent list

### `capture_context`

Match:

- `omi capture this`
- `capture this`
- `save this`
- `save what i'm doing`
- `remember this`

### `capture_followup`

Match:

- `follow up`
- `follow-up`
- `need to follow up`
- `remind me to follow up`

### `create_task`

Match:

- `make this a task`
- `create a task`
- `turn this into a task`
- `add this to my todo`
- `add this to my to-do`

### `recall_context`

Match:

- `what was i doing`
- `what am i doing`
- `where was i`
- `what was i looking at`

## Suppression rules

Do not trigger if:

- transcript is empty
- text length < 5
- same normalized text triggered within 30 seconds
- same `cooldownKey` triggered within 30 seconds
- no explicit phrase match

## Demo-safe explicit phrase

If broad matching is noisy, restrict demo to:

```text
Omi, capture this.
```

or

```text
Omi, capture this follow up.
```

## Action card

Create:

```json
{
  "title": "Captured follow-up",
  "summary": "You asked to capture a follow-up while working in {processName}: {windowTitle}",
  "transcript": "...",
  "context": {},
  "createdAt": "...",
  "source": "omi_windows_buddy"
}
```

## Message formatting

Local notification body max:

```text
Captured: {intent}
{processName} — {truncated windowTitle}
```

Omi message max:

```text
Captured follow-up from your Windows context: {processName} — {windowTitle}. Transcript: "{short transcript}"
```

Keep it concise.
