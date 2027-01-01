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
// Titles and first lines come from src/data/pages.json, in words for a reader who is new to this: the headings in that repository name
// internal folders and plan numbers. The two list pages are written here from the same file.
// The README of a large template is a working document for engineers (tests, folders, open points). For such a template this site has a short page of its
// own in src/data/templates/<name>.md, for the person who sets it up, and it links to the README. A template without such a file shows its README.
// A template that is only a plan (its README opens with "Status: a spec") gets no page: the list names it with a link to GitHub, and scripts/make-stubs.mjs
// sends its old address to the list.
// Everything of the Agents product lives under /agents/ (see src/products.json); old un-prefixed addresses are redirected by scripts/make-stubs.mjs.
// Links inside those files are relative to the source templates repo; they are rewritten to the matching page here, or to GitHub for anything else.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_CANDIDATES = [
  resolve(ROOT, "../geometer-packs"),
  resolve(ROOT, "../../geometer-packs"),
  resolve(ROOT, "../geometer-packs/templates"),
  resolve(ROOT, "../agents"),
  resolve(ROOT, "../archived/agents"),
];
const AGENTS = resolve(
  process.env.AGENTS_DIR ??
    DEFAULT_CANDIDATES.find((p) => existsSync(join(p, "templates/README.md")) || existsSync(join(p, "README.md"))) ??
    DEFAULT_CANDIDATES[0],
);
const HAS_NESTED_TEMPLATES = existsSync(join(AGENTS, "templates"));
const TEMPLATES_ROOT = HAS_NESTED_TEMPLATES ? join(AGENTS, "templates") : AGENTS;
const USING_PACKS =
  existsSync(join(AGENTS, "packs")) ||
  AGENTS.replace(/\\/g, "/").endsWith("/geometer-packs/templates") ||
  (!HAS_NESTED_TEMPLATES && existsSync(resolve(AGENTS, "../packs")));
const REPO_ROOT = !HAS_NESTED_TEMPLATES && USING_PACKS ? resolve(AGENTS, "..") : AGENTS;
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
const words = JSON.parse(read(join(ROOT, "src/data/pages.json")));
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

/** Where a file of the templates repo is shown here (a URL path), or null when it is not a page of this site. With an `anchor`, a README whose template
 *  has a page of its own here (src/data/templates) is not shown either: that page has other sections, so the link goes to the README on GitHub. */
function pageFor(targetPath, lang, anchor = "") {
  const path = relFromTemplates(targetPath);
  if (path.startsWith("..")) return null;
  if (path === "README.md") return `${prefix(lang)}/agents/templates/`;
  const m = path.match(/^([^/]+)\/([^/]+)\/(README\.md|sell\/(.+))$/);
  if (!m) return null;
  const [, domain, name, , sell] = m;
  if (!HAS_NESTED_TEMPLATES && NON_TEMPLATE_DIRS.has(domain)) return null;
  if (!sell) return anchor && existsSync(join(ROOT, "src/data/templates", `${name}.md`)) ? null : `${prefix(lang)}/agents/templates/${name}/`;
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
    const page = pageFor(target, lang, anchor);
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
    return `](${GH_PACKS}/${kind}/main/${repoRel}${anchor})`;
  });
}

/** Split off the first "# Title" line: Starlight shows the front-matter title as the page's h1. */
function titled(text) {
  const m = text.match(/^\s*# (.+)\n/);
  return m ? { title: m[1].trim(), body: text.slice(m[0].length) } : { title: "Untitled", body: text };
}
/** Where a visitor reads what a template does for a place: the pages of its helpers on Streetlist (one template can be several helpers), from the list of helpers in the
 *  templates repository. The refund desk is for support teams, so its page is on the Agents site. */
const HELPERS = existsSync(join(TEMPLATES_ROOT, "helpers.json")) ? JSON.parse(read(join(TEMPLATES_ROOT, "helpers.json"))).helpers : [];
const whatItDoes = (folder) => {
  const own = HELPERS.filter((h) => h.folder === folder);
  if (own.some((h) => h.page !== "streetlist")) return "What it does for a support team is on [the Agents site](https://agents.geometer.dev/workflows/refunds/).";
  if (!own.length) return "The ready-made helpers are on [Streetlist](https://streetlist.in/helpers).";
  return `What it does for a place is on Streetlist: ${own.map((h) => `[${h.name}](https://streetlist.in/helpers/${h.id})`).join(", ")}.`;
};
/** True for a template that is only a plan: its README says so in its first line. */
const isPlan = (body) => /^\s*> \*\*Status: a spec/.test(body);
/** Every template page opens the same way: whom it is for, and where its everyday page is. */
const opening = (folder) => `This page is for the person who sets the helper up. ${whatItDoes(folder)}`;
/** The short page of a large template (src/data/templates/<name>.md), with the link to the engineers' notes at its end. */
const shortPage = (text, folder) =>
  `${opening(folder)}\n\n${text.trim()}\n\n## For engineers {#engineers}\n\nThe code, the tests and the working notes are [on GitHub](${GH_PACKS}/tree/main/templates/${folder}).`;
/** Words instead of the names of that repository's working files, and instead of its name for the test service. */
const inWords = (text) => text
  .replaceAll("[Deferred.md](", "[a list on GitHub](")
  .replaceAll("[Explanation.md](", "[the notes on GitHub](")
  .replaceAll("a stand-in WhatsApp", "a test service in place of WhatsApp");
/** A template's README for a reader of these docs: without the plan numbers of that repository ("item 11d", "decision 65", "B46") and its
 *  internal class ("Market: ..."). */
const forReaders = (body, folder) => {
  const text = inWords(body)
    .replace(/^\s*Market: [^\n]*?(?: — \*\*(\w)([^\n]*))?\n/, (_, first, rest) => (first ? `**${first.toUpperCase()}${rest}\n` : ""))
    .replace(/^\s*Decision \d+ \([^)]*\): (\w)/, (_, first) => first.toUpperCase())
    .replace(/^(#+ .*)$/gm, (h) => h.replace(/ \((?:item|decision) \d+\w?\)|(?:, \d+ \w+ \d{4})?, decision \d+(?=\))| \(B\d+\)/g, ""));
  return `${opening(folder)}\n\n${text.trim()}`;
};
/** A selling guide for a reader of these docs: the words of a chat are shown as text (the "message" blocks in astro.config.mjs). A translated
 *  guide opens with a note that nobody has checked it yet; the first two lines say that, and the details behind them are folded. */
const STILL_OPEN = { hi: "अभी क्या जाँचना बाकी है", ml: "ഇനി പരിശോധിക്കാനുള്ളത്", kn: "ಇನ್ನೂ ಪರಿಶೀಲಿಸಬೇಕಾದದ್ದು" };
const forOperators = (body, lang) => inWords(body)
  .replace(/^(\s*)```text$/gm, "$1```message")
  .replace(/^\s*((?:> [^\n]*\n){2})((?:> [^\n]*\n)+)/, (whole, first, rest) =>
    /Machine-written/.test(first) ? `${first}\n<details><summary>${STILL_OPEN[lang]}</summary>\n\n${rest.replace(/^> /gm, "")}\n</details>\n` : whole);
const page = (title, body, description, extra = "") => `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n${extra}---\n\n${body.trim()}\n`;

let guides = 0, pages = 0;
const listing = []; // for the guides and templates index pages
const plans = []; // the folders of the templates that are only planned
for (const t of templates) {
  const readme = join(t.dir, "README.md");
  const src = titled(read(readme));
  if (isPlan(src.body)) { plans.push(t); continue; }
  const own = words[`agents/templates/${t.name}`];
  const folder = relFromTemplates(t.dir);
  const short = join(ROOT, "src/data/templates", `${t.name}.md`);
  const body = existsSync(short) ? shortPage(read(short), folder) : fixLinks(forReaders(src.body, folder), rel(readme), "en");
  write(join(DOCS, "agents/templates", t.name, "index.md"), page(own?.title ?? src.title, body,
    own?.description ?? `What the ${t.name} agent does and how it is built.`));
  pages++;
  const sell = join(t.dir, "sell");
  if (!isDir(sell)) { listing.push({ ...t, langs: [] }); continue; }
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
      const plain = lang === "en" ? words[dest] : undefined; // the other languages keep the title of their translation
      write(join(dir, "index.md"), page(plain?.title ?? g.title, fixLinks(forOperators(g.body, lang), rel(p), lang), plain?.description ?? `${g.title} (${LANG_NAME[lang]})`));
      if (f === `guide.${lang}.md`) { langs.push(lang); guides++; }
    }
    const op = join(sell, `one-pager.${lang}.html`);
    if (existsSync(op)) { mkdirSync(join(ROOT, "public/agents/guides", t.name), { recursive: true }); copyFileSync(op, join(ROOT, "public/agents/guides", t.name, `one-pager.${lang}.html`)); }
  }
  listing.push({ ...t, langs });
}

// The two list pages. pages.json holds the order, the groups and the words, so both lists read the same way.
const listed = (kind) => Object.entries(words).filter(([k]) => k.startsWith(`agents/${kind}/`)).map(([k, w]) => ({ ...w, name: k.slice(`agents/${kind}/`.length) }));
const langsOf = (name) => listing.find((x) => x.name === name)?.langs ?? [];
const guideRows = listed("guides").filter((g) => langsOf(g.name).length).map((g) =>
  `| **[${g.title}](/agents/guides/${g.name}/)** | ${g.description} | ${langsOf(g.name).map((l) => `[${LANG_NAME[l]}](${prefix(l)}/agents/guides/${g.name}/)`).join(", ")} |`);
write(join(DOCS, "agents/guides/index.md"), page(words["agents/guides"].title,
  `An **Operator** is the person who sets up a helper and looks after it, for their own place or for other people's. Each guide goes with you to one kind of place. It has the words to use, a short demonstration and the steps to set it up. The helpers themselves are on [Streetlist](https://streetlist.in/helpers).\n\nRead a guide in the language that the owner speaks. To take it with you, print it from your browser. The menus are left out on paper.\n\n## Choose a guide\n\n| Guide | What it is for | Languages |\n| --- | --- | --- |\n${guideRows.join("\n")}\n`,
  words["agents/guides"].description));

const names = new Set(listing.map((t) => t.name));
const shown = listed("templates").filter((t) => names.has(t.name));
const groups = [...new Set(shown.map((t) => t.group))];
const section = (group) => `## ${group}\n\n| Helper | What it does |\n| --- | --- |\n${shown.filter((t) => t.group === group).map((t) => `| **[${t.title}](/agents/templates/${t.name}/)** | ${t.description} |`).join("\n")}\n`;
write(join(DOCS, "agents/templates/index.md"), page(words["agents/templates"].title,
  `A helper is an agent that is already built for one job. You change its settings, not its code: the prices, the opening hours, and what needs the owner's approval. It works inside those settings and writes down what it did.\n\nThe pages below are for the person who sets a helper up. To see what one does for a place, open [the helpers on Streetlist](https://streetlist.in/helpers). Two more helpers have pages of their own: [the credit book](/agents/credit-book/) and [keep one for me](/agents/keep-one-for-me/).\n\n${groups.map(section).join("\n")}\n## Build one yourself\n\nThe code is on [GitHub](${GH_PACKS}/tree/main/templates) under the Apache-2.0 licence, so you may change it and use it. [Ready-made helpers and your own agents](/agents/agent-templates/) says where to start.\n${plans.length ? `\n## Plans that you can comment on\n\nThese are written plans, not working helpers: ${plans.map((t) => `[${words[`agents/templates/${t.name}`]?.title ?? t.name}](${GH_PACKS}/tree/main/templates/${relFromTemplates(t.dir)})`).join(", ")}. If your group wants one of them, write to [hello@geometer.dev](mailto:hello@geometer.dev).\n` : ""}`,
  words["agents/templates"].description));
for (const t of templates) if (!words[`agents/templates/${t.name}`]) console.warn(`No plain title for the ${t.name} template in src/data/pages.json: it is missing from the list.`);
console.log(`Pulled ${guides} guides and ${pages} template pages from ${AGENTS}; ${plans.length} plans are only named in the list`);
