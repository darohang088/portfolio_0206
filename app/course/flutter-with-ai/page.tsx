import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import CourseLesson from "@/components/CourseLesson";
import CourseApply from "@/components/CourseApply";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `Flutter with AI · ${profile.name}`,
  description: "Learn Dart and Flutter step by step with AI: understand, build, debug, review and practice.",
};

export default function CoursePage() {
  const lesson = readFileSync(join(process.cwd(), "course-materials/flutter-with-ai-lesson-01.md"), "utf8");
  return (
    <>
      <Nav home={false} />
      <main>
        <section className="block">
          <div className="wrap">
            <a className="back-link" href="/course">← All courses</a>
            <div className="head">
              <p className="eyebrow">Course</p>
              <h1>Flutter with AI</h1>
              <p className="lede">Lesson 1 · Installation, your first app, and learning with AI. Follow along, explain each change, and practice together.</p>
            </div>
            <CourseApply />
            <CourseLesson source={lesson} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
