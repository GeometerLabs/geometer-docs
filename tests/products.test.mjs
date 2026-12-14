// Guards the product list (src/products.json): the landing page and the sidebar are built from it, so a product needs only its entry and
// its folder. Checks the entries are well formed, every folder and every sidebar page exists, and (after a build) the landing lists them all.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { products, homeProducts, productSidebar } from "../src/products.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "src/content/docs");
const ACCENTS = ["violet", "blue", "teal", "gold", "green", "rose", "orchid", "ochre", "copper"];
const css = readFileSync(join(ROOT, "src/styles/geometer.css"), "utf8");

test("the list has Agents, Trust, Markets, Memory, Commerce and Quantum, each well formed", () => {
  assert.deepEqual(products.map((p) => p.id), ["agents", "trust", "markets", "memory", "commerce", "quantum"]);
  for (const p of products) {
    assert.match(p.path, /^[a-z][a-z0-9-]*$/);
    assert.ok(p.name && p.short && p.tagline && p.groups.length, `${p.id}: incomplete`);
    assert.ok(p.tagline.length <= 110, `${p.id}: the one line is too long`);
    assert.ok(p.start.startsWith(`/${p.path}/`), `${p.id}: start page outside its folder`);
    for (const a of [p.accent, p.accent2]) {
      assert.ok(ACCENTS.includes(a), `${p.id}: unknown accent ${a}`);
      assert.ok(css.includes(`.product-band[data-accent="${a}"]`) && css.includes(`--c-${a}:`), `${a} not defined in geometer.css`);
    }
  }
});

test("landing cards follow the main site without reordering the header or sidebar", () => {
  assert.deepEqual(homeProducts.map((p) => p.id), ["agents", "memory", "trust", "commerce", "markets", "quantum"]);
});

test("every product's quick links on the home are pages of its own folder", () => {
  for (const p of products) {
    assert.ok(p.links?.length >= 3 && p.links.length <= 8, `${p.id}: 3 to 8 quick links`);
    for (const l of p.links) {
      assert.ok(l.label && l.href.startsWith(`/${p.path}/`) && l.href.endsWith("/"), `${p.id}: ${l.href}`);
      const slug = l.href.slice(1, -1);
      const generated = p.groups.some((g) => g.autogenerate === slug); // a folder the build fills from the agents repo
      assert.ok(generated || [".md", ".mdx", "/index.md", "/index.mdx"].some((e) => existsSync(join(DOCS, slug + e))), `${p.id}: ${l.href} is not a page`);
    }
  }
});

test("every product has a folder with a home page, and every sidebar page exists", () => {
  for (const p of products) {
    assert.ok(["index.md", "index.mdx"].some((f) => existsSync(join(DOCS, p.path, f))), `${p.id}: no ${p.path}/index`);
    for (const g of p.groups) for (const item of g.items ?? []) {
      assert.ok(item === p.path || item.startsWith(`${p.path}/`), `${p.id}: ${item} outside the folder`);
      assert.ok([".md", ".mdx", "/index.md", "/index.mdx"].some((e) => existsSync(join(DOCS, item + e))), `${p.id}: sidebar page ${item} missing`);
    }
  }
});

test("Trust's sidebar groups are the agreed ones, in order", () => {
  const trust = products.find((p) => p.id === "trust");
  assert.deepEqual(trust.groups.map((g) => g.label), ["Start", "Modes", "Proof", "Recipes", "Reference", "For AI assistants", "For security teams", "Limits"]);
});

test("Markets' sidebar groups are the agreed ones, in order", () => {
  const markets = products.find((p) => p.id === "markets");
  assert.deepEqual(markets.groups.map((g) => g.label), ["Start", "Order Guard and address", "Framework and AI agents", "Proof and policy"]);
});

test("Memory's sidebar groups are the agreed ones, in order", () => {
  const memory = products.find((p) => p.id === "memory");
  assert.deepEqual(memory.groups.map((g) => g.label), ["Start", "Core architecture", "Privacy and proof"]);
});

test("Commerce's sidebar groups are the agreed ones, in order", () => {
  const commerce = products.find((p) => p.id === "commerce");
  assert.deepEqual(commerce.groups.map((g) => g.label), ["Start", "Proof"]);
});

test("Quantum's sidebar groups are the agreed ones, in order", () => {
  const quantum = products.find((p) => p.id === "quantum");
  assert.deepEqual(quantum.groups.map((g) => g.label), ["Start", "Proof"]);
});

test("the sidebar has one top-level group per product, then the shared content", () => {
  assert.deepEqual(productSidebar().map((g) => g.label), products.map((p) => p.short));
});

test("the built landing page links every product", { skip: !existsSync(join(ROOT, "dist/index.html")) && "needs `npm run build`" }, () => {
  const html = readFileSync(join(ROOT, "dist/index.html"), "utf8");
  const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0];
  assert.ok(main?.includes('href="https://geometer.dev/blog/"'));
  assert.deepEqual([...main.matchAll(/id="band-([a-z]+)"/g)].map((m) => m[1]), homeProducts.map((p) => p.id));
  for (const p of products) {
    assert.ok(main.includes(`href="${p.start}"`) && main.includes(`>${p.short}</h2>`), `${p.id} missing on the landing page`);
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
