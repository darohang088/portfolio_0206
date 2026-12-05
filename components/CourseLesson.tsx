import type { ReactNode } from "react";

function inline(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return <a key={i} href={link[2]}>{link[1]}</a>;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  });
}

export function sectionId(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Render our local lesson source as React elements; no raw HTML is evaluated.
function blocks(source: string): ReactNode[] {
  const lines = source.split("\n");
  const result: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const key = i;
    if (line.startsWith("```")) {
      const language = line.slice(3);
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      result.push(<div className="lesson-code" key={key}><span>{language || "Code"}</span><pre tabIndex={0}><code>{code.join("\n")}</code></pre></div>);
    } else if (line.startsWith("### ")) {
      result.push(<h3 key={key}>{inline(line.slice(4))}</h3>); i++;
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        const row = lines[i++].split("|").slice(1, -1).map(c => c.trim());
        if (!row.every(c => /^:?-+:?$/.test(c))) rows.push(row);
      }
      result.push(<div className="lesson-table" key={key} tabIndex={0}><table><thead><tr>{rows[0].map((cell, j) => <th key={j} scope="col">{inline(cell)}</th>)}</tr></thead><tbody>{rows.slice(1).map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{inline(cell)}</td>)}</tr>)}</tbody></table></div>);
    } else if (/^\s*(?:- |\d+\. )/.test(line)) {
      const ordered = /^\d+\./.test(line);
      const items: ReactNode[] = [];
      const pattern = ordered ? /^\d+\. / : /^- /;
      while (i < lines.length && pattern.test(lines[i])) items.push(<li key={i}>{inline(lines[i++].replace(pattern, ""))}</li>);
      result.push(ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>);
    } else if (line.startsWith("> ")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) quote.push(lines[i++].slice(2));
      result.push(<blockquote key={key}>{inline(quote.join(" "))}</blockquote>);
    } else {
      const paragraph: string[] = [lines[i++]];
      while (i < lines.length && lines[i].trim() && !/^(#|```|\||>|- |\d+\. )/.test(lines[i])) paragraph.push(lines[i++]);
      result.push(<p key={key}>{inline(paragraph.join(" "))}</p>);
    }
  }
  return result;
}

export default function CourseLesson({ source }: { source: string }) {
  const sections = source.split(/^## /m).slice(1).map(part => {
    const end = part.indexOf("\n");
    return { title: part.slice(0, end), body: part.slice(end + 1) };
  });
  return (
    <div className="lesson-layout">
      <aside className="lesson-nav" aria-label="Lesson sections">
        <p className="eyebrow">Lesson 01</p>
        <p className="lesson-nav-title">Your first Flutter app</p>
        <nav>{sections.map(section => <a key={section.title} href={`#${sectionId(section.title)}`}>{section.title.startsWith("Lesson 1") ? "Overview & class schedule" : section.title}</a>)}</nav>
      </aside>
      <article className="lesson-document" aria-label="Lesson 1 teaching guide">
        {sections.map(section => section.title.startsWith("Teacher answer key") ? (
          <details key={section.title} id={sectionId(section.title)} className="lesson-section lesson-answer">
            <summary>{section.title}</summary>
            {blocks(section.body)}
          </details>
        ) : (
          <section key={section.title} id={sectionId(section.title)} className="lesson-section">
            <h2>{section.title}</h2>
            {blocks(section.body)}
          </section>
        ))}
      </article>
    </div>
  );
}
