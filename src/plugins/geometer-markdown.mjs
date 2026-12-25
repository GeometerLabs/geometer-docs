// Five small plugins for the docs' Markdown. Astro keeps the finished pages in a cache, and a change in this file does not clear it:
// after a change here, build once with `npx astro build --force`.
//
// 1. headingIds: the docs were written with stable anchor ids ("## The panel {#panel}") so links like /set-up-a-shop/#panel
//    never break when a heading is reworded. Starlight would derive ids from the heading text instead, so this plugin reads the
//    trailing {#id}, strips it from the text and sets the id.
// 2. fillPrices: user docs and guides name prices as placeholders ({{plan.basic.fee}}), never as typed numbers. The numbers live
//    only in the agents repository's prices/*.json (the newest file that is not a proposal). The build fills them and fails, naming
//    the page, on an id the list does not have, so a docs page cannot show a stale or empty number. A "${{ ... }}" is GitHub
//    Actions syntax in a code block, not a placeholder, and is left alone.
// 3. tables (a rehype plugin): puts each table in a <div class="table"> that scrolls on its own, and writes the column's heading on each
//    cell (data-label), so that on a phone every row can become a short list that still says what each value is. A table of two columns
//    needs no labels there: the first cell is the name and the second is what it means. The styles are in src/styles/geometer.css.
// 4. wrapText: a command's form or a sentence in a plain text block is one long line, and on a phone most of it was out of sight. A text
//    block of up to three lines now wraps. A longer one may be a drawing or a table, so it keeps its lines and scrolls.
// 5. answers (a rehype plugin): a list item that starts with **Goes ahead**, **Waits for a person** or **Stopped** gets the mark of that
//    answer (the marks of the callouts). The words stay in the text, so the answer is never told by colour or shape alone.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
// The checkout that holds prices/, beside this repository (or two levels up from a git worktree), as in scripts/pull-agents.mjs.
const DEFAULT_CANDIDATES = [
  resolve(ROOT, "../geometer-packs"),
  resolve(ROOT, "../../geometer-packs"),
  resolve(ROOT, "../agents"),
  resolve(ROOT, "../../agents"),
];
const AGENTS = resolve(
  process.env.AGENTS_DIR ??
    DEFAULT_CANDIDATES.find((p) => existsSync(join(p, "prices"))) ??
    DEFAULT_CANDIDATES[0],
);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

let list;
function priceList() {
  if (list) return list;
  const dir = join(AGENTS, "prices");
  const files = readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse();
  for (const f of files) {
    const l = JSON.parse(readFileSync(join(dir, f), "utf8"));
    if (l.status !== "proposed") return (list = l);
  }
  throw new Error(`No price list in force in ${dir}`);
}
const grouped = (n, d = 0) => n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });
function format(id, r) {
  if (r.micro !== undefined) { const p = r.micro / 10_000; return `₹${grouped(p / 100, p % 100 === 0 ? 0 : 2)}`; }
  if (r.count !== undefined) return grouped(r.count);
  throw new Error(`{{${id}}} is a share of a payment; the docs say it in words`);
}
const PLACEHOLDER = /(\$?)\{\{([a-z0-9][a-z0-9.-]*)\}\}/g;

export function fillPrices() {
  return (tree, file) => {
    const walk = (node) => {
      if (typeof node.value === "string" && node.value.includes("{{")) {
        node.value = node.value.replace(PLACEHOLDER, (whole, dollar, id) => {
          if (dollar) return whole;
          const l = priceList();
          if (id === "date") { const [y, m, d] = l.date.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; }
          const r = l.rates[id];
          if (!r) throw new Error(`${file.path}: {{${id}}} is not in the price list of ${l.date}`);
          return format(id, r);
        });
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

export function headingIds() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === "heading") {
        const last = node.children[node.children.length - 1];
        const m = last?.type === "text" && last.value.match(/\s*\{#([a-z0-9_\u2014-]+)\}$/);
        if (m) {
          last.value = last.value.slice(0, -m[0].length);
          // Astro has already turned "--" into a dash here; an id such as "1-install--start" gets its two hyphens back.
          node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id: m[1].replaceAll("\u2014", "--") } };
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

export function wrapText() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === "code" && /^(text|txt)?$/.test(node.lang ?? "") && node.value.split("\n").length < 4) node.meta = `${node.meta ?? ""} wrap`.trim();
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

const ANSWERS = { "Goes ahead": "goes", "Waits for a person": "waits", "Stopped": "stopped" };

export function answers() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === "element" && node.tagName === "li") {
        // A list with blank lines puts each item in a paragraph; the word is then the paragraph's first child.
        const [first, ...rest] = node.children;
        const answer = first?.tagName === "strong" && ANSWERS[words(first)];
        if (answer) {
          node.properties = { ...node.properties, className: ["answer", `answer-${answer}`] };
          node.children = [first, { type: "element", tagName: "span", properties: {}, children: rest }];
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

const elements = (node, name) => (node.children ?? []).filter((c) => c.type === "element" && c.tagName === name);
const words = (node) => (node.type === "text" ? node.value : (node.children ?? []).map(words).join("")).trim();

export function tables() {
  return (tree) => {
    const walk = (parent) => {
      parent.children?.forEach((node, i) => {
        if (node.type !== "element" || node.tagName !== "table") return walk(node);
        const heads = elements(node, "thead").flatMap((h) => elements(h, "tr")).flatMap((r) => elements(r, "th")).map(words);
        if (heads.length > 2) {
          for (const row of elements(node, "tbody").flatMap((b) => elements(b, "tr"))) {
            elements(row, "td").forEach((cell, c) => {
              if (c > 0 && heads[c]) cell.properties = { ...cell.properties, dataLabel: heads[c] };
            });
          }
        }
        parent.children[i] = { type: "element", tagName: "div", properties: { className: ["table"] }, children: [node] };
      });
    };
    walk(tree);
  };
}
