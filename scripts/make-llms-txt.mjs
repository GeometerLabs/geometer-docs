// Generates dist/llms.txt (compact structured index of docs.geometer.dev) and dist/llms-full.txt (clean concatenated Markdown of
// the Open Standard + Agents core user guides, excluding generated localized shop selling guides so LLM context stays crisp).
// Run after `astro build` (wired into `npm run build`).
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { products, shared } from "../src/products.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = join(ROOT, "src/content/docs");
const DIST = join(ROOT, "dist");
const SITE = "https://docs.geometer.dev";

// Core Agents menu groups included in llms-full.txt (excludes shop-specific pages, VPS deploy guides, generated templates, and
// generated localized selling guides so token count stays focused for coding assistants and LLMs).
const AGENTS_CORE_GROUPS = new Set([
  "Start here",
  "Test your agent",
  "Control what it does",
  "Connect your tools",
  "Records and certificates",
  "Look things up",
]);

function pageFile(slug) {
  for (const ext of [".md", ".mdx", "/index.md", "/index.mdx"]) {
    const candidate = join(DOCS, `${slug}${ext}`);
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

function urlOf(slug) {
  return `${SITE}/${slug}/`;
}

/** Parse simple YAML frontmatter (title, description) and return { meta, body }. */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return { meta: {}, body: normalized.trim() };
  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) return { meta: {}, body: normalized.trim() };
  const fm = normalized.slice(4, end);
  const body = normalized.slice(end + 5).trim();
  const meta = {};
  for (const line of fm.split("\n")) {
    const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      try {
        val = val.startsWith('"') ? JSON.parse(val) : val.slice(1, -1).replace(/''/g, "'");
      } catch {
        val = val.slice(1, -1);
      }
    }
    meta[key] = val;
  }
  return { meta, body };
}

function readPage(slug) {
  const file = pageFile(slug);
  if (!file) throw new Error(`make-llms-txt: missing source file for slug "${slug}"`);
  const raw = readFileSync(file, "utf8");
  const { meta, body } = parseFrontmatter(raw);
  const title = meta.title || slug;
  const description = meta.description || "";
  return { slug, url: urlOf(slug), title, description, body };
}

/** Normalize Starlight Markdown into clean standalone LLM Markdown while keeping fenced code blocks untouched. */
function cleanMarkdownForLlm(body) {
  const lines = body.split("\n");
  const out = [];
  let inFence = false;
  let fenceMarker = "";
  let inAdmonition = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^(\s*)(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[2][0];
      if (!inFence) {
        inFence = true;
        fenceMarker = marker;
      } else if (marker === fenceMarker) {
        inFence = false;
        fenceMarker = "";
      }
      out.push(line);
      continue;
    }

    if (inFence) {
      out.push(line);
      continue;
    }

    // Strip HTML comments (e.g. generated headers).
    if (/^\s*<!--[\s\S]*?-->\s*$/.test(line)) continue;

    // Convert <details> / <summary> into clean Markdown headings.
    if (/^\s*<details>\s*$/i.test(line) || /^\s*<\/details>\s*$/i.test(line)) {
      out.push("");
      continue;
    }
    const summaryMatch = line.match(/^\s*<summary>([\s\S]*?)<\/summary>\s*$/i);
    if (summaryMatch) {
      out.push(`#### ${summaryMatch[1].trim()}`);
      out.push("");
      continue;
    }

    // Convert Starlight :::note[Title] / :::tip[Title] / :::caution[Title] / ::: admonitions into Markdown blockquotes.
    const admOpen = line.match(/^:::(\w+)(?:\[([^\]]*)\])?\s*$/);
    if (admOpen) {
      const kind = admOpen[1][0].toUpperCase() + admOpen[1].slice(1);
      const label = admOpen[2] ? `${kind}: ${admOpen[2]}` : kind;
      inAdmonition = true;
      out.push(`> **${label}**`);
      continue;
    }
    if (inAdmonition && /^:::\s*$/.test(line)) {
      inAdmonition = false;
      out.push("");
      continue;
    }

    let cleaned = line;

    // Strip stable anchor suffix `{#anchor-id}` from headings and shift headings down one level (page title is `##`).
    const headingMatch = cleaned.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (headingMatch) {
      const hashes = headingMatch[1];
      const text = headingMatch[2].replace(/\s*\{#[a-z0-9_\u2014-]+\}\s*$/i, "").trim();
      const level = Math.min(hashes.length + 1, 6);
      cleaned = `${"#".repeat(level)} ${text}`;
    }

    // Rewrite internal root-relative links `](/...)` to full docs.geometer.dev URLs for self-contained LLM consumption.
    cleaned = cleaned.replace(/\]\(\/([^)\s]*)\)/g, `](${SITE}/$1)`);

    if (inAdmonition) {
      out.push(cleaned.trim() ? `> ${cleaned}` : ">");
    } else {
      out.push(cleaned);
    }
  }

  return out
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function listNotesSlugs() {
  const dir = join(DOCS, "notes");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "index.md")
    .map((f) => `notes/${f.replace(/\.md$/, "")}`)
    .sort();
  return ["notes", ...files];
}

function indexLine(page) {
  const desc = page.description ? `: ${page.description}` : "";
  return `- [${page.title}](${page.url})${desc}`;
}

function buildLlmsTxt() {
  const lines = [];
  lines.push("# Geometer Documentation");
  lines.push("");
  lines.push(
    "> Geometer gives a business control over what its AI can do. Write the rules in an open file (a Charter, `geometer.charter/1`), test an agent while things go wrong, let Guard check each action before it happens, and check signed records without a network.",
  );
  lines.push("");
  lines.push("## For coding assistants");
  lines.push("");
  lines.push(`- [Skill for coding assistants](https://agents.geometer.dev/skills.md): How a coding assistant works with Geometer.`);
  lines.push(`- [The main guides in one file](${SITE}/llms-full.txt): The Open Standard and the guides for Geometer Agents, as plain Markdown.`);
  lines.push("- A first example in two minutes, without Docker: `npx -y @geometer/cli challenge double-refund` (add `--json` for a program to read).");
  lines.push("- Print the skill for a coding assistant: `npx -y @geometer/cli skill`");
  lines.push("- MCP server that Geometer runs, for a chat in the browser (it only reads and checks rules): `https://mcp.geometer.dev/mcp`");
  lines.push("- MCP server on your own computer, for Claude Code and Cursor: `npx -y @geometer/cli mcp serve`");
  lines.push("");

  // 1. Open Standard
  const standard = shared.find((s) => s.id === "standard");
  lines.push("## Open Standard");
  lines.push("");
  for (const slug of standard.groups.flatMap((g) => g.items ?? [])) {
    lines.push(indexLine(readPage(slug)));
  }
  lines.push("");

  // 2. Six products in exact Geometer order: Agents, Memory, Trust, Commerce, Markets, Quantum
  for (const product of products) {
    lines.push(`## ${product.short}`);
    lines.push("");
    for (const group of product.groups) {
      if (group.autogenerate === "agents/templates") {
        lines.push(`- [Ready-made helpers](${SITE}/agents/templates/): Helpers for bookings, orders, fees and more. Their code is open source.`);
        continue;
      }
      if (group.autogenerate === "agents/guides") {
        lines.push(`- [Selling guides](${SITE}/agents/guides/): For Operators who set up helpers for others (English, Hindi, Malayalam, Kannada).`);
        continue;
      }
      for (const slug of group.items ?? []) {
        lines.push(indexLine(readPage(slug)));
      }
    }
    lines.push("");
  }

  // 3. Notes
  lines.push("## Notes");
  lines.push("");
  for (const slug of listNotesSlugs()) {
    lines.push(indexLine(readPage(slug)));
  }
  lines.push("");

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function buildLlmsFullTxt() {
  const standard = shared.find((s) => s.id === "standard");
  const agents = products.find((p) => p.id === "agents");

  const standardSlugs = standard.groups.flatMap((g) => g.items ?? []);
  const agentsCoreSlugs = agents.groups
    .filter((g) => AGENTS_CORE_GROUPS.has(g.label))
    .flatMap((g) => g.items ?? []);

  const out = [];
  out.push("# Geometer Open Standard & Agents Core Documentation");
  out.push("");
  out.push(
    `> The main guides of Geometer in one file, for coding assistants. A short list of all pages: ${SITE}/llms.txt. The skill for coding assistants: https://agents.geometer.dev/skills.md. Questions: hello@geometer.dev.`,
  );
  out.push("");
  out.push(
    "This file has the Open Standard (`/standard/`) and the main guides of Geometer Agents (`/agents/`). The selling guides, the pages of the ready-made helpers and the guides for single hosts are not in it, to keep it short.",
  );
  out.push("");

  const appendSection = (heading, slugs) => {
    out.push(`# ${heading}`);
    out.push("");
    for (const slug of slugs) {
      const page = readPage(slug);
      out.push(`## ${page.title}`);
      out.push("");
      out.push(`Source: ${page.url}`);
      if (page.description) {
        out.push("");
        out.push(`> ${page.description}`);
      }
      out.push("");
      out.push(cleanMarkdownForLlm(page.body));
      out.push("");
      out.push("---");
      out.push("");
    }
  };

  appendSection("Geometer Open Standard", standardSlugs);
  appendSection("Geometer Agents Core Documentation", agentsCoreSlugs);

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

if (!existsSync(DIST)) {
  throw new Error(`make-llms-txt: ${DIST} does not exist — run \`astro build\` first.`);
}

const llmsTxt = buildLlmsTxt();
const llmsFullTxt = buildLlmsFullTxt();

writeFileSync(join(DIST, "llms.txt"), llmsTxt, "utf8");
writeFileSync(join(DIST, "llms-full.txt"), llmsFullTxt, "utf8");

console.log(
  `Wrote dist/llms.txt (${Buffer.byteLength(llmsTxt, "utf8")} bytes) and dist/llms-full.txt (${Buffer.byteLength(llmsFullTxt, "utf8")} bytes).`,
);
