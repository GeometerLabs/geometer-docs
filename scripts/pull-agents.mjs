// Pulls the selling guides and the template READMEs out of the public agents repository and writes them as Starlight pages.
// Why: those texts have one owner, the agents repo (its sell guides are rendered from the price list there). This site must never hold a
// hand-copied version that can drift, so every build re-reads them: locally from AGENTS_DIR (default ../agents), in CI from the checkout
// the workflow makes. The output folders are git-ignored; nothing generated is ever committed.
//
// Reads   templates/<domain>/<name>/sell/guide.<lang>.md (en, hi, ml, kn), sell/variants/<variant>.<lang>.md, sell/ask-card.<lang>.md,
//         sell/one-pager.<lang>.html, and templates/<domain>/<name>/README.md and templates/README.md
// Writes  src/content/docs/agents/guides/<name>/index.md (+ /hi /ml /kn copies under src/content/docs/<lang>/agents/guides/...), agents/guides/<name>-<variant>/,
//         agents/guides/<name>/ask-card/, public/agents/guides/<name>/one-pager.<lang>.html, src/content/docs/agents/templates/<name>/index.md.
// Everything of the Agents product lives under /agents/ (see src/products.json); old un-prefixed addresses are redirected by scripts/make-stubs.mjs.
// Links inside those files are relative to the agents repo; they are rewritten to the matching page here, or to GitHub for anything else.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const AGENTS = resolve(process.env.AGENTS_DIR ?? join(ROOT, "../agents"));
const DOCS = join(ROOT, "src/content/docs");
const GH = "https://github.com/GeometerLabs/agents";
const LANGS = ["en", "hi", "ml", "kn"];
const LANG_NAME = { en: "English", hi: "हिन्दी", ml: "മലയാളം", kn: "ಕನ್ನಡ" };
const prefix = (l) => (l === "en" ? "" : `/${l}`);

if (!existsSync(join(AGENTS, "templates"))) {
  console.error(`No agents repository at ${AGENTS}. Set AGENTS_DIR to a checkout of GeometerLabs/agents.`);
  process.exit(1);
}

// Start clean: a template removed upstream must disappear here too.
for (const d of ["agents/guides", "agents/templates", "hi", "ml", "kn"]) rmSync(join(DOCS, d), { recursive: true, force: true });
rmSync(join(ROOT, "public/agents/guides"), { recursive: true, force: true });

const read = (p) => readFileSync(p, "utf8");
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();
const write = (p, text) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); };
const rel = (p) => relative(AGENTS, p).split("\\").join("/");

/** The page slug a template goes by: its folder name (bookings, orders, fees, self-help-group...). */
const templates = [];
for (const d of readdirSync(join(AGENTS, "templates"), { withFileTypes: true }).filter((e) => e.isDirectory())) {
  for (const n of readdirSync(join(AGENTS, "templates", d.name), { withFileTypes: true }).filter((e) => e.isDirectory())) {
    const dir = join(AGENTS, "templates", d.name, n.name);
    if (existsSync(join(dir, "README.md"))) templates.push({ domain: d.name, name: n.name, dir });
  }
}

/** Where a file of the agents repo is shown here (a URL path), or null when it is not a page of this site. */
function pageFor(path, lang) {
  const m = path.match(/^templates\/[^/]+\/([^/]+)\/(README\.md|sell\/(.+))$/);
  if (path === "templates/README.md") return `${prefix(lang)}/agents/templates/`;
  if (!m) return null;
  const [, name, , sell] = m;
  if (!sell) return `${prefix(lang)}/agents/templates/${name}/`;
  let s;
  if ((s = sell.match(/^guide\.(\w+)\.md$/))) return `${prefix(s[1])}/agents/guides/${name}/`;
  if ((s = sell.match(/^ask-card\.(\w+)\.md$/))) return `${prefix(s[1])}/agents/guides/${name}/ask-card/`;
  if ((s = sell.match(/^one-pager\.(\w+)\.html$/))) return `/agents/guides/${name}/one-pager.${s[1]}.html`;
  if ((s = sell.match(/^variants\/(.+)\.(\w+)\.md$/))) return `${prefix(s[2])}/agents/guides/${name}-${s[1]}/`;
  return null;
}

/** Rewrite the relative links of a file at agents-path `from` (a repo-relative path) and normalize CLI examples to the installed `geometer` command. */
function fixLinks(text, from, lang) {
  return text
    .replace(/\bnode bundle\/geometer\.ts\b/g, "geometer")
    .replace(/\]\(([^)\s]+)\)/g, (whole, href) => {
    if (/^(https?:|mailto:|#|\/)/.test(href)) return whole;
    const [file, anchor = ""] = href.split(/(?=#)/);
    const target = resolve(AGENTS, dirname(from), file);
    const r = rel(target);
    if (r.startsWith("..")) return whole;
    const page = pageFor(r, lang);
    if (page) return `](${page}${anchor})`;
    return `](${GH}/${isDir(target) ? "tree" : "blob"}/main/${r}${anchor})`;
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
    `description: ${JSON.stringify(`The ${t.name} agent template: what it does and how it is built. Read from the public agents repository.`)}\n`));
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
const tIndex = titled(read(join(AGENTS, "templates/README.md")));
write(join(DOCS, "agents/templates/index.md"), page("Agent templates", fixLinks(tIndex.body, "templates/README.md", "en"),
  `description: "The agent templates in the public agents repository, read from it at build time."\n`));
console.log(`Pulled ${guides} guides and ${readmes} template READMEs from ${AGENTS}`);
