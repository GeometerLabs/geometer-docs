// Turns the Geometer Trust guides into public pages of docs.geometer.dev (/trust/...).
// Why a sync script and committed output: the Trust repository is private, so CI cannot read it. This script is run by hand
// (`npm run pull:trust`, TRUST_DIR defaults to ../trust) and its output, src/content/docs/trust/, is committed after review.
// Single source stays the Trust repo; every generated page says so and names the commit it came from. Never edit a page there.
//
// Reads   docs/guides/{README,quickstart,vault,sealed-ai,masked-ai,proof-and-badge,api-reference,errors,for-ai-assistants,for-security-teams}.md,
//         docs/guides/recipes/*.md and docs/security/limits.md (the public "what Trust does not protect" page).
// Writes  src/content/docs/trust/index.md (the README), <name>.md, recipes/<name>.md, limits.md
// Rewrites  links between those pages to /trust/... paths; any link into the private repo (ADRs, plan, Deferred, threat model, sdk) becomes
//           plain text or is dropped; internal vocabulary (ADR numbers, Deferred ids, code-revision notes) and status notes about testing ("not yet run live", "tested against a fake server") are removed; real limits stay.
// Titles    and the first line under them come from src/data/pages.json, in words for a reader who is new to this.
// Fails (writes nothing) if any private marker remains: see scripts/trust-leaks.mjs.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { leaksIn } from "./trust-leaks.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TRUST = resolve(process.env.TRUST_DIR ?? join(ROOT, "../trust"));
const GUIDES = join(TRUST, "docs/guides");
const OUT = join(ROOT, "src/content/docs/trust");
if (!existsSync(GUIDES)) { console.error(`No Trust docs at ${GUIDES}. Set TRUST_DIR to a checkout of the Trust repository.`); process.exit(1); }
const commit = execFileSync("git", ["-C", TRUST, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim();

/** Source path relative to the Trust docs/ folder -> public URL path, or null when the file is not a public page. */
const SOURCES = [
  ["guides/README.md", "index"],
  ...["quickstart", "vault", "sealed-ai", "masked-ai", "proof-and-badge", "api-reference", "errors", "for-ai-assistants", "for-security-teams"].map((n) => [`guides/${n}.md`, n]),
  ...readdirSync(join(GUIDES, "recipes")).filter((f) => f.endsWith(".md")).sort().map((f) => [`guides/recipes/${f}`, `recipes/${f.replace(/\.md$/, "")}`]),
  ["security/limits.md", "limits"],
];
const urlFor = new Map(SOURCES.map(([src, slug]) => [src, slug === "index" ? "/trust/" : `/trust/${slug}/`]));
const DOCS_ROOT = join(TRUST, "docs");

/** Wording that belongs to the maintainers, not to readers. Anything these miss is caught by the leak check below. */
function scrub(text) {
  return text
    .replace(/^> Matches the code at [^\n]*\n/gm, "")
    // Status notes about what has or has not been tested: public pages are confident; the honest limits live on /trust/limits/.
    .replace(/^> \*\*Status\.\*\*[^\n]*\n/gm, "")
    .replace(/ Sealed AI has been tested against a local fake server and real evidence, not yet a live Tinfoil chat(?: \(\[Deferred[^\n]*?\))?\./g, "")
    .replace(/^Status: proposed[^\n]*\n/gm, "")
    .replace(/ The reasons behind each line are in the \[threat model\]\([^)]*\) and the ADRs\./, "")
    .replace(/ Every guide and every receipt points here\./, " Every guide points here.")
    .replace(/\s*\((?:see )?\[Deferred(?:\.md)?\]\([^)]*\)[^)]*\)/g, "")
    .replace(/\s*See \[Deferred\]\([^)]*\)(?: D\d+)?\./g, "")
    .replace(/ Vault was built to \[ADR[^\n]*/g, "")
    .replace(/ \(ADR(?: \d+)?\)/g, "")
    .replace(/ \(\[ADR \d+\]\([^)]*\)\)/g, "")
    .replace(/ Whether the evidence checker (?:should be|becomes) public is an (?:open )?owner question\.?/g, "")
    .replace(/ A second provider needs the owner's decision\./g, "")
    .replace(/\bfrom the ADRs\b/g, "from the published formats")
    .replace(/ are listed in \[test-vectors\.md\]\([^)]*\), together with /g, " are published, together with ")
    .replace(/ The exact list is in the \[verifier README\]\([^)]*\) and /g, " The exact list is in ")
    .replace(/`sdk\/AGENTS\.md` and `sdk\/llms\.txt`/g, "`AGENTS.md` and `llms.txt`")
    .replace(/^Every code below is in the code\.[^\n]*\n/gm, "")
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
    return url ? `[${label}](${url}${anchor})` : label; // not a public page: keep the words, drop the link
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
  const text = `---\ntitle: ${JSON.stringify(title)}\n${lead}${sidebar}---\n\n<!-- Generated by scripts/pull-trust.mjs from the Trust docs at commit ${commit}. Do not edit here: change the source and run \`npm run pull:trust\`. -->\n\n${body}\n`;
  pages.push([slug, text]);
}

// The leak check runs before anything is written.
const problems = pages.flatMap(([slug, text]) => [
  ...leaksIn(text).map((p) => `${slug}: ${p}`),
  ...[...text.matchAll(/\]\((?!https?:|mailto:|#|\/trust\/)([^)]*)\)/g)].map((x) => `${slug}: link left unresolved: ${x[1]}`),
]);
if (problems.length) { console.error(`Private or unresolved content remains; nothing written:\n${problems.join("\n")}`); process.exit(1); }

rmSync(OUT, { recursive: true, force: true });
for (const [slug, text] of pages) { const f = join(OUT, `${slug}.md`); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); }
console.log(`${pages.length} Trust pages written from ${TRUST} at ${commit}`);
