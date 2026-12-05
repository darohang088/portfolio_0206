import type { Metadata } from "next";
import Nav from "@/components/Nav";
import PageHead from "@/components/PageHead";
import Footer from "@/components/Footer";
import { ArcadeList } from "@/components/Arcade";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `Arcade · ${profile.name}`,
  description: "Small pixel mini-games to play in your browser.",
};

export default function ArcadePage() {
  return (
    <>
      <Nav home={false} />
      <main>
        <section className="block">
          <div className="wrap">
            <PageHead eyebrow="Arcade" title="Take a break" lede="Small pixel games to play in your browser. Pick one and press Play." />
            <ArcadeList />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
