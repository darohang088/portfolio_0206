import type { Metadata } from "next";
import Nav from "@/components/Nav";
import PageHead from "@/components/PageHead";
import BuildShare from "@/components/BuildShare";
import Footer from "@/components/Footer";
import ClickSparks from "@/components/ClickSparks";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `Build Share · ${profile.name}`,
  description: "Share a test APK with clients and testers through a short link and QR code.",
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <Nav home={false} />
      <main>
        <section className="block">
          <div className="wrap">
            <PageHead back eyebrow="Tools · Build Share" title="Build share" lede="Share a test APK with a download link and QR code. Choose when it expires, then send it to your testers." />
            <BuildShare />
          </div>
        </section>
      </main>
      <Footer />
      <ClickSparks />
    </>
  );
}
