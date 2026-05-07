# 11 — Build & Package

## Development run

```powershell
npm install
npm run dev
```

## Health check

```powershell
Invoke-RestMethod http://localhost:8787/health
```

## Mock transcript test

```powershell
Invoke-RestMethod -Method Post `
  -Uri "http://localhost:8787/debug/mock-transcript" `
  -ContentType "application/json" `
  -Body '{"text":"Omi, capture this follow up."}'
```

## Tunnel

```powershell
cloudflared tunnel --url http://localhost:8787
```

Use:

```text
https://<generated>.trycloudflare.com/webhook/omi/realtime
```

## Packaging path

Do not attempt packaging until Stage 4 unless there is extra time.

Suggested Electron Forge commands:

```powershell
npm run package
npm run make
```

## Windows installer types

### Squirrel.Windows

Best later default for consumer-friendly Windows installer.

Expected output:

```text
Setup.exe
.nupkg
RELEASES
```

### WiX MSI

Use later only if MSI is specifically needed.

MSI packaging requires WiX Toolset installed and can burn time.

## Code signing

Not required for the reward prototype.

Production later needs:

- Windows code signing certificate or trusted signing path
- signing config
- protected credentials
- no committed signing secrets

## Prototype label

Any generated app artifact must be labeled:

```text
Unsigned prototype build. Windows may show trust warnings. Use source/demo path for review.
```
