// Writes redirects.json: every old geometer.dev/docs/<slug> page mapped to its page here, for the website's later redirects.
// The old slugs come from public-web's src/data/docs.json (the pages the site serves today); the new path is the same slug under
// /agents/ on docs.geometer.dev. scripts/check-redirects.mjs then confirms each target exists in the built site.
// Usage: node scripts/make-redirects.mjs [path to public-web docs.json]
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.argv[2] ?? join(ROOT, "../public-web/.claude/worktrees/site-live/src/data/docs.json");
const slugs = JSON.parse(readFileSync(SRC, "utf8")).pages.map((p) => p.slug);
// The nine technical Journal pieces now live here as Notes (the other pieces moved to the Streetlist Journal).
const NOTES = ["what-you-depend-on", "lost-acknowledgements", "exact-call-approval", "different-behavior-and-drift", "reading-an-assessment",
  "reading-a-geometer-certificate", "questions-before-agents-act", "code-scanning-evals-and-action-assurance", "synthetic-refund-retry"];
const redirects = [
  { from: "/docs", to: "https://docs.geometer.dev/agents/" },
  ...slugs.map((s) => ({ from: `/docs/${s}`, to: `https://docs.geometer.dev/agents/${s}/` })),
  ...NOTES.map((s) => ({ from: `/journal/${s}`, to: `https://docs.geometer.dev/notes/${s}/` })),
];
writeFileSync(join(ROOT, "redirects.json"), JSON.stringify({ about: "Old geometer.dev paths and where they live now (status 301). Anchors (#id) are kept as they are: heading ids were carried over.", redirects }, null, 2) + "\n");
console.log(`${redirects.length} redirects`);
