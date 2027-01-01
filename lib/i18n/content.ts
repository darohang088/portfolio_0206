"use client";

import { apps, education, experience, mascotQuotes, posts, profile, skills, stats, trophies } from "@/data/profile";
import { loadedKm, useLang } from "./index";

const EN = { profile, stats, experience, trophies, skills, education, mascotQuotes, posts, apps };

// All portfolio content in the current language.
export function useContent(): typeof EN {
  return useLang().lang === "km" ? (loadedKm()?.contentKm ?? EN) : EN;
}
