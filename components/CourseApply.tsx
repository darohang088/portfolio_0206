"use client";

import { useEffect, useState } from "react";
import { FLUTTER_COURSE_TELEGRAM_URL } from "@/data/course";

export default function CourseApply() {
  const [open, setOpen] = useState(false);
  const [availability, setAvailability] = useState<"loading" | "unconfigured" | "open" | "full" | "error">("loading");
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    let checking = false;
    const controller = new AbortController();
    async function refresh() {
      if (checking) return;
      checking = true;
      try {
        const res = await fetch("/api/course/status", { cache: "no-store", signal: controller.signal });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error("Unavailable");
        if (!active) return;
        if (data.configured === false) {
          setAvailability("unconfigured");
          setRemaining(null);
        } else if (data.configured === true && Number.isInteger(data.remaining) && typeof data.full === "boolean") {
          setAvailability(data.full ? "full" : "open");
          setRemaining(data.remaining);
          if (data.full) setOpen(false);
        } else throw new Error("Invalid response");
      } catch {
        if (active) { setAvailability("error"); setRemaining(null); setOpen(false); }
      } finally { checking = false; }
    }
    void refresh();
    const timer = window.setInterval(() => { if (!document.hidden) void refresh(); }, 30000);
    const onFocus = () => { void refresh(); };
    window.addEventListener("focus", onFocus);
    return () => { active = false; controller.abort(); window.clearInterval(timer); window.removeEventListener("focus", onFocus); };
  }, []);
  const canApply = availability === "open" || availability === "unconfigured";

  return (
    <div className="course-apply">
      <button
        type="button"
        className="btn btn-gold"
        disabled={!canApply}
        aria-describedby="course-availability"
        aria-expanded={open}
        aria-controls="course-telegram"
        onClick={() => setOpen(value => !value)}
      >
        {availability === "full" ? "Class full" : availability === "loading" ? "Checking spots…" : availability === "error" ? "Check back soon" : "Apply"} {canApply && <span aria-hidden="true">{open ? "−" : "+"}</span>}
      </button>
      <p id="course-availability" className="course-availability" role="status">
        {availability === "full" ? "All 20 student spots are filled. Applications are closed." : availability === "open" ? `${remaining} of 20 student spots remaining.` : availability === "error" ? "We couldn’t check availability. Please try again shortly." : ""}
      </p>
      <section id="course-telegram" className="course-telegram" hidden={!open} aria-labelledby="course-telegram-title">
        <h2 id="course-telegram-title">Join the class on Telegram</h2>
        <p>Join our Telegram group to apply for Flutter with AI and receive class announcements.</p>
        <a className="course-telegram-link" href={FLUTTER_COURSE_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">{FLUTTER_COURSE_TELEGRAM_URL}</a>
        <a className="btn btn-gold" href={FLUTTER_COURSE_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">Join group <span aria-hidden="true">↗</span></a>
        {FLUTTER_COURSE_TELEGRAM_URL === "https://t.me/example_flutter_ai_group" && <p className="course-telegram-note">Example link — the class invite will be added soon.</p>}
      </section>
    </div>
  );
}
