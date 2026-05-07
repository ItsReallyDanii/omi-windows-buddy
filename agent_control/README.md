# Omi Windows Buddy — Agent Control Pack

**Purpose:** one-shot control docs for building a submission-grade Windows Electron prototype for the Omi builder task.

**Repo target:** `https://github.com/ItsReallyDanii/omi-windows-buddy`

**Core demo loop:**

```text
Omi real-time transcript webhook
  -> local Electron app on Windows
  -> active app/window context capture
  -> trigger engine
  -> local Windows notification + Omi notification/proactive response
```

**Scope rule:** build the demo loop first. Do **not** rebuild Omi Desktop. Do **not** spend time on production installer/signing until the demo loop works.

## How to use this pack

Extract this folder into the bare repo root:

```text
omi-windows-buddy/
  agent_control/
    README.md
    00_AGENT_BRIEF.md
    ...
```

Then give `agent_control/AGENT_PROMPT.md` to the coding agent with the full `agent_control/` folder in context.

## Confirmed environment

```text
Node: v24.11.1
npm: 11.9.0
git: 2.54.0.windows.1
OS target: Windows, assume Windows ARM64/Snapdragon X Elite until proven otherwise
Repo visibility: public
```

## Default privacy posture

- Active app/window title: allowed.
- Clipboard: manual only.
- Screenshot: off by default.
- External LLM: off by default.
- Secrets: local `.env` only; never commit.

## Success criterion

```text
Omi hears speech -> Electron receives transcript -> Windows context attaches -> local + Omi output appears.
```
