import { HttpError, readJson, requireSameOrigin, validSecret, matchesSecret, sessionCookie, clearSessionCookie, hasSession, securityHeaders, htmlCsp } from "./security";
// Cloudflare Worker for the portfolio.
// Serves the static site from `out/`, handles POST /api/message by forwarding the
// visitor's message to Daro's Telegram through a bot, and runs Build Share (/api/builds, /i/<id>).
//
// Secrets (set in Cloudflare: Settings → Variables and Secrets):
//   TELEGRAM_BOT_TOKEN  the token @BotFather gives you
//   TELEGRAM_CHAT_ID    your own chat id, so only you receive messages
//   UPLOAD_SECRET       the password for uploading builds

import { handleBuilds, sweep, type BuildEnv } from "./builds";
import { handleCourseStatus, type CourseEnv } from "./course";

// Cloudflare's rate limiting binding (see "ratelimits" in wrangler.jsonc).
interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

interface Env extends BuildEnv, CourseEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RL_CHAT?: RateLimit;
  RL_BUILDS?: RateLimit;
  RL_OWNER?: RateLimit;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

interface Ctx {
  waitUntil(p: Promise<unknown>): void;
}

type Payload = { name?: unknown; email?: unknown; message?: unknown; interests?: unknown; company?: unknown; startedAt?: unknown };

const LIMITS = { name: 80, email: 120, message: 2000 };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Visitors can leave an email or a Telegram username for Daro's reply.
const EMAIL = /^\S+@\S+\.\S+$/;
const TELEGRAM = /^@?[A-Za-z][A-Za-z0-9_]{4,31}$/;
export type Reply = { kind: "email"; value: string } | { kind: "telegram"; value: string; url: string };
export function replyTo(contact: string): Reply | null {
  if (EMAIL.test(contact)) return { kind: "email", value: contact };
  if (TELEGRAM.test(contact)) {
    const handle = contact.replace(/^@/, "");
    return { kind: "telegram", value: `@${handle}`, url: `https://t.me/${handle}` };
  }
  return null;
}

// Telegram HTML needs <, > and & escaped in anything the visitor typed.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Up to 5 short app names the visitor ticked under "Interested in".
export function cleanInterests(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return [...new Set(v.filter((x): x is string => typeof x === "string").map((x) => x.trim().slice(0, 40)).filter(Boolean))].slice(0, 5);
}

export function formatMessage(name: string, reply: Reply, message: string, interests: string[] = [], now = new Date()) {
  const when = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Phnom_Penh",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);
  const contact =
    reply.kind === "telegram"
      ? `💬 Telegram: <a href="${reply.url}">${esc(reply.value)}</a>`
      : `✉️ Email: ${esc(reply.value)}`;
  const text = [
    "📬 <b>New message from your portfolio</b>",
    "",
    `👤 <b>${esc(name)}</b>`,
    contact,
    ...(interests.length ? [`🏷️ <b>Interested in:</b> ${interests.map(esc).join(", ")}`] : []),
    "",
    `<blockquote>${esc(message)}</blockquote>`,
    "",
    `🕒 ${when}`,
  ].join("\n");
  const reply_markup =
    reply.kind === "telegram"
      ? { inline_keyboard: [[{ text: `Reply to ${reply.value} on Telegram`, url: reply.url }]] }
      : undefined;
  return { text, reply_markup };
}

export async function handleMessage(request: Request, env: Env, send: typeof fetch = fetch): Promise<Response> {
  if (request.method !== "POST") return json({ ok: false, error: "Use POST." }, 405);
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return json({ ok: false, error: "Messaging isn't set up yet." }, 503);

  let data: Payload;
  try {
    data = await readJson(request, 16_384);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    return json({ ok: false, error: "Couldn't read the message." }, 400);
  }

  // Bots tend to fill the hidden "company" field or submit instantly. Pretend it worked.
  const startedAt = typeof data.startedAt === "number" ? data.startedAt : 0;
  if (clean(data.company, 100) || (startedAt && Date.now() - startedAt < 2500)) return json({ ok: true });

  const name = clean(data.name, LIMITS.name);
  const email = clean(data.email, LIMITS.email);
  const message = clean(data.message, LIMITS.message);
  const reply = replyTo(email);
  if (!name || !reply || message.length < 2) {
    return json({ ok: false, error: "Please add your name, an email or Telegram username, and a message." }, 400);
  }

  const { text, reply_markup } = formatMessage(name, reply, message, cleanInterests(data.interests));

  const res = await send(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text,
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
      ...(reply_markup ? { reply_markup } : {}),
    }),
  });
  if (!res.ok) return json({ ok: false, error: "Telegram didn't accept the message." }, 502);
  return json({ ok: true });
}

// Per-visitor limits so one bot can't spam Telegram, hammer storage or guess the upload password.
// Requests over the limit get 429 and can retry after a minute.
async function tooMany(limiter: RateLimit | undefined, request: Request, scope: string) {
  if (!limiter) throw new HttpError(503, "Protection temporarily unavailable.");
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  try {
    return !(await limiter.limit({ key: `${scope}:${ip}` })).success;
  } catch {
    throw new HttpError(503, "Protection temporarily unavailable.");
  }
}

const slowDown = (html = false) =>
  html
    ? new Response("Too many requests. Wait a minute and try again.", { status: 429, headers: { "retry-after": "60", "content-type": "text/plain; charset=utf-8" } })
    : new Response(JSON.stringify({ ok: false, error: "Too many requests. Wait a minute and try again." }), {
        status: 429,
        headers: { "retry-after": "60", "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
      });

// Owner actions: listing, creating, uploading parts, finishing and deleting builds.
const isOwnerCall = (request: Request, url: URL) => request.headers.has("authorization") || (request.method !== "GET" && request.method !== "HEAD") || url.pathname === "/api/builds" || url.pathname === "/api/builds/";

async function route(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/") && !["GET", "HEAD"].includes(request.method)) requireSameOrigin(request);
    if (url.pathname === "/api/course/status") {
      if (await tooMany(env.RL_BUILDS, request, "course")) return slowDown();
      return handleCourseStatus(request, env);
    }
    if (url.pathname === "/api/session") {
      if (await tooMany(env.RL_OWNER, request, "owner")) return slowDown();
      if (!validSecret(env.UPLOAD_SECRET)) throw new HttpError(503, "Owner access requires a secret of at least 32 characters.");
      if (request.method === "DELETE") return new Response(null, { status: 204, headers: { "set-cookie": clearSessionCookie() } });
      if (request.method === "GET") return json({ ok: await hasSession(request, env.UPLOAD_SECRET) });
      if (request.method !== "POST") return json({ ok: false }, 405);
      const body = await readJson(request, 2048);
      if (typeof body.password !== "string" || body.password.length > 1024 || !(await matchesSecret(body.password, env.UPLOAD_SECRET))) return json({ ok: false, error: "Wrong password." }, 401);
      return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "set-cookie": await sessionCookie(env.UPLOAD_SECRET) } });
    }
    if (url.pathname === "/api/message") {
      if (request.method === "POST" && (await tooMany(env.RL_CHAT, request, "chat"))) return slowDown();
      return handleMessage(request, env);
    }
    if (url.pathname === "/api/builds" || url.pathname.startsWith("/api/builds/")) {
      const owner = isOwnerCall(request, url);
      if (await tooMany(owner ? env.RL_OWNER : env.RL_BUILDS, request, owner ? "owner" : "builds")) return slowDown(url.pathname.endsWith("/download"));
      return handleBuilds(request, env, url, (p) => ctx.waitUntil(p));
    }
    // Short tester links: /i/<id> shows the download page, which reads the id from the address.
    if (/^\/i\/[a-z0-9]+\/?$/.test(url.pathname)) {
      const page = await env.ASSETS.fetch(new Request(new URL("/install", url), request));
      const html = await page.text();
      const res = new Response(request.method === "HEAD" ? null : html, page);
      res.headers.set("content-security-policy", await htmlCsp(html));
      res.headers.set("x-robots-tag", "noindex");
      return res;
    }
    return env.ASSETS.fetch(request);
}

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    let response: Response;
    try { response = await route(request, env, ctx); }
    catch (error) {
      response = error instanceof HttpError ? json({ ok: false, error: error.message }, error.status) : json({ ok: false, error: "Service temporarily unavailable." }, 500);
    }
    const result = new Response(response.body, response);
    for (const [name, value] of Object.entries(securityHeaders)) result.headers.set(name, value);
    if (new URL(request.url).pathname.startsWith("/api/")) {
      result.headers.set("cache-control", "no-store");
      result.headers.set("content-security-policy", "default-src 'none'; frame-ancestors 'none'");
    }
    return result;
  },

  // Daily clean-up of expired builds (the bucket's lifecycle rule is a second safety net).
  async scheduled(_event: unknown, env: Env, ctx: Ctx) {
    if (env.BUILDS) ctx.waitUntil(sweep(env.BUILDS));
  },
};
