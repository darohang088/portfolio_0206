# Telegram alerts for hangdaro.com

This separate Worker forwards authenticated Cloudflare notification text to Telegram.
It does not detect attacks itself. The portfolio Worker is unchanged.

## Deploy

From this repository, run:

```sh
npx wrangler deploy --config wrangler.alerts.jsonc
npx wrangler secret put TELEGRAM_BOT_TOKEN --config wrangler.alerts.jsonc
npx wrangler secret put TELEGRAM_ALERT_CHAT_ID --config wrangler.alerts.jsonc
npx wrangler secret put CLOUDFLARE_WEBHOOK_SECRET --config wrangler.alerts.jsonc
```

Each secret command prompts privately. Never commit or paste tokens into chat.
Use the token from BotFather and the channel numeric ID (typically starting with
`-100`), or `@channelusername` for a public channel. The bot must be a channel
administrator with permission to post messages. A private invite link is not a chat ID.

Generate a random webhook secret with `openssl rand -hex 32`. Save it in a password
manager; enter the same value in the Worker secret and Cloudflare destination.

## Connect Cloudflare

1. Confirm hangdaro.com is an active Cloudflare zone serving proxied traffic.
2. Open account Notifications/Alerts → Destinations → Webhooks → Create.
3. Enter `https://hangdaro-alerts.<your-subdomain>.workers.dev/cloudflare`, using
   the actual hostname printed by deploy.
4. Enter your webhook secret and use Save and Test. Confirm a Telegram test arrives.
5. Add an HTTP DDoS Attack Alert, select hangdaro.com where available, and choose
   this webhook destination. Check any account-wide alert scope before enabling.

The standard HTTP DDoS notification is for mitigated attacks exceeding 100 requests
per second. It does not report every abusive request or establish uptime monitoring.
Availability depends on the zone and subscribed services; confirm in the dashboard.

## Limits

The receiver checks authentication, bounds input size, uses plain text, and waits
for Telegram confirmation before reporting success. Failed deliveries return 502.
There is no durable queue, automatic retry, deduplication, or cooldown in this initial
receiver. Repeat Cloudflare notifications can produce repeat Telegram messages.
Do not connect per-request logs to it. Test delivery with Save and Test, not an attack.

References: https://developers.cloudflare.com/notifications/get-started/configure-webhooks/
and https://developers.cloudflare.com/ddos-protection/reference/alerts/
