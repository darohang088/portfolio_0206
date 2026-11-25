import { HttpError, matchesSecret, readJson, validSecret } from "./security";

interface Env {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_ALERT_CHAT_ID?: string;
  CLOUDFLARE_WEBHOOK_SECRET?: string;
}

// Deploy independently from the portfolio. Only Cloudflare notifications belong here.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const reply = (text: string, status: number) => new Response(text, {
      status, headers: { "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" },
    });
    if (new URL(request.url).pathname !== "/cloudflare") return reply("Not found", 404);
    if (request.method !== "POST") return reply("Use POST", 405);
    if (!validSecret(env.CLOUDFLARE_WEBHOOK_SECRET) || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_ALERT_CHAT_ID) {
      return reply("Alert service not configured", 503);
    }
    const auth = request.headers.get("cf-webhook-auth") ?? "";
    if (auth.length > 1024 || !await matchesSecret(auth, env.CLOUDFLARE_WEBHOOK_SECRET)) return reply("Unauthorized", 401);
    try {
      const body = await readJson(request, 64 * 1024);
      if (typeof body.text !== "string" || !body.text.trim()) throw new HttpError(400, "Missing alert text");
      // Keep Cloudflare's wording: its test notification is not an actual attack.
      const text = `Cloudflare notification — hangdaro.com\n\n${body.text.trim()}`.slice(0, 4000);
      const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_ALERT_CHAT_ID, text, link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(10_000),
      });
      const result = await response.json() as { ok?: boolean };
      if (!response.ok || result.ok !== true) return reply("Telegram delivery failed", 502);
      return reply("Delivered", 200);
    } catch (error) {
      if (error instanceof HttpError) return reply(error.message, error.status);
      // Never log outbound request URLs: they contain the bot token.
      return reply("Alert delivery failed", 502);
    }
  },
};
