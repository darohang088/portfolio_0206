import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { ArcadeGame } from "@/components/Arcade";
import { playable } from "@/data/games";
import { profile } from "@/data/profile";

type Params = { game: string };

export function generateStaticParams(): Params[] {
  return playable.map((g) => ({ game: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { game } = await params;
  const g = playable.find((x) => x.slug === game);
  return g ? { title: `${g.title} · Arcade · ${profile.name}`, description: g.blurb } : {};
}

export default async function GamePage({ params }: { params: Promise<Params> }) {
  const { game } = await params;
  const g = playable.find((x) => x.slug === game);
  if (!g) notFound();
  return (
    <>
      <Nav home={false} />
      <main>
        <section className="block">
          <div className="wrap">
            <ArcadeGame slug={g.slug} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
