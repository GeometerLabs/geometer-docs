// Redirects for the move of Agents under /agents/. GitHub Pages cannot send HTTP redirects, so every old address gets a small static
// page instead: a meta refresh (works without JavaScript), a canonical link, noindex, and a script that keeps the #anchor.
// Old address = a built Agents page without its /agents segment (/set-up-a-shop/ -> /agents/set-up-a-shop/, /hi/guides/x/ ->
// /hi/agents/guides/x/, /guides/x/one-pager.en.html -> /agents/guides/x/one-pager.en.html). Derived from the built dist/, so a page
// added later is covered automatically; tests/redirects.test.mjs checks the result against tests/old-urls.txt, the frozen list of
// every address the site served before the move. Run after `astro build` (npm run build does).
// A page that this site no longer has (src/data/retired-pages.json) gets the same kind of redirect page, to the page that answers instead.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const RETIRED = JSON.parse(readFileSync(join(ROOT, "src/data/retired-pages.json"), "utf8")).pages;
const LANGS = ["", "hi", "ml", "kn"];
const stub = (to) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Moved</title>
<meta name="robots" content="noindex"><link rel="canonical" href="https://docs.geometer.dev${to}">
<meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)} + location.hash);</script></head>
<body><p>This page moved to <a href="${to}">${to}</a>.</p></body></html>
`;

/** All files under dir, as paths relative to it. */
const walk = (dir, base = "") => readdirSync(join(dir, base), { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(dir, join(base, e.name)) : [join(base, e.name)]);

/** Writes the redirect page for the address `from`, and refuses to cover a real page. */
const redirect = (from, to) => {
  const file = join(DIST, from, from.endsWith("/") ? "index.html" : "");
  if (existsSync(file)) throw new Error(`Cannot redirect ${from}: a real page is already there`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, stub(to));
};

let n = 0;
for (const lang of LANGS) {
  const root = join(DIST, lang, "agents");
  if (!existsSync(root) || !statSync(root).isDirectory()) continue;
  for (const f of walk(root)) {
    if (!f.endsWith(".html") || f === "index.html") continue; // /agents/ itself is the new product home, never a redirect
   
    const to = "/" + [lang, "agents", f.replace(/index\.html$/, "")].filter(Boolean).join("/");
    redirect("/" + [lang, f.replace(/index\.html$/, "")].filter(Boolean).join("/"), to);
    n++;
  }
}
// After the loop above, so that an address from before the move goes straight to the page that answers, not to another redirect.
let retired = 0;
for (const lang of LANGS) {
  const l = lang ? `/${lang}` : "";
  for (const [from, to] of Object.entries(RETIRED)) {
    redirect(l + from, l + to);
    redirect(l + from.replace("/agents/", "/"), l + to);
    retired += 2;
  }
}
console.log(`${n} redirect pages written for the move to /agents/, ${retired} for pages that are gone`);
