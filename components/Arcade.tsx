"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { games } from "@/data/games";

// Best scores live in this browser only.
function useBest(key: string) {
  const [best, setBest] = useState(0);
  useEffect(() => {
    setBest(Number(localStorage.getItem(key)) || 0);
  }, [key]);
  const submit = useCallback(
    (score: number) => {
      setBest((b) => {
        if (score <= b) return b;
        localStorage.setItem(key, String(score));
        return score;
      });
    },
    [key],
  );
  return [best, submit] as const;
}

// The list of games: picture, title, description and a Play button.
export function ArcadeList() {
  const { t, lang } = useLang();
  return (
    <ul className="arcade-list">
      {games.map((g) => {
        const body = (
          <>
            <div className="arcade-card-art">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={lang === "km" && g.imageKm ? g.imageKm : g.image} alt="" width={320} height={200} />
              {g.soon && <span className="arcade-soon">{t("Coming soon")}</span>}
            </div>
            <div className="arcade-card-body">
              <div className="arcade-card-tags">
                {g.tags.map((tag) => (
                  <span key={tag}>{t(tag)}</span>
                ))}
              </div>
              <h2>{t(g.title)}</h2>
              <p>{t(g.blurb)}</p>
              {!g.soon && <span className="btn btn-gold arcade-play">▶ {t("Play")}</span>}
            </div>
          </>
        );
        return (
          <li key={g.slug}>
            {g.soon ? (
              <div className="arcade-card is-soon">{body}</div>
            ) : (
              <a className="arcade-card" href={g.url ?? `/arcade/${g.slug}`}>
                {body}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// One game on its own page.
export function ArcadeGame({ slug }: { slug: string }) {
  const { t } = useLang();
  const g = games.find((x) => x.slug === slug)!;
  return (
    <div className="arcade">
      <a className="back-link" href="/arcade">
        {t("← All games")}
      </a>
      <div className="arcade-cabinet">
        <h1>{t(g.title)}</h1>
        <p className="arcade-blurb">{t(g.blurb)}</p>
        {slug === "bug-smash" ? <BugSmash /> : <Snake />}
      </div>
    </div>
  );
}

/* ---------- Bug Smash ---------- */

const HOLES = 9;
const ROUND = 30;

function BugSmash() {
  const { t } = useLang();
  const [best, submit] = useBest("arcade:bugs");
  const [state, setState] = useState<"idle" | "play" | "over">("idle");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(ROUND);
  const [bug, setBug] = useState<{ hole: number; gold: boolean } | null>(null);
  const [hit, setHit] = useState<number | null>(null);
  const scoreRef = useRef(0);

  useEffect(() => {
    if (state !== "play") return;
    const start = Date.now();
    const clock = setInterval(() => {
      const remaining = Math.max(0, ROUND - Math.floor((Date.now() - start) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        setState("over");
        setBug(null);
        submit(scoreRef.current);
      }
    }, 200);
    let spawn: ReturnType<typeof setTimeout>;
    const next = () => {
      const elapsed = (Date.now() - start) / 1000;
      setBug((prev) => {
        let hole = Math.floor(Math.random() * HOLES);
        if (prev && hole === prev.hole) hole = (hole + 1) % HOLES;
        return { hole, gold: Math.random() < 0.12 };
      });
      // Speeds up as the round goes on.
      spawn = setTimeout(next, Math.max(420, 950 - elapsed * 18));
    };
    next();
    return () => {
      clearInterval(clock);
      clearTimeout(spawn);
    };
  }, [state, submit]);

  const begin = () => {
    scoreRef.current = 0;
    setScore(0);
    setLeft(ROUND);
    setState("play");
  };

  const smash = (i: number) => {
    if (state !== "play" || !bug || bug.hole !== i) return;
    scoreRef.current += bug.gold ? 5 : 1;
    setScore(scoreRef.current);
    setHit(i);
    setBug(null);
    setTimeout(() => setHit((h) => (h === i ? null : h)), 180);
  };

  return (
    <>
      <Hud items={[[t("Score"), score], [t("Time"), left], [t("Best"), best]]} />
      <div className="snake-wrap">
      <div className="bug-grid">
        {Array.from({ length: HOLES }, (_, i) => {
          const here = bug?.hole === i;
          return (
            <button
              key={i}
              className={`bug-hole${here ? " up" : ""}${here && bug?.gold ? " gold" : ""}${hit === i ? " hit" : ""}`}
              onPointerDown={() => smash(i)}
              aria-label={here ? t("Bug! Smash it") : t("Empty")}
              tabIndex={state === "play" ? 0 : -1}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && smash(i)}
            >
              <span aria-hidden="true">{hit === i ? "💥" : here ? (bug?.gold ? "🌟" : "🐛") : ""}</span>
            </button>
          );
        })}
      </div>
      <Overlay state={state} score={score} best={best} onStart={begin} hint={t("Golden bugs are worth 5 points.")} />
      </div>
    </>
  );
}

/* ---------- Pixel Snake ---------- */

const CELLS = 20;
type Pt = { x: number; y: number };
const DIRS: Record<string, Pt> = {
  ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 },
};

function Snake() {
  const { t } = useLang();
  const [best, submit] = useBest("arcade:snake");
  const [state, setState] = useState<"idle" | "play" | "over">("idle");
  const [score, setScore] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef({ snake: [] as Pt[], dir: { x: 1, y: 0 }, queue: [] as Pt[], coin: { x: 0, y: 0 }, score: 0 });

  const placeCoin = () => {
    const g = game.current;
    let c: Pt;
    do c = { x: Math.floor(Math.random() * CELLS), y: Math.floor(Math.random() * CELLS) };
    while (g.snake.some((p) => p.x === c.x && p.y === c.y));
    g.coin = c;
  };

  const draw = useCallback(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const css = getComputedStyle(cv);
    const size = cv.width / CELLS;
    ctx.fillStyle = css.getPropertyValue("--inset").trim() || "#06071a";
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = css.getPropertyValue("--empty").trim() || "#262a5e";
    for (let x = 0; x < CELLS; x++) for (let y = 0; y < CELLS; y++) if ((x + y) % 2) ctx.fillRect(x * size, y * size, size, size);
    const g = game.current;
    ctx.fillStyle = css.getPropertyValue("--gold").trim() || "#f7c948";
    ctx.fillRect(g.coin.x * size + size * 0.2, g.coin.y * size + size * 0.2, size * 0.6, size * 0.6);
    g.snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? css.getPropertyValue("--pink").trim() || "#f27fb2" : css.getPropertyValue("--mint").trim() || "#7fe0c8";
      ctx.fillRect(p.x * size + 1, p.y * size + 1, size - 2, size - 2);
    });
  }, []);

  const begin = () => {
    const g = game.current;
    g.snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
    g.dir = { x: 1, y: 0 };
    g.queue = [];
    g.score = 0;
    placeCoin();
    setScore(0);
    setState("play");
    canvas.current?.focus();
  };

  const turn = useCallback((d: Pt) => {
    const g = game.current;
    const last = g.queue[g.queue.length - 1] ?? g.dir;
    if (d.x === -last.x && d.y === -last.y) return; // no reversing into yourself
    if (g.queue.length < 3) g.queue.push(d);
  }, []);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    if (state !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      const d = DIRS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (!d) return;
      e.preventDefault();
      turn(d);
    };
    window.addEventListener("keydown", onKey);
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const g = game.current;
      if (g.queue.length) g.dir = g.queue.shift()!;
      const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y };
      const eat = head.x === g.coin.x && head.y === g.coin.y;
      const body = eat ? g.snake : g.snake.slice(0, -1);
      if (head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS || body.some((p) => p.x === head.x && p.y === head.y)) {
        setState("over");
        submit(g.score);
        draw();
        return;
      }
      g.snake = [head, ...body];
      if (eat) {
        g.score += 1;
        setScore(g.score);
        placeCoin();
      }
      draw();
      timer = setTimeout(tick, Math.max(65, 140 - g.score * 3));
    };
    timer = setTimeout(tick, 140);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(timer);
    };
  }, [state, draw, submit, turn]);

  // Swipe on touch screens.
  const touch = useRef<Pt | null>(null);

  return (
    <>
      <Hud items={[[t("Score"), score], [t("Best"), best]]} />
      <div className="snake-wrap">
        <canvas
          ref={canvas}
          className="snake-board"
          width={400}
          height={400}
          tabIndex={0}
          aria-label={t("Snake board. Use the arrow keys to steer.")}
          onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
          onTouchEnd={(e) => {
            const s = touch.current;
            if (!s) return;
            const dx = e.changedTouches[0].clientX - s.x;
            const dy = e.changedTouches[0].clientY - s.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
            turn(Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) });
          }}
        />
        <Overlay state={state} score={score} best={best} onStart={begin} hint={t("Arrow keys or WASD to steer. Swipe on a phone.")} />
      </div>
      <div className="snake-pad" aria-hidden="true">
        <button onClick={() => turn(DIRS.ArrowUp)} tabIndex={-1}>▲</button>
        <button onClick={() => turn(DIRS.ArrowLeft)} tabIndex={-1}>◀</button>
        <button onClick={() => turn(DIRS.ArrowDown)} tabIndex={-1}>▼</button>
        <button onClick={() => turn(DIRS.ArrowRight)} tabIndex={-1}>▶</button>
      </div>
    </>
  );
}

/* ---------- shared bits ---------- */

function Hud({ items }: { items: [string, number][] }) {
  return (
    <dl className="arcade-hud">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Overlay({ state, score, best, onStart, hint }: { state: string; score: number; best: number; onStart: () => void; hint: string }) {
  const { t } = useLang();
  if (state === "play") return null;
  return (
    <div className="arcade-overlay">
      {state === "over" && (
        <p className="arcade-over">
          {t("Game over")} · {t("Score")} {score}
          {score > 0 && score >= best ? ` · ${t("New best!")}` : ""}
        </p>
      )}
      <button className="btn btn-gold" onClick={onStart}>
        {state === "over" ? t("Play again") : t("Start")}
      </button>
      <p className="arcade-hint">{hint}</p>
    </div>
  );
}
