// Turns the Geometer Trust guides into the pages docs.geometer.dev/trust/...
// The guides live beside the code, in the public repository GeometerLabs/geometer-privacy. This script is run by hand (`npm run pull:trust`;
// TRUST_DIR says where a copy of that repository is, and defaults to ../geometer-privacy). Its output, src/content/docs/trust/, is read by a
// person and then committed, so a build of this site needs no second repository. Never edit a page there: change the guide, and run this again.
// Every page names the commit that it came from.
//
// Reads   docs/guides/{README,quickstart,vault,...,financial-assurance-sidecar}.md, docs/guides/recipes/*.md and docs/security/limits.md
//         (the public page "what Trust does not protect").
// Writes  src/content/docs/trust/index.md (the README), <name>.md, recipes/<name>.md and limits.md. The page install.md is written by hand
//         and stays as it is.
// Rewrites  links between those pages to /trust/... paths, and links to three security documents to GitHub. A link to a working paper
//           of the maintainers (design records, the list of open work, the plan) becomes plain text. Their numbers, their notes about code
//           versions and their notes about test runs go out; the real limits stay.
// Titles    and the first line under them come from src/data/pages.json, in words for a reader who is new to this.
// Fails (writes nothing) if a working note remains: see scripts/trust-leaks.mjs.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { leaksIn } from "./trust-leaks.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TRUST = resolve(process.env.TRUST_DIR ?? join(ROOT, "../geometer-privacy"));
const GUIDES = join(TRUST, "docs/guides");
const OUT = join(ROOT, "src/content/docs/trust");
if (!existsSync(GUIDES)) { console.error(`No Trust docs at ${GUIDES}. Set TRUST_DIR to a copy of GeometerLabs/geometer-privacy.`); process.exit(1); }
const commit = execFileSync("git", ["-C", TRUST, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();

/** Source path relative to the Trust docs/ folder -> public URL path, or null when the file is not a public page. */
const SOURCES = [
  ["guides/README.md", "index"],
  ...["quickstart", "vault", "sealed-ai", "masked-ai", "proof-and-badge", "api-reference", "errors", "for-ai-assistants", "for-security-teams", "financial-assurance-sidecar"].map((n) => [`guides/${n}.md`, n]),
  ...readdirSync(join(GUIDES, "recipes")).filter((f) => f.endsWith(".md")).sort().map((f) => [`guides/recipes/${f}`, `recipes/${f.replace(/\.md$/, "")}`]),
  ["security/limits.md", "limits"],
];
const urlFor = new Map(SOURCES.map(([src, slug]) => [src, slug === "index" ? "/trust/" : `/trust/${slug}/`]));
const DOCS_ROOT = join(TRUST, "docs");
/** Documents that are not pages here, but that a security reader wants: the link goes to GitHub. */
const ON_GITHUB = new Set(["security/threat-model.md", "security/test-vectors.md", "security/reviews/2026-11-27-adr-0003-0004.md"]);
const GITHUB = "https://github.com/GeometerLabs/geometer-privacy/blob/main/docs/";

/** Wording that belongs to the maintainers, not to readers. Anything these miss is caught by the leak check below. */
function scrub(text) {
  return text
    .replace(/^> Matches the code at [^\n]*\n/gm, "")
    // Notes about what has or has not been tested: the limits that a reader must know are on /trust/limits/.
    .replace(/^> \*\*Status\.\*\*[^\n]*\n/gm, "")
    .replace(/^Status: proposed[^\n]*\n/gm, "")
    .replace(/\s*\((?:see )?\[Deferred(?:\.md)?\]\([^)]*\)[^)]*\)/g, "")
    .replace(/\s*See \[Deferred\]\([^)]*\)(?: D\d+)?\./g, "")
    .replace(/^Every code below is in the code\.[^\n]*\n/gm, "")
    .replace(/ \(ADR(?: \d+)?\)/g, "")
    .replace(/ \(\[ADR \d+\]\([^)]*\)\)/g, "")
    .replace(/^- *\n/gm, "")
    .replace(/\n{3,}/g, "\n\n");
}

/** Rewrite the links of the page whose source is `from` (path relative to docs/). */
function fixLinks(text, from) {
  return text.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (whole, label, href) => {
    if (/^(https?:|mailto:|\/)/.test(href)) return whole;
    if (href.startsWith("#")) return whole;
    const [file, anchor = ""] = href.split(/(?=#)/);
    const target = relative(DOCS_ROOT, resolve(DOCS_ROOT, dirname(from), file)).split("\\").join("/");
    const url = urlFor.get(target);
    if (url) return `[${label}](${url}${anchor})`;
    return ON_GITHUB.has(target) ? `[${label}](${GITHUB}${target}${anchor})` : label; // a working paper: keep the words, drop the link
  });
}

const words = JSON.parse(readFileSync(join(ROOT, "src/data/pages.json"), "utf8"));
const pages = [];
for (const [src, slug] of SOURCES) {
  const raw = readFileSync(join(DOCS_ROOT, src), "utf8");
  const m = raw.match(/^\s*# (.+)\n/);
  if (!m) throw new Error(`${src}: no "# Title" line`);
  const { title = m[1].trim(), description } = words[slug === "index" ? "trust" : `trust/${slug}`] ?? {};
  const lead = description ? `description: ${JSON.stringify(description)}\n` : "";
  const body = fixLinks(scrub(raw.slice(m[0].length)), src).trim();
  const sidebar = slug === "index" ? "sidebar:\n  label: Overview\n" : "";
  const text = `---\ntitle: ${JSON.stringify(title)}\n${lead}${sidebar}---\n\n<!-- Generated by scripts/pull-trust.mjs from the Trust docs at commit ${commit}. Do not edit here: change the guide in geometer-privacy and run \`npm run pull:trust\`. -->\n\n${body}\n`;
  pages.push([slug, text]);
}

// The leak check runs before anything is written.
const problems = pages.flatMap(([slug, text]) => [
  ...leaksIn(text).map((p) => `${slug}: ${p}`),
  ...[...text.matchAll(/\]\((?!https?:|mailto:|#|\/trust\/)([^)]*)\)/g)].map((x) => `${slug}: link left unresolved: ${x[1]}`),
]);
if (problems.length) { console.error(`Private or unresolved content remains; nothing written:\n${problems.join("\n")}`); process.exit(1); }

for (const [slug, text] of pages) { const f = join(OUT, `${slug}.md`); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); }
console.log(`${pages.length} Trust pages written from ${TRUST} at ${commit}`);
