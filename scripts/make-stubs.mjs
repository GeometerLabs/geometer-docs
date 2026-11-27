// Redirects for the move of Agents under /agents/. GitHub Pages cannot send HTTP redirects, so every old address gets a small static
// page instead: a meta refresh (works without JavaScript), a canonical link, noindex, and a script that keeps the #anchor.
// Old address = a built Agents page without its /agents segment (/set-up-a-shop/ -> /agents/set-up-a-shop/, /hi/guides/x/ ->
// /hi/agents/guides/x/, /guides/x/one-pager.en.html -> /agents/guides/x/one-pager.en.html). Derived from the built dist/, so a page
// added later is covered automatically; tests/redirects.test.mjs checks the result against tests/old-urls.txt, the frozen list of
// every address the site served before the move. Run after `astro build` (npm run build does).
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "../dist");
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

let n = 0;
for (const lang of LANGS) {
  const root = join(DIST, lang, "agents");
  if (!existsSync(root) || !statSync(root).isDirectory()) continue;
  for (const f of walk(root)) {
    if (!f.endsWith(".html") || f === "index.html") continue; // /agents/ itself is the new product home, never a redirect
   
    const to = "/" + [lang, "agents", f.replace(/index\.html$/, "")].filter(Boolean).join("/");
    const old = join(DIST, lang, f);
    if (existsSync(old)) throw new Error(`Cannot redirect ${old}: a real page is already there`);
    mkdirSync(dirname(old), { recursive: true });
    writeFileSync(old, stub(to));
    n++;
  }
}
console.log(`${n} redirect pages written for the move to /agents/`);
