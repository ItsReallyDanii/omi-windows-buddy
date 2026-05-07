# 14 — References

Use these docs to verify implementation details if needed.

## Omi

- Integration Apps: https://docs.omi.me/doc/developer/apps/Integrations
  - Webhook-based apps.
  - Memory triggers, real-time transcript processors, audio streaming.
  - Developer Mode testing.
  - Webhook.site recommendation for payload inspection.

- Sending Notifications: https://docs.omi.me/doc/developer/apps/Notifications
  - Direct notifications.
  - Proactive notifications.
  - `POST https://api.omi.me/v2/integrations/{app_id}/notification`
  - Query params: `uid`, `message`
  - Bearer app secret.
  - Proactive notification response format.

## Electron

- Preload scripts: https://www.electronjs.org/docs/latest/tutorial/tutorial-preload
- Context isolation: https://www.electronjs.org/docs/latest/tutorial/context-isolation
- IPC: https://www.electronjs.org/docs/latest/tutorial/ipc
- Notifications: https://www.electronjs.org/docs/latest/tutorial/notifications
- Packaging: https://www.electronjs.org/docs/latest/tutorial/tutorial-packaging

## Electron Forge

- Squirrel.Windows: https://www.electronforge.io/config/makers/squirrel.windows
- WiX MSI: https://www.electronforge.io/config/makers/wix-msi
- Code signing: https://www.electronforge.io/guides/code-signing
- Windows signing: https://www.electronforge.io/guides/code-signing/code-signing-windows

## Cloudflare

- Quick Tunnels: https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/
- TryCloudflare overview: https://try.cloudflare.com/
