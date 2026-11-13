// One-time migration: Geometer's restricted-Markdown user docs (monorepo docs/user) -> Starlight Markdown pages in src/content/docs/.
// Why a script and not a hand copy: 34 pages use a small custom syntax (heading ids, callouts, link lists, definition lists, price
// placeholders); converting by rule keeps every page the same and lets the lead re-run it on a later monorepo revision until the owner
// switches the source of truth to this repo. After the switch the converted files here are the source and this script is retired.
// Usage: node scripts/migrate-user-docs.mjs [path to monorepo docs/user]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.argv[2] ?? join(ROOT, "../monorepo/docs/user");
const OUT = join(ROOT, "src/content/docs");
mkdirSync(OUT, { recursive: true });

const order = JSON.parse(readFileSync(join(SRC, "order.json"), "utf8"));
const groups = JSON.parse(readFileSync(join(SRC, "groups.json"), "utf8"));

/** /docs/page#id -> /page/#id ; /docs -> / ; any other site path -> https://geometer.dev/path (those pages live on the main site). */
function fixHref(h) {
  if (/^(https?:|mailto:|#)/.test(h)) return h;
  const m = h.match(/^\/docs(?:\/([a-z0-9-]+))?(#.*)?$/);
  if (m) return `/${m[1] ? m[1] + "/" : ""}${m[2] ?? ""}`;
  return `https://geometer.dev${h}`;
}
const fixLinks = (t) => t.replace(/\]\((\/[^)\s]*)\)/g, (_, h) => `](${fixHref(h)})`);

const pages = {};
for (const slug of order) {
  const raw = readFileSync(join(SRC, `${slug}.md`), "utf8");
  const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
  const meta = {};
  for (const line of fm[1].split("\n")) { const k = line.match(/^(\w+): (.*)$/); if (k) meta[k[1]] = k[2]; }
  const lines = raw.slice(fm[0].length).split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    let m;
    if ((m = l.match(/^(##|###) ([a-z0-9-]+) \| (.+)$/))) { out.push(`${m[1]} ${m[3]} {#${m[2]}}`); continue; }
    if (l.startsWith("```")) { // code block: copy to the end, expanding "include:"; labels are lower-cased and "terminal" becomes "text" (the highlighter knows neither "Terminal" nor "YAML")
      const body = []; out.push(l.replace(/^```terminal$/i, "```text").replace(/^```(\w+)$/, (_, x) => "```" + x.toLowerCase())); i++;
      while (!lines[i].startsWith("```")) body.push(lines[i++]);
      const inc = body.length === 1 && body[0].match(/^include: (\S+)$/);
      out.push(inc ? readFileSync(join(SRC, inc[1]), "utf8").replace(/\n+$/, "") : body.join("\n"), "```");
      continue;
    }
    if (l.startsWith("> ")) { // callout (consecutive "> " lines are one)
      const parts = [];
      while (i < lines.length && lines[i].startsWith("> ")) parts.push(lines[i++].slice(2).trim());
      i--;
      const n = parts.join(" ").match(/^(note|warning)(?: ([^:]+))?: (.+)$/);
      out.push(`:::${n[1] === "warning" ? "caution" : "note"}${n[2] ? `[${n[2]}]` : ""}`, fixLinks(n[3]), ":::");
      continue;
    }
    if (l.startsWith("Table: ")) { out.push(`**${l.slice(7).trim()}**`, ""); continue; }
    if (l.startsWith("=> ")) { // link list
      const [href, text, note] = l.slice(3).split(" | ").map((x) => x.trim());
      out.push(`- [${text ?? href}](${fixHref(href)})${note ? ` (${note})` : ""}`); continue;
    }
    if ((m = l.match(/^(\S.*?) :: (.*)$/)) && !l.startsWith("|")) { // definition -> bullet with anchor
      const idm = m[1].match(/^(.*) \{#([a-z0-9-]+)\}$/);
      let text = m[2];
      while (/^  \S/.test(lines[i + 1] ?? "")) text += " " + lines[++i].trim();
      out.push(idm ? `- <span id="${idm[2]}">**${idm[1]}**</span>: ${fixLinks(text)}` : `- **${m[1]}**: ${fixLinks(text)}`);
      continue;
    }
    out.push(fixLinks(l));
  }
  // Starlight shows the title as the page's h1; the lede opens the page body.
  const front = `---\ntitle: ${JSON.stringify(meta.title)}\ndescription: ${JSON.stringify(meta.description)}\n---\n\n`;
  writeFileSync(join(OUT, `${slug}.md`), front + (meta.lede ? `${fixLinks(meta.lede)}\n\n` : "") + out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n");
  pages[slug] = { title: meta.title, group: meta.group };
}
// The sidebar: groups in groups.json order, pages in order.json order. Read by astro.config.mjs.
const sidebar = groups.map((g) => ({ id: g.id, title: g.title, items: order.filter((s) => pages[s].group === g.id) }));
writeFileSync(join(ROOT, "src/sidebar.json"), JSON.stringify(sidebar, null, 2) + "\n");
console.log(`${order.length} pages -> src/content/docs, sidebar -> src/sidebar.json`);
