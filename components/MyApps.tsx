"use client";

import Link from "next/link";
import { useContent } from "@/lib/i18n/content";
import { useLang } from "@/lib/i18n";

export default function MyApps() {
  const { apps } = useContent();
  const { t } = useLang();
  return (
    <section className="block" id="apps">
      <div className="wrap">
        <div className="head" data-reveal>
          <p className="eyebrow">{t("My App")}</p>
          <h2>{t("Selected projects")}</h2>
          <p className="lede">{t("Independent apps, from product design to development. Explore the features, technology and screen previews.")}</p>
        </div>
        <div className="apps">
          {apps.map((a) => (
            <Link className="app-card" href={`/apps/${a.slug}`} key={a.slug} data-reveal>
              <span className="app-stage">
                <img src={a.cardImage} alt={t("{name} character", { name: a.name })} width={160} height={160} loading="lazy" />
              </span>
              <span className="app-body">
                <span className="app-top">
                  <span className="app-name">{a.name}</span>
                  {a.status && <span className="chip soon">{a.status}</span>}
                </span>
                <span className="app-tagline">{a.cardText}</span>
                <span className="project-facts">
                  {a.facts.filter((f) => ["Built with", "Platforms", "Made by"].includes(f.label)).map((f) => (
                    <span key={f.label}><small>{t(f.label)}</small><span>{f.value}</span></span>
                  ))}
                </span>
                {a.screens.length > 0 && (
                  <span className="project-previews" aria-label={t("App screen previews")}>
                    {a.screens.slice(0, 3).map((screen) => (
                      <img key={screen.src} src={screen.src} alt={screen.alt} width={120} height={240} loading="lazy" />
                    ))}
                  </span>
                )}
                <span className="read">{t("Explore project ▶")}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
