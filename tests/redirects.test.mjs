// Proves the move of Agents under /agents/ lost no address. tests/old-urls.txt is the frozen list of every page and one-pager the site served
// before the move (built from the pre-move tree). Each one must still be a real page (the home pages and the Notes) or be a redirect page
// that points at a real page of the new site. Needs a build (dist/); skipped without one, and run in CI after the build.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const old = readFileSync(join(ROOT, "tests/old-urls.txt"), "utf8").split("\n").filter(Boolean);
const built = existsSync(join(DIST, "agents/index.html"));
const fileOf = (url) => join(DIST, url.endsWith("/") ? url + "index.html" : url);
const isStub = (html) => html.includes('http-equiv="refresh"') && html.includes("location.replace(");
// Addresses that stay where they are: the home pages (the product chooser, in every language) and the Notes.
const RETIRED = JSON.parse(readFileSync(join(ROOT, "src/data/retired-pages.json"), "utf8")).pages;
/** The page that answers for an address of this site: itself, or the one that src/data/retired-pages.json names. */
const answers = (url) => {
  const lang = url.match(/^\/(hi|ml|kn)(?=\/)/)?.[0] ?? "";
  const to = RETIRED[url.slice(lang.length)];
  return to ? lang + to : url;
};
const stays = (url) => /^\/((hi|ml|kn)\/)?$/.test(url) || /^\/((hi|ml|kn)\/)?notes\//.test(url);

test("the frozen list is complete enough to mean something", () => {
  assert.ok(old.length > 300);
  for (const prefix of ["/guides/", "/hi/guides/", "/ml/guides/", "/kn/guides/", "/templates/", "/deploy/", "/notes/", "/set-up-a-shop/", "/hi/set-up-a-shop/"])
    assert.ok(old.some((u) => u.startsWith(prefix)), `no ${prefix} address in the list`);
  assert.ok(old.some((u) => u.endsWith(".html") && u.includes("one-pager")), "no one-pager in the list");
});

test("every old address still works: a real page, or a redirect to a real page", { skip: !built && "needs `npm run build`" }, () => {
  const bad = [];
  let redirected = 0;
  for (const url of old) {
    const f = fileOf(url);
    if (!existsSync(f)) { bad.push(`${url}: nothing there`); continue; }
    const html = readFileSync(f, "utf8");
    if (stays(url)) { if (isStub(html)) bad.push(`${url}: should be a real page`); continue; }
    if (!isStub(html)) { bad.push(`${url}: not redirected`); continue; }
    const to = html.match(/http-equiv="refresh" content="0; url=([^"]+)"/)?.[1];
    // the new address: the same path with /agents after the optional language
    const want = answers(url.replace(/^\/((hi|ml|kn)\/)?/, (m) => m + "agents/"));
    if (to !== want) { bad.push(`${url}: points at ${to}, expected ${want}`); continue; }
    if (!existsSync(fileOf(to)) || isStub(readFileSync(fileOf(to), "utf8"))) bad.push(`${url}: target ${to} is not a real page`);
    if (!html.includes("location.hash")) bad.push(`${url}: does not keep the #anchor`);
    if (!html.includes(`rel="canonical" href="https://docs.geometer.dev${to}"`)) bad.push(`${url}: no canonical link`);
    redirected++;
  }
  assert.deepEqual(bad, []);
  assert.ok(redirected > 250, `only ${redirected} redirects`);
});

test("a page that is gone sends its readers to a page that is there, in every language", { skip: !built && "needs `npm run build`" }, () => {
  for (const lang of ["", "/hi", "/ml", "/kn"]) for (const from of Object.keys(RETIRED)) {
    const html = readFileSync(fileOf(lang + from), "utf8");
    const to = html.match(/http-equiv="refresh" content="0; url=([^"]+)"/)?.[1];
    assert.equal(to, answers(lang + from), `${lang}${from}`);
    assert.ok(existsSync(fileOf(to)) && !isStub(readFileSync(fileOf(to), "utf8")), `${lang}${from}: ${to} is not a real page`);
  }
});

test("redirects.json (geometer.dev's old paths) aims at /agents/ or the Notes, and the targets exist", { skip: !built && "needs `npm run build`" }, () => {
  const { redirects } = JSON.parse(readFileSync(join(ROOT, "redirects.json"), "utf8"));
  for (const r of redirects) {
    const to = new URL(r.to).pathname;
    assert.match(to, /^\/(agents|notes)\//, `${r.from} -> ${r.to}`);
    assert.ok(existsSync(fileOf(to)) && !isStub(readFileSync(fileOf(to), "utf8")), `${r.from}: no real page at ${to}`);
  }
});
