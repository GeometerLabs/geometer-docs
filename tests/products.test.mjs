// Guards the product list (src/products.json): the home page, the product switcher and the menu are built from it, so a product needs only
// its entry and its folder. Checks the entries are well formed, every folder and every menu page exists, every page is in a menu, and
// (after a build) the home page lists them all.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { products, sections, sectionOf, sidebar } from "../src/products.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "src/content/docs");
const ACCENTS = ["violet", "copper", "teal", "blue", "ochre", "magenta"];
const css = readFileSync(join(ROOT, "src/styles/geometer.css"), "utf8");
const words = JSON.parse(readFileSync(join(ROOT, "src/data/pages.json"), "utf8"));
/** The source file of a page slug ("agents/guard"), or undefined. */
const pageFile = (slug) => [".md", ".mdx", "/index.md", "/index.mdx"].map((e) => join(DOCS, slug + e)).find(existsSync);

test("the list has the six products in the order of geometer.dev, each well formed and in its own colour", () => {
  assert.deepEqual(products.map((p) => p.id), ["agents", "memory", "trust", "commerce", "markets", "quantum"]);
  assert.deepEqual(products.map((p) => p.accent), ACCENTS);
  for (const p of products) {
    assert.match(p.path, /^[a-z][a-z0-9-]*$/);
    assert.ok(p.name && p.short && p.tagline && p.groups.length, `${p.id}: incomplete`);
    assert.ok(p.tagline.length <= 110, `${p.id}: the one line is too long`);
    assert.ok(p.start.startsWith(`/${p.path}/`), `${p.id}: start page outside its folder`);
    assert.ok(p.accent === "violet" || css.includes(`[data-accent="${p.accent}"]`), `${p.accent} not defined in geometer.css`);
  }
});

test("every product's quick links on the home are pages of its own folder", () => {
  for (const p of products) {
    assert.ok(p.links?.length >= 3 && p.links.length <= 8, `${p.id}: 3 to 8 quick links`);
    for (const l of p.links) {
      assert.ok(l.label && l.href.startsWith(`/${p.path}/`) && l.href.endsWith("/"), `${p.id}: ${l.href}`);
      const slug = l.href.slice(1, -1);
      const generated = p.groups.some((g) => g.autogenerate === slug); // a folder the build fills from the agents repo
      assert.ok(generated || pageFile(slug), `${p.id}: ${l.href} is not a page`);
    }
  }
});

test("every section has a folder with a first page, and every menu page exists", () => {
  for (const p of sections) {
    assert.ok(["index.md", "index.mdx"].some((f) => existsSync(join(DOCS, p.path, f))), `${p.id}: no ${p.path}/index`);
    for (const g of p.groups) for (const item of g.items ?? []) {
      assert.ok(item === p.path || item.startsWith(`${p.path}/`), `${p.id}: ${item} outside the folder`);
      assert.ok(pageFile(item), `${p.id}: menu page ${item} missing`);
    }
  }
});

test("every page is in a menu, so a reader can find it without the search", () => {
  const listed = new Set(sections.flatMap((s) => s.groups.flatMap((g) => g.items ?? [])));
  const folders = sections.flatMap((s) => s.groups.map((g) => g.autogenerate).filter(Boolean));
  const missing = [];
  (function walk(dir, base) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) { if (base || !["hi", "ml", "kn"].includes(e.name)) walk(join(dir, e.name), `${base}${e.name}/`); continue; }
      const slug = `${base}${e.name}`.replace(/(\/?index)?\.mdx?$/, "");
      if (!slug || slug === "404" || listed.has(slug) || folders.some((f) => slug === f || slug.startsWith(`${f}/`))) continue;
      missing.push(slug);
    }
  })(DOCS, "");
  assert.deepEqual(missing, []);
});

test("the menu groups are the agreed ones, in words that name the reader's job", () => {
  const groups = Object.fromEntries(sections.map((s) => [s.id, s.groups.map((g) => g.label)]));
  assert.deepEqual(groups, {
    agents: ["Start here", "Test your agent", "Control what it does", "Connect your tools", "Records and certificates", "Agents for shops",
      "Put it on a server", "Ready-made templates", "Selling guides", "Look things up"],
    memory: ["Start here", "How it works", "Privacy and records"],
    trust: ["Start here", "Three ways to protect data", "Proof for your customers", "Step by step for your tools", "For a security review", "Look things up"],
    commerce: ["Start here", "Records"],
    markets: ["Start here", "Limits, address and brokers", "Strategies and AI", "Records and what it does not do"],
    quantum: ["Start here", "Records"],
    standard: ["Start here"],
    notes: ["Notes"],
  });
});

test("the menu has one top-level group for each section, and a page finds its section", () => {
  assert.deepEqual(sidebar().map((g) => g.label), sections.map((s) => s.short));
  assert.equal(sectionOf("agents/guides/fees")?.id, "agents");
  assert.equal(sectionOf("standard/charter")?.id, "standard");
  assert.equal(sectionOf(""), undefined);
});

test("every generated English page has a plain title and first line in src/data/pages.json, without plan numbers or folder names", () => {
  for (const kind of ["agents/templates", "agents/guides", "trust"]) {
    const dir = join(DOCS, kind);
    if (!existsSync(dir)) continue; // guides and templates are written by the build
    (function walk(d, slug) {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory()) { walk(join(d, e.name), `${slug}/${e.name}`); continue; }
        const page = e.name === "index.md" ? slug : `${slug}/${e.name.replace(/\.md$/, "")}`;
        if (page === "trust/install" || page === "trust/financial-assurance-sidecar") continue; // written by hand, with their own first line
        const w = words[page];
        assert.ok(w?.title && w.description, `${page}: no entry in src/data/pages.json`);
        assert.doesNotMatch(w.title + w.description, /\bW\d|\bT\d\d|[`(]\w+-\w+[`)]/, `${page}: an internal code in the title or the first line`);
        assert.ok(readFileSync(join(d, e.name), "utf8").startsWith(`---\ntitle: ${JSON.stringify(w.title)}\ndescription: ${JSON.stringify(w.description)}\n`), `${page}: does not show its words; run the script that writes it`);
      }
    })(dir, kind);
  }
});

test("the built home page links every product", { skip: !existsSync(join(ROOT, "dist/index.html")) && "needs `npm run build`" }, () => {
  const html = readFileSync(join(ROOT, "dist/index.html"), "utf8");
  const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
  assert.ok(main?.includes('href="https://geometer.dev/blog/"'));
  assert.deepEqual([...main.matchAll(/id="band-([a-z]+)"/g)].map((m) => m[1]), products.map((p) => p.id));
  for (const p of products) {
    assert.match(main, new RegExp(`id="band-${p.id}"[^>]*><a[^>]* href="${p.start}"[^>]*>${p.short}</a>`), `${p.id} missing on the home page`);
    for (const link of p.links) assert.ok(main.includes(`href="${link.href}"`), link.href);
  }
});

test("the Trust, Markets, Memory, Commerce and Quantum pages are reachable in every language (Starlight's fallback), so the language switch never 404s", { skip: !existsSync(join(ROOT, "dist/index.html")) && "needs `npm run build`" }, () => {
  for (const l of ["hi", "ml", "kn"]) for (const s of ["trust", "trust/quickstart", "trust/limits", "markets", "markets/quickstart", "markets/what-it-does-not-do", "memory", "memory/quickstart", "memory/data", "commerce", "commerce/quickstart", "quantum", "quantum/quickstart"])
    assert.ok(existsSync(join(ROOT, "dist", l, s, "index.html")), `/${l}/${s}/ missing`);
});

test("Agents docs never tell readers to run node bundle/geometer.ts", () => {
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
    );
  for (const file of walk(join(DOCS, "agents")).filter((f) => /\.mdx?$/.test(f))) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /node\s+bundle\/geometer\.ts/, file);
  }
  const distAgents = join(ROOT, "dist/agents");
  if (existsSync(distAgents)) {
    for (const file of walk(distAgents).filter((f) => f.endsWith(".html"))) {
      assert.doesNotMatch(readFileSync(file, "utf8"), /node\s+bundle\/geometer\.ts/, file);
    }
  }
});
