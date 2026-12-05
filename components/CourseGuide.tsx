"use client";

import { useState } from "react";

const steps = [
  { title: "Understand", prompt: "Explain this Flutter concept in simple words with a small example." },
  { title: "Build", prompt: "Guide me through building this feature step by step. Explain each change." },
  { title: "Debug", prompt: "Here is my code and error message. Explain the cause and the smallest fix." },
  { title: "Review", prompt: "Review my code for bugs, readability, and unnecessary complexity." },
  { title: "Practice", prompt: "Give me a similar exercise. Let me try before showing the solution." },
];

const starterPrompt = "Act as my Flutter tutor. Teach me Dart and Flutter step by step, starting with installation. Give me one lesson at a time, explain the code simply, and finish each lesson with a small exercise. Help me understand every change before moving forward.";

export default function CourseGuide() {
  const [copyStatus, setCopyStatus] = useState("");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(starterPrompt);
      setCopyStatus("Prompt copied. Paste it into your AI chat to begin.");
    } catch {
      setCopyStatus("Select the prompt above and copy it manually.");
    }
  }

  return (
    <div className="course-guide">
      <section aria-labelledby="course-workflow-title">
        <h2 id="course-workflow-title">How to use AI in every lesson</h2>
        <ol className="course-workflow">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="course-step" aria-hidden="true">0{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>“{step.prompt}”</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="course-starter" aria-labelledby="course-starter-title">
        <p className="eyebrow">Your first step</p>
        <h2 id="course-starter-title">Start with this AI prompt</h2>
        <blockquote>{starterPrompt}</blockquote>
        <button className="btn btn-gold" type="button" onClick={copyPrompt}>Copy starter prompt</button>
        <p className="course-copy-status" role="status">{copyStatus}</p>
      </section>
    </div>
  );
}
