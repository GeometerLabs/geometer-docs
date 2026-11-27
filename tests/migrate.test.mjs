// Guards the user-docs migration: every page the old site serves exists here, and no page keeps the old restricted syntax.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "src/content/docs"); // notes/ here
const AGENTS = join(DOCS, "agents"); // the user docs moved under /agents/
const { redirects } = JSON.parse(readFileSync(join(ROOT, "redirects.json"), "utf8"));

test("every old /docs/<slug> and /journal/<slug> has a source page here", () => {
  for (const r of redirects.filter((r) => r.from.startsWith("/docs/"))) {
    const slug = r.from.replace("/docs/", "");
    assert.ok(readdirSync(AGENTS).includes(`${slug}.md`), `missing ${slug}.md`);
  }
  for (const r of redirects.filter((r) => r.from.startsWith("/journal/"))) {
    assert.ok(readdirSync(join(DOCS, "notes")).includes(`${r.from.replace("/journal/", "")}.md`), `missing note ${r.from}`);
  }
});

test("no page keeps the old syntax or a link to /docs/", () => {
  for (const f of readdirSync(AGENTS).filter((f) => f.endsWith(".md"))) {
    const t = readFileSync(join(AGENTS, f), "utf8");
    assert.doesNotMatch(t, /^=> /m, `${f}: link-list syntax`);
    assert.doesNotMatch(t, /^(##|###) [a-z0-9-]+ \| /m, `${f}: id | heading syntax`);
    assert.doesNotMatch(t, /\]\(\/docs[/)#]/, `${f}: old /docs/ link`);
  }
});

test("wording bans hold in the pages written here", () => {
  for (const f of readdirSync(AGENTS).filter((f) => f.endsWith(".md"))) {
    const t = readFileSync(join(AGENTS, f), "utf8").replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
    assert.doesNotMatch(t, /\b(guaranteed?|proves|certified|bot|income)\b|100%/i, `${f}: banned word`);
  }
});
