// Guards the Geometer Markets documentation section (src/content/docs/markets/):
// - Every slug linked from markets.geometer.dev exists as a page here, with valid frontmatter and no duplicate h1.
// - Strict Product Section 9a Rule 8 word check holds across all Markets pages, product metadata, and built HTML.
// - Nothing private leaks (internal repo names, ADRs, Deferred, local paths, internal codenames).
// - All internal links resolve cleanly to /markets/ pages, and no translated copies exist (Starlight falls back cleanly).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { products } from "../src/products.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MARKETS = join(ROOT, "src/content/docs/markets");
const DIST_MARKETS = join(ROOT, "dist/markets");

// Must stay in exact 1-to-1 sync with MARKETS_DOCS in public-web/src/sites/markets/docs.ts.
const SLUGS = [
  "index",
  "install",
  "quickstart",
  "limits",
  "static-address",
  "brokers",
  "strategies",
  "ai-agents",
  "modules",
  "verify",
  "what-it-does-not-do",
];

// Product Section 9a Rule 8 prohibited vocabulary (plus global "earn" ban).
const PROHIBITED_WORDS = [
  [/\btips?\b/i, "tip"],
  [/\bsignals?\b/i, "signal"],
  [/\bcalls?\b/i, "call"],
  [/\breturns\b/i, "returns"],
  [/\b(?:profits?|profitable)\b/i, "profit"],
  [/\bguarantee[ds]?\b/i, "guaranteed"],
  [/\brecommend\w*\b/i, "recommend"],
  [/\badvi(?:ce|sory|se[ds]?)\b/i, "advice"],
  [/\b(?:best|top|winning)\s+strateg(?:y|ies)\b/i, "best strategy"],
  [/\bearn(?:s|ed|ing)?\b/i, "earn"],
];

// Internal/private patterns that must never leak onto public docs pages.
const PRIVATE_LEAKS = [
  [/GeometerLabs\/(?!(?:geometer-core|geometer-spec|geometer-sdk|geometer-packs|geometer-memory|geometer-privacy|geometer-docs|geometer-releases|geometer)(?:\.git)?(?![\w.-]))[\w.-]+/i, "a non-public repo"],
  [/docs\/adr|\bADRs?\b|\badr\//i, "an ADR reference"],
  [/Deferred(\.md)?\b/, "a Deferred.md reference"],
  [/\/Users\//, "a local filesystem path"],
  [/\.claude\b/, "a .claude path"],
  [/scratchpad/i, "a scratchpad reference"],
  [/\b(?:fairstake|dedun)\b/i, "an internal source repo name"],
  [/owner's (?:yes|decision)|owner question|\(owner\)/i, "internal owner note"],
  [/\bPhase\s+[0-6][a-z]?\b/, "internal build phase label"],
];

// Most Markets pages are .mdx; the Install page is plain .md (its heading ids do not parse as MDX).
const fileOf = (slug) => (existsSync(join(MARKETS, `${slug}.mdx`)) ? join(MARKETS, `${slug}.mdx`) : join(MARKETS, `${slug}.md`));
const pageOf = (slug) => readFileSync(fileOf(slug), "utf8");

function stripCode(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ");
}

function prohibitedIn(text) {
  const found = [];
  for (const [re, name] of PROHIBITED_WORDS) {
    const m = text.match(re);
    if (m) found.push(`${name} (${m[0]})`);
  }
  return found;
}

function leaksIn(text) {
  const found = [];
  for (const line of text.split("\n")) {
    for (const [re, why] of PRIVATE_LEAKS) {
      if (re.test(line)) found.push(`${why}: ${line.trim().slice(0, 120)}`);
    }
  }
  return found;
}

test("every Markets page exists, has a frontmatter title/description, and no duplicate h1", () => {
  for (const s of SLUGS) {
    assert.ok(existsSync(fileOf(s)), `missing ${s}`);
    const t = pageOf(s);
    assert.match(t, /^---\ntitle: ".+"\ndescription: ".+"/m, `${s}: missing title or description frontmatter`);
    assert.ok(!/^# /m.test(t.replace(/```[\s\S]*?```/g, "")), `${s}: a second h1 (the frontmatter title is the h1)`);
  }
});

test("no unexpected page outside the agreed Markets list sneaks in", () => {
  const found = [];
  (function walk(d, base = "") {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      e.isDirectory() ? walk(join(d, e.name), `${base}${e.name}/`) : found.push(`${base}${e.name}`.replace(/\.mdx?$/, ""));
    }
  })(MARKETS);
  assert.deepEqual(found.sort(), [...SLUGS].sort());
});

test("Product Section 9a Rule 8 word check catches every prohibited term", () => {
  const samples = [
    "free stock tip today",
    "daily trading tips",
    "buy signal triggered",
    "option signals",
    "api call to broker",
    "nifty calls",
    "annual returns of 15%",
    "book steady profit",
    "profitable setup",
    "guaranteed execution",
    "we recommend this",
    "investment advice",
    "advisory output",
    "best strategy for intraday",
    "earn money daily",
  ];
  for (const s of samples) {
    assert.ok(prohibitedIn(s).length > 0, `expected refusal for "${s}"`);
  }
  // Statutory term "Investment Adviser" and clean prose remain permitted.
  assert.deepEqual(prohibitedIn("Geometer Markets is not a SEBI-registered Research Analyst or Investment Adviser."), []);
  assert.deepEqual(prohibitedIn("Let your bot trade. Keep your limits. Prove every order."), []);
});

test("every Markets doc page passes the Section 9a Rule 8 word check with zero exceptions", () => {
  for (const s of SLUGS) {
    const prose = stripCode(pageOf(s));
    assert.deepEqual(prohibitedIn(prose), [], `${s}.mdx contains prohibited words`);
  }
});

test("the markets entry in src/products.json passes the Section 9a Rule 8 word check", () => {
  const markets = products.find((p) => p.id === "markets");
  assert.ok(markets, "markets missing from src/products.json");
  const text = [
    markets.name,
    markets.short,
    markets.tagline,
    ...markets.links.map((l) => l.label),
    ...markets.groups.map((g) => g.label),
  ].join(" ");
  assert.deepEqual(prohibitedIn(text), [], "products.json markets metadata contains prohibited words");
});

test("nothing private leaks in Markets docs pages", () => {
  for (const s of SLUGS) {
    assert.deepEqual(leaksIn(pageOf(s)), [], `${s}.mdx leaks internal details`);
  }
});

test("Markets docs never publish a PyPI pip install geometer-markets command", () => {
  const noPypi = /pip\s+install\s+geometer-markets|\bPyPI\b/i;
  for (const s of SLUGS) {
    assert.doesNotMatch(pageOf(s), noPypi, `${s}.mdx mentions PyPI or pip install geometer-markets`);
  }
});

test("internal links between Markets pages resolve to /markets/ pages that exist", () => {
  const urls = new Set(SLUGS.map((s) => (s === "index" ? "/markets/" : `/markets/${s}/`)));
  for (const s of SLUGS) {
    const text = stripCode(pageOf(s));
    for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const href = m[1];
      if (/^(https?:|mailto:)/.test(href) || href.startsWith("#")) continue;
      assert.ok(href.startsWith("/markets/"), `${s}: link ${href} is not a /markets/ path`);
      assert.ok(urls.has(href.split("#")[0]), `${s}: link ${href} has no page`);
    }
  }
});

test("Markets pages are English only (Starlight falls back for hi/ml/kn)", () => {
  for (const l of ["hi", "ml", "kn"]) {
    assert.ok(!existsSync(join(ROOT, "src/content/docs", l, "markets")), `${l}/markets exists`);
  }
});

test("built Markets HTML pages pass the Section 9a Rule 8 word check", { skip: !existsSync(DIST_MARKETS) && "needs `npm run build`" }, () => {
  const htmlFiles = [];
  (function walk(d) {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      e.isDirectory() ? walk(p) : e.name.endsWith(".html") && htmlFiles.push(p);
    }
  })(DIST_MARKETS);
  assert.ok(htmlFiles.length >= SLUGS.length, `expected at least ${SLUGS.length} built Markets pages`);
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
    const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] ?? "";
    const main = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "")
      .replace(/<pre[\s\S]*?<\/pre>/g, " ")
      .replace(/<code[\s\S]*?<\/code>/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z#0-9]+;/gi, " ");
    assert.deepEqual(prohibitedIn(`${title} ${desc} ${main}`), [], `${file} contains prohibited words`);
    assert.doesNotMatch(html, /pip\s+install\s+geometer-markets|\bPyPI\b/i, `${file} mentions PyPI or pip install geometer-markets`);
  }
});
