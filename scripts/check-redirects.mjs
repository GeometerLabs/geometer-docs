// Fails if any target in redirects.json has no page in the built site (dist/). Run after `npm run build`.
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { redirects } = JSON.parse(readFileSync(join(ROOT, "redirects.json"), "utf8"));
const missing = redirects.filter((r) => !existsSync(join(ROOT, "dist", new URL(r.to).pathname, "index.html")));
if (missing.length) { console.error("No page for:", missing.map((r) => `${r.from} -> ${r.to}`).join("\n")); process.exit(1); }
console.log(`All ${redirects.length} old paths have a page here.`);
