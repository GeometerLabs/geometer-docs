// Pulls the selling guides and the template READMEs out of the open-source Apache-2.0 templates directory
// (`../geometer-packs/templates`, falling back to `../agents`) and writes them as Starlight pages.
// Why: those texts have one owner (its sell guides are rendered from the price list there). This site must never hold a
// hand-copied version that can drift, so every build re-reads them: locally from AGENTS_DIR (default ../geometer-packs/templates
// if present, else ../agents), in CI from the checkout the workflow makes. The output folders are git-ignored; nothing generated is ever committed.
//
// Reads   templates/<domain>/<name>/sell/guide.<lang>.md (en, hi, ml, kn), sell/variants/<variant>.<lang>.md, sell/ask-card.<lang>.md,
//         sell/one-pager.<lang>.html, and templates/<domain>/<name>/README.md and templates/README.md (also supports flat <domain>/<name>/ inside geometer-packs/templates)
// Writes  src/content/docs/agents/guides/<name>/index.md (+ /hi /ml /kn copies under src/content/docs/<lang>/agents/guides/...), agents/guides/<name>-<variant>/,
//         agents/guides/<name>/ask-card/, public/agents/guides/<name>/one-pager.<lang>.html, src/content/docs/agents/templates/<name>/index.md.
// Everything of the Agents product lives under /agents/ (see src/products.json); old un-prefixed addresses are redirected by scripts/make-stubs.mjs.
// Links inside those files are relative to the source templates repo; they are rewritten to the matching page here, or to GitHub for anything else.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_CANDIDATES = [
  resolve(ROOT, "../geometer-packs/templates"),
  resolve(ROOT, "../../geometer-packs/templates"),
  resolve(ROOT, "../agents"),
  resolve(ROOT, "../../agents"),
];
const AGENTS = resolve(
  process.env.AGENTS_DIR ??
    DEFAULT_CANDIDATES.find((p) => existsSync(join(p, "templates/README.md")) || existsSync(join(p, "README.md"))) ??
    DEFAULT_CANDIDATES[0],
);
const HAS_NESTED_TEMPLATES = existsSync(join(AGENTS, "templates"));
const TEMPLATES_ROOT = HAS_NESTED_TEMPLATES ? join(AGENTS, "templates") : AGENTS;
const USING_PACKS =
  AGENTS.replace(/\\/g, "/").endsWith("/geometer-packs/templates") ||
  (!HAS_NESTED_TEMPLATES && existsSync(resolve(AGENTS, "../packs")));
const REPO_ROOT = USING_PACKS ? resolve(AGENTS, "..") : AGENTS;
const DOCS = join(ROOT, "src/content/docs");
const GH_PACKS = "https://github.com/GeometerLabs/geometer-packs";
const GH_SDK = "https://github.com/GeometerLabs/geometer-sdk";
const NON_TEMPLATE_DIRS = new Set(["modules", "prices", "bundle", "go", "scripts", "docs", "tests", ".git", "node_modules"]);
const LANGS = ["en", "hi", "ml", "kn"];
const LANG_NAME = { en: "English", hi: "हिन्दी", ml: "മലയാളം", kn: "ಕನ್ನಡ" };
const prefix = (l) => (l === "en" ? "" : `/${l}`);

if (!existsSync(join(TEMPLATES_ROOT, "README.md"))) {
  console.error(`No templates repository at ${AGENTS} (checked ../geometer-packs/templates, ../../geometer-packs/templates, ../agents, ../../agents). Set AGENTS_DIR to a checkout of GeometerLabs/geometer-packs (templates/).`);
  process.exit(1);
}

// Start clean: a template removed upstream must disappear here too.
for (const d of ["agents/guides", "agents/templates", "hi", "ml", "kn"]) rmSync(join(DOCS, d), { recursive: true, force: true });
rmSync(join(ROOT, "public/agents/guides"), { recursive: true, force: true });

const read = (p) => readFileSync(p, "utf8");
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();
const write = (p, text) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); };
const rel = (p) => relative(AGENTS, p).split("\\").join("/");
const relFromRepo = (p) => relative(REPO_ROOT, p).split("\\").join("/");
const relFromTemplates = (p) => relative(TEMPLATES_ROOT, p).split("\\").join("/");

/** The page slug a template goes by: its folder name (bookings, orders, fees, self-help-group...). */
const templates = [];
for (const d of readdirSync(TEMPLATES_ROOT, { withFileTypes: true }).filter((e) => e.isDirectory())) {
  if (!HAS_NESTED_TEMPLATES && NON_TEMPLATE_DIRS.has(d.name)) continue;
  for (const n of readdirSync(join(TEMPLATES_ROOT, d.name), { withFileTypes: true }).filter((e) => e.isDirectory())) {
    const dir = join(TEMPLATES_ROOT, d.name, n.name);
    if (existsSync(join(dir, "README.md"))) templates.push({ domain: d.name, name: n.name, dir });
  }
}

/** Where a file of the templates repo is shown here (a URL path), or null when it is not a page of this site. */
function pageFor(targetPath, lang) {
  const path = relFromTemplates(targetPath);
  if (path.startsWith("..")) return null;
  if (path === "README.md") return `${prefix(lang)}/agents/templates/`;
  const m = path.match(/^([^/]+)\/([^/]+)\/(README\.md|sell\/(.+))$/);
  if (!m) return null;
  const [, domain, name, , sell] = m;
  if (!HAS_NESTED_TEMPLATES && NON_TEMPLATE_DIRS.has(domain)) return null;
  if (!sell) return `${prefix(lang)}/agents/templates/${name}/`;
  let s;
  if ((s = sell.match(/^guide\.(\w+)\.md$/))) return `${prefix(s[1])}/agents/guides/${name}/`;
  if ((s = sell.match(/^ask-card\.(\w+)\.md$/))) return `${prefix(s[1])}/agents/guides/${name}/ask-card/`;
  if ((s = sell.match(/^one-pager\.(\w+)\.html$/))) return `/agents/guides/${name}/one-pager.${s[1]}.html`;
  if ((s = sell.match(/^variants\/(.+)\.(\w+)\.md$/))) return `${prefix(s[2])}/agents/guides/${name}-${s[1]}/`;
  return null;
}

/** Maps legacy GeometerLabs/agents paths that moved to GeometerLabs/geometer-sdk. */
function sdkTargetFor(repoRel) {
  const clean = repoRel.replace(/\/+$/, "");
  const trailingSlash = repoRel.endsWith("/");
  let mapped = null;
  if (clean === "companies" || clean.startsWith("companies/")) mapped = clean.replace(/^companies/, "openapi-guard");
  else if (clean === "plugin" || clean.startsWith("plugin/")) mapped = clean.replace(/^plugin/, "ide-plugin");
  else if (clean === "sdk" || clean.startsWith("sdk/")) mapped = clean.replace(/^sdk/, "agent-sdk");
  else if (clean === "examples" || clean.startsWith("examples/")) mapped = clean;
  else if (clean === "specs" || clean.startsWith("specs/")) mapped = clean;
  else if (clean === "LIMITS.md") mapped = "docs/LIMITS.md";
  else if (clean === "install.sh") mapped = "scripts/install.sh";
  if (!mapped) return null;
  const kind = trailingSlash || !mapped.includes(".") ? "tree" : "blob";
  return `${GH_SDK}/${kind}/main/${mapped}`;
}

/** Rewrite the relative links of a file at source-path `from` (a repo-relative path) and normalize CLI examples to the installed `geometer` command. */
function fixLinks(text, from, lang) {
  return text
    .replace(/\bnode bundle\/geometer\.ts\b/g, "geometer")
    .replace(/\]\(([^)\s]+)\)/g, (whole, href) => {
    if (/^(https?:|mailto:|#|\/)/.test(href)) return whole;
    const [file, anchor = ""] = href.split(/(?=#)/);
    const target = resolve(AGENTS, dirname(from), file);
    const page = pageFor(target, lang);
    if (page) return `](${page}${anchor})`;
    const repoRel = relFromRepo(target);
    if (repoRel.startsWith("..")) return whole;
    if (USING_PACKS) {
      if (existsSync(target)) return `](${GH_PACKS}/${isDir(target) ? "tree" : "blob"}/main/${repoRel}${anchor})`;
      const inTemplates = join(AGENTS, repoRel);
      if (existsSync(inTemplates)) return `](${GH_PACKS}/${isDir(inTemplates) ? "tree" : "blob"}/main/templates/${repoRel}${anchor})`;
      const sdkUrl = sdkTargetFor(repoRel);
      if (sdkUrl) return `](${sdkUrl}${anchor})`;
      return `](${GH_PACKS}/blob/main/${repoRel}${anchor})`;
    }
    const sdkUrl = sdkTargetFor(repoRel);
    if (sdkUrl) return `](${sdkUrl}${anchor})`;
    const kind = isDir(target) ? "tree" : "blob";
    const packsRel = /^(?:bundle|modules|prices|go)(?:\/|$)/.test(repoRel) ? `templates/${repoRel}` : repoRel;
    return `](${GH_PACKS}/${kind}/main/${packsRel}${anchor})`;
  });
}

/** Split off the first "# Title" line: Starlight shows the front-matter title as the page's h1. */
function titled(text) {
  const m = text.match(/^\s*# (.+)\n/);
  return m ? { title: m[1].trim(), body: text.slice(m[0].length) } : { title: "Untitled", body: text };
}
const page = (title, body, extra = "") => `---\ntitle: ${JSON.stringify(title)}\n${extra}---\n\n${body.trim()}\n`;

let guides = 0, readmes = 0;
const listing = []; // for the guides and templates index pages
for (const t of templates) {
  const readme = join(t.dir, "README.md");
  const src = titled(read(readme));
  write(join(DOCS, "agents/templates", t.name, "index.md"), page(src.title, fixLinks(src.body, rel(readme), "en"),
    `description: ${JSON.stringify(`The ${t.name} agent template: what it does and how it is built. Read from the public geometer-packs repository.`)}\n`));
  readmes++;
  const sell = join(t.dir, "sell");
  if (!isDir(sell)) { listing.push({ ...t, title: src.title, langs: [] }); continue; }
  const langs = [];
  for (const lang of LANGS) {
    const files = [
      [`guide.${lang}.md`, `agents/guides/${t.name}`],
      [`ask-card.${lang}.md`, `agents/guides/${t.name}/ask-card`],
    ];
    if (isDir(join(sell, "variants"))) {
      for (const f of readdirSync(join(sell, "variants"))) {
        const m = f.match(new RegExp(`^(.+)\\.${lang}\\.md$`));
        if (m) files.push([`variants/${f}`, `agents/guides/${t.name}-${m[1]}`]);
      }
    }
    for (const [f, dest] of files) {
      const p = join(sell, f);
      if (!existsSync(p)) continue;
      const g = titled(read(p).replace(/<!--[\s\S]*?-->/g, ""));
      const dir = join(DOCS, lang === "en" ? "" : lang, dest);
      write(join(dir, "index.md"), page(g.title, fixLinks(g.body, rel(p), lang), `description: ${JSON.stringify(`${g.title} (${LANG_NAME[lang]})`)}\n`));
      if (f === `guide.${lang}.md`) { langs.push(lang); guides++; }
    }
    const op = join(sell, `one-pager.${lang}.html`);
    if (existsSync(op)) { mkdirSync(join(ROOT, "public/agents/guides", t.name), { recursive: true }); copyFileSync(op, join(ROOT, "public/agents/guides", t.name, `one-pager.${lang}.html`)); }
  }
  listing.push({ ...t, title: src.title, langs });
}

// Index pages written here (the upstream repo has no single page for them).
const rows = listing.filter((x) => x.langs.length).map((x) =>
  `- [${x.title}](/agents/guides/${x.name}/): ${x.langs.map((l) => `[${LANG_NAME[l]}](${prefix(l)}/agents/guides/${x.name}/)`).join(", ")}`);
write(join(DOCS, "agents/guides/index.md"), page("Selling guides",
  `One guide for each agent template, for local Operators and builders who pitch it to a shop. Each exists in English, Hindi, Malayalam and Kannada: use the language the shop owner speaks. Use the language switch in the header, or pick one below. Print a guide from your browser: the print view drops the menus.\n\n${rows.join("\n")}\n`,
  `description: "How to pitch and sell each agent template to a local shop, in English, Hindi, Malayalam and Kannada."\n`));
const tIndexPath = join(TEMPLATES_ROOT, "README.md");
const tIndex = titled(read(tIndexPath));
write(join(DOCS, "agents/templates/index.md"), page("Agent templates", fixLinks(tIndex.body, rel(tIndexPath), "en"),
  `description: "The 16 open-source Apache-2.0 agent templates in geometer-packs/templates, read at build time."\n`));
console.log(`Pulled ${guides} guides and ${readmes} template READMEs from ${AGENTS}`);
