import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `Course · ${profile.name}`,
  description: "Turn your ideas into apps with Flutter and AI. Understand the basics, spot mistakes, and build with confidence. No experience needed. Taught in Khmer. Free for 20 learners.",
};

export default function CoursesPage() {
  return (
    <>
      <Nav home={false} />
      <main>
        <section className="block">
          <div className="wrap">
            <div className="head">
              <p className="eyebrow">Learn together</p>
              <h1>Course</h1>
              <p className="lede">Practical lessons to help you build your first app, one step at a time.</p>
            </div>
            <div className="course-catalog">
              <Link className="course-card" href="/course/flutter-with-ai">
                <div className="course-card-poster">
                  <img src="/logos/ic_flutter.webp" alt="Flutter with AI — free beginner-friendly course taught in Khmer, with 20 class spots" width={1024} height={1280} />
                </div>
                <div className="course-card-content">
                  <div className="course-card-tags"><span>No experience needed</span><span>Taught in Khmer</span><span>FREE for 20 learners</span></div>
                  <h2>Flutter with AI</h2>
                  <p className="course-card-message"><strong>AI CAN WRITE CODE.<br />LEARN TO MAKE IT WORK.</strong></p>
                  <p>AI can build an app, but <strong>you still need to understand what it builds</strong>—to fix errors, change features, and check that it works properly.</p>
                  <p>Learn how to guide AI and understand its code. Turn your ideas into apps with Flutter and AI. Understand the basics, spot mistakes, and build with confidence.</p>
                  <span className="course-card-action">Explore the course <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
