// One-time migration: the nine technical and assurance pieces of geometer.dev's old Journal -> Notes (src/content/docs/notes/<slug>.md).
// Reads public-web's src/data/articles.json and public/journal/ images (read only), writes Markdown with front matter and copies images
// to public/notes/. After this run the Markdown files here are the source of truth, edited by hand or in Pages CMS (.pages.yml).
// Usage: node scripts/migrate-notes.mjs [path to public-web worktree]
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PW = process.argv[2] ?? join(ROOT, "../public-web/.claude/worktrees/site-live");
const NINE = ["what-you-depend-on", "lost-acknowledgements", "exact-call-approval", "different-behavior-and-drift", "reading-an-assessment",
  "reading-a-geometer-certificate", "questions-before-agents-act", "code-scanning-evals-and-action-assurance", "synthetic-refund-retry"];
const articles = JSON.parse(readFileSync(join(PW, "src/data/articles.json"), "utf8"));
const OUT = join(ROOT, "src/content/docs/notes");
mkdirSync(OUT, { recursive: true });

/** Old site paths -> where they live now: other notes and docs pages here, everything else stays on geometer.dev. */
function fix(href) {
  if (/^https?:/.test(href)) return href;
  let m;
  if ((m = href.match(/^\/journal\/([a-z0-9-]+)$/))) return NINE.includes(m[1]) ? `/notes/${m[1]}/` : `https://geometer.dev${href}`;
  if ((m = href.match(/^\/docs\/([a-z0-9-]+)$/))) return `/${m[1]}/`;
  return `https://geometer.dev${href}`;
}
const yaml = (v) => JSON.stringify(v); // JSON is valid YAML: one quoting rule, no surprises with colons or quotes

for (const slug of NINE) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) throw new Error(`no article ${slug}`);
  const fm = ["---", `title: ${yaml(a.title)}`, `description: ${yaml(a.summary)}`, `label: ${a.label}`];
  if (a.topic) fm.push(`topic: ${a.topic}`);
  fm.push(`author: ${yaml(a.author)}`, `published: ${a.published}`, `updated: ${a.updated}`);
  if (a.image) {
    const file = a.image.src.split("/").pop();
    copyFileSync(join(PW, "public/journal", file), join(ROOT, "public/notes", file));
    fm.push("image:", `  src: ${yaml(`/notes/${file}`)}`, `  alt: ${yaml(a.image.alt)}`, `  credit: ${yaml(a.image.credit)}`);
    if (a.image.creditUrl) fm.push(`  creditUrl: ${yaml(a.image.creditUrl)}`);
  }
  const related = a.related.filter((r) => NINE.includes(r));
  if (related.length) fm.push("related:", ...related.map((r) => `  - ${r}`));
  fm.push("sources:", ...a.sources.flatMap((s) => [`  - title: ${yaml(s.title)}`, `    url: ${yaml(fix(s.url))}`]));
  fm.push(a.corrections.length ? "corrections:" : "corrections: []", ...a.corrections.map((c) => `  - ${yaml(c)}`));
  if (a.relatedAssessmentIds.length) fm.push("relatedAssessmentIds:", ...a.relatedAssessmentIds.map((r) => `  - ${yaml(r)}`));
  const e = a.ending;
  fm.push("ending:", `  kind: ${e.kind}`, `  title: ${yaml(e.title)}`, `  text: ${yaml(e.text)}`);
  if (e.code) fm.push(`  code: ${yaml(e.code)}`);
  fm.push(`  href: ${yaml(fix(e.href))}`, `  linkText: ${yaml(e.linkText)}`);
  if (a.formerPath) fm.push(`formerPath: ${yaml(a.formerPath)}`);
  fm.push("---", "");
  // Body: each section is "## heading", its paragraphs, then a bullet list, then the timeline as a numbered list
  // ("**when**: text"), then the closing paragraphs ("after"). Reading order matches what geometer.dev rendered.
  const body = [];
  for (const s of a.sections) {
    body.push(`## ${s.heading}`, "");
    for (const p of s.paragraphs ?? []) body.push(p, "");
    if (s.items) body.push(...s.items.map((t) => `- ${t}`), "");
    if (s.timeline) body.push(...s.timeline.map((t, i) => `${i + 1}. **${t.when}**: ${t.text}`), "");
    for (const p of s.after ?? []) body.push(p, "");
  }
  writeFileSync(join(OUT, `${slug}.md`), fm.join("\n") + body.join("\n").replace(/\n+$/, "\n"));
}
console.log(`${NINE.length} notes -> src/content/docs/notes, images -> public/notes`);
