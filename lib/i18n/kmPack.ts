// Everything Khmer in one place. Only loaded (as a separate download) when a visitor
// switches to Khmer, so English visitors never pay for it. See setLang in ./index.tsx.
import { apps, education, experience, posts, profile, skills, stats, trophies } from "@/data/profile";
import { appsKm, educationKm, experienceKm, mascotQuotesKm, postsKm, profileKm, skillsKm, statsKm, trophiesKm } from "@/data/profile.km";
import { overlay } from "./overlay";

export { KM, KM_PATTERNS } from "./km";

export const contentKm = {
  profile: overlay(profile, profileKm),
  stats: overlay(stats, statsKm),
  experience: overlay(experience, experienceKm),
  trophies: overlay(trophies, trophiesKm),
  skills: overlay(skills, skillsKm),
  education: overlay(education, educationKm),
  mascotQuotes: mascotQuotesKm,
  posts: overlay(posts, postsKm),
  apps: overlay(apps, appsKm),
};
