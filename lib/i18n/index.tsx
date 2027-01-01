"use client";

// English is the default; Khmer is a full alternate. Text goes through t("English text"),
// which looks it up in lib/i18n/km.ts. Missing entries fall back to English.
// The Khmer text is big, so it is downloaded only when someone switches to Khmer.

import { createContext, Fragment, useCallback, useContext, useState, type ReactNode } from "react";

export type Lang = "en" | "km";
type Vars = Record<string, string | number>;

let km: typeof import("./kmPack") | null = null;
export const loadedKm = () => km;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function translate(lang: Lang, text: string, vars?: Vars): string {
  let out = text;
  if (lang === "km" && km) {
    const hit = km.KM[text];
    if (hit !== undefined) out = hit;
    else
      for (const [re, pattern] of km.KM_PATTERNS) {
        const m = re.exec(text);
        if (m) {
          out = pattern.replace(/\$(\d)/g, (_, i: string) => m[Number(i)] ?? "");
          break;
        }
      }
  }
  if (vars) out = out.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all));
  return out;
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  const setLang = useCallback(async (l: Lang) => {
    if (l === "km" && !km) km = await import("./kmPack");
    try {
      localStorage.setItem("lang", l);
    } catch {}
    document.documentElement.lang = l;
    setLangState(l);
  }, []);

  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export function useLang() {
  const { lang, setLang } = useContext(Ctx);
  const t = useCallback((text: string, vars?: Vars) => translate(lang, text, vars), [lang]);
  // Like t(), but {name} placeholders can be React elements (for <em>, links…).
  const tr = useCallback(
    (text: string, parts: Record<string, ReactNode>) =>
      translate(lang, text)
        .split(/(\{\w+\})/)
        .map((p, i) => {
          const k = /^\{(\w+)\}$/.exec(p)?.[1];
          return <Fragment key={i}>{k && k in parts ? parts[k] : p}</Fragment>;
        }),
    [lang],
  );
  return { lang, setLang, t, tr };
}
