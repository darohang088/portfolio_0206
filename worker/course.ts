// Course enrollment uses a separate bot/group from the portfolio contact form.
export interface CourseEnv {
  COURSE_TELEGRAM_BOT_TOKEN?: string;
  COURSE_TELEGRAM_CHAT_ID?: string;
  COURSE_NON_STUDENT_MEMBERS?: string;
}

const CAPACITY = 20;
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" },
});

export async function handleCourseStatus(request: Request, env: CourseEnv, send: typeof fetch = fetch) {
  if (request.method !== "GET") return response({ ok: false }, 405);
  const token = env.COURSE_TELEGRAM_BOT_TOKEN;
  const chatId = env.COURSE_TELEGRAM_CHAT_ID;
  if (!token && !chatId) return response({ ok: true, configured: false });
  const excluded = Number(env.COURSE_NON_STUDENT_MEMBERS);
  if (!token || !chatId || !env.COURSE_NON_STUDENT_MEMBERS?.trim() || !Number.isSafeInteger(excluded) || excluded < 0) {
    return response({ ok: false, error: "Enrollment availability is temporarily unavailable." }, 503);
  }
  try {
    const res = await send(`https://api.telegram.org/bot${token}/getChatMemberCount`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId }), signal: AbortSignal.timeout(5000),
    });
    const data = await res.json() as { ok?: boolean; result?: number };
    if (!res.ok || !data.ok || !Number.isSafeInteger(data.result) || data.result! < excluded) throw new Error("Unavailable");
    const enrolled = data.result! - excluded;
    return response({ ok: true, configured: true, capacity: CAPACITY, enrolled, remaining: Math.max(0, CAPACITY - enrolled), full: enrolled >= CAPACITY });
  } catch {
    return response({ ok: false, error: "Enrollment availability is temporarily unavailable." }, 503);
  }
}
