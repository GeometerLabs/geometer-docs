// Link check over the built site (dist/): every internal href must resolve to a built page or file, and every #anchor to an id on
// that page. External links are listed, not fetched (no network in the build). Run after `npm run build`.
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "../dist");
const pages = [];
(function walk(d) { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); e.isDirectory() ? walk(p) : p.endsWith(".html") && pages.push(p); } })(DIST);

const idCache = new Map();
const idsOf = (file) => {
  if (!idCache.has(file)) idCache.set(file, new Set([...readFileSync(file, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idCache.get(file);
};
const bad = [];
let checked = 0, external = 0;
for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const here = "/" + page.slice(DIST.length + 1).replace(/index\.html$/, "");
  for (const m of html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
    const href = m[1].replace(/&#38;|&amp;/g, "&");
    if (/^(https?:|mailto:|tel:)/.test(href)) { external++; continue; }
    const url = new URL(href, `http://x${here}`);
    let file = join(DIST, decodeURIComponent(url.pathname));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    checked++;
    if (!existsSync(file)) { bad.push(`${here}: ${href} (no such page)`); continue; }
    if (url.hash && file.endsWith(".html") && !idsOf(file).has(decodeURIComponent(url.hash.slice(1)))) bad.push(`${here}: ${href} (no such anchor)`);
  }
}
console.log(`${pages.length} pages, ${checked} internal links checked, ${external} external links not fetched.`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
