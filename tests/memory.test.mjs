// Guards the Geometer Memory documentation section (src/content/docs/memory/):
// - Every agreed slug exists as a page here, with valid title/description frontmatter and no duplicate h1.
// - Forbidden hype words and unmeasured byte-compression claims are blocked across all Memory pages,
//   product metadata, and built HTML.
// - Nothing private leaks (non-public repo names, ADRs, Deferred, local paths, internal research labels).
// - All internal links resolve cleanly to /memory/ pages, and no translated copies exist (Starlight falls back).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { products } from "../src/products.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MEMORY = join(ROOT, "src/content/docs/memory");
const DIST_MEMORY = join(ROOT, "dist/memory");

const SLUGS = [
  "index",
  "install",
  "quickstart",
  "data",
  "taxonomy",
  "write-guard",
  "action-checks",
  "geometerdb",
  "privacy-modes",
  "erasure",
  "verify",
];

// Forbidden hype words and unmeasured byte-compression claims.
const FORBIDDEN_WORDS = [
  [/\bhallucination[- ]free\b/i, "hallucination-free"],
  [/\bpoison[- ]proof\b/i, "poison-proof"],
  [/\b100%\s+accurate\s+recall\b/i, "100% accurate recall"],
  [/\bguaranteed\s+compliant\b/i, "guaranteed compliant"],
  [/\bcertified\s+safe\b/i, "certified safe"],
  [/\bGDPR[- ]certified\b/i, "GDPR-certified"],
  [/\bguaranteed?\b/i, "guaranteed"],
  [/\bcertified\b/i, "certified"],
  [/\bhyperbolic\s+(?:byte[- ]?)?compression\b/i, "unmeasured byte-compression claim"],
  [
    /\b(?:\d+(?:\.\d+)?\s*[x×]|orders?\s+of\s+magnitude)\s+(?:smaller|less|fewer)?\s*(?:memory|ram|storage|bytes?|footprint|compression)\b/i,
    "unmeasured byte-compression claim",
  ],
  [
    /\b(?:saves?|reduces?|cuts?)\s+(?:memory|ram|storage|bytes?)\s+by\s+\d+%/i,
    "unmeasured byte-compression claim",
  ],
];

// Internal/private patterns that must never leak onto public docs pages.
const PRIVATE_LEAKS = [
  [
    /GeometerLabs\/(?!(?:geometer-core|geometer-spec|geometer-sdk|geometer-packs|geometer-memory|geometerdb|geometer-privacy|geometer-docs|geometer-releases|geometer)(?:\.git)?(?![\w.-])|geometerdb:)[\w.-]+/i,
    "a non-public repo",
  ],
  [/docs\/adr|\bADRs?\b|\badr\//i, "an ADR reference"],
  [/Deferred(\.md)?\b/, "a Deferred.md reference"],
  [/\/Users\//, "a local filesystem path"],
  [/\.claude\b/, "a .claude path"],
  [/scratchpad/i, "a scratchpad reference"],
  [/\b(?:fairstake|dedun)\b/i, "an internal source repo name"],
  [/owner's (?:yes|decision)|owner question|\(owner\)/i, "internal owner note"],
  [/\bPhase\s+[0-6][a-z]?\b/, "internal build phase label"],
  [/\bGate\s+G[1-9]\b/, "internal empirical gate label"],
  [/\bRung\s+[1-4]\b/, "internal research rung label"],
];

const pageOf = (slug) => readFileSync(join(MEMORY, `${slug}.md`), "utf8");

function stripCode(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ");
}

function forbiddenIn(text) {
  const found = [];
  for (const [re, name] of FORBIDDEN_WORDS) {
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

test("every Memory page exists, has a frontmatter title/description, and no duplicate h1", () => {
  for (const s of SLUGS) {
    assert.ok(existsSync(join(MEMORY, `${s}.md`)), `missing ${s}.md`);
    const t = pageOf(s);
    assert.match(t, /^---\ntitle: ".+"\ndescription: ".+"/m, `${s}: missing title or description frontmatter`);
    assert.ok(!/^# /m.test(t.replace(/```[\s\S]*?```/g, "")), `${s}: a second h1 (the frontmatter title is the h1)`);
  }
});

test("no unexpected page outside the agreed Memory list sneaks in", () => {
  const found = [];
  (function walk(d, base = "") {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      e.isDirectory() ? walk(join(d, e.name), `${base}${e.name}/`) : found.push(`${base}${e.name}`.replace(/\.mdx?$/, ""));
    }
  })(MEMORY);
  assert.deepEqual(found.sort(), [...SLUGS].sort());
});

test("forbidden hype word check catches every prohibited phrase", () => {
  const samples = [
    "hallucination-free recall for every agent",
    "poison-proof graph layer",
    "100% accurate recall on enterprise docs",
    "guaranteed compliant out of the box",
    "certified safe for healthcare",
    "GDPR-certified memory server",
    "hyperbolic compression reduces RAM",
    "saves memory by 80% automatically",
  ];
  for (const s of samples) {
    assert.ok(forbiddenIn(s).length > 0, `expected refusal for "${s}"`);
  }
  assert.deepEqual(
    forbiddenIn("Technical controls support DPDP Act 2023 and GDPR erasure workflows."),
    [],
  );
});

test("every Memory doc page passes the forbidden hype word check with zero exceptions", () => {
  for (const s of SLUGS) {
    const prose = stripCode(pageOf(s));
    assert.deepEqual(forbiddenIn(prose), [], `${s}.md contains forbidden words`);
  }
});

test("the memory entry in src/products.json passes the forbidden hype word check", () => {
  const memory = products.find((p) => p.id === "memory");
  assert.ok(memory, "memory missing from src/products.json");
  const text = [
    memory.name,
    memory.short,
    memory.tagline,
    ...memory.links.map((l) => l.label),
    ...memory.groups.map((g) => g.label),
  ].join(" ");
  assert.deepEqual(forbiddenIn(text), [], "products.json memory metadata contains forbidden words");
});

test("nothing private leaks in Memory docs pages", () => {
  for (const s of SLUGS) {
    assert.deepEqual(leaksIn(pageOf(s)), [], `${s}.md leaks internal details`);
  }
});

test("internal links between Memory pages resolve to /memory/ pages that exist", () => {
  const urls = new Set(SLUGS.map((s) => (s === "index" ? "/memory/" : `/memory/${s}/`)));
  for (const s of SLUGS) {
    const text = stripCode(pageOf(s));
    for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const href = m[1];
      if (/^(https?:|mailto:)/.test(href) || href.startsWith("#")) continue;
      assert.ok(href.startsWith("/memory/"), `${s}: link ${href} is not a /memory/ path`);
      assert.ok(urls.has(href.split("#")[0]), `${s}: link ${href} has no page`);
    }
  }
});

test("Memory pages are English only (Starlight falls back for hi/ml/kn)", () => {
  for (const l of ["hi", "ml", "kn"]) {
    assert.ok(!existsSync(join(ROOT, "src/content/docs", l, "memory")), `${l}/memory exists`);
  }
});

test("built Memory HTML pages pass the forbidden hype word check", { skip: !existsSync(DIST_MEMORY) && "needs `npm run build`" }, () => {
  const htmlFiles = [];
  (function walk(d) {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      e.isDirectory() ? walk(p) : e.name.endsWith(".html") && htmlFiles.push(p);
    }
  })(DIST_MEMORY);
  assert.ok(htmlFiles.length >= SLUGS.length, `expected at least ${SLUGS.length} built Memory pages`);
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
    const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] ?? "";
    const main = (html.match(/<main[\s\S]*<\/main>/)?.[0] ?? "")
      .replace(/<pre[\s\S]*?<\/pre>/g, " ")
      .replace(/<code[\s\S]*?<\/code>/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z#0-9]+;/gi, " ");
    assert.deepEqual(forbiddenIn(`${title} ${desc} ${main}`), [], `${file} contains forbidden words`);
  }
});
