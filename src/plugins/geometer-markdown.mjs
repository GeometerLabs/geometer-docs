// Two small remark plugins for the docs' Markdown.
//
// 1. headingIds: the docs were written with stable anchor ids ("## The panel {#panel}") so links like /set-up-a-shop/#panel
//    never break when a heading is reworded. Starlight would derive ids from the heading text instead, so this plugin reads the
//    trailing {#id}, strips it from the text and sets the id.
// 2. fillPrices: user docs and guides name prices as placeholders ({{plan.basic.fee}}), never as typed numbers. The numbers live
//    only in the agents repository's prices/*.json (the newest file that is not a proposal). The build fills them and fails, naming
//    the page, on an id the list does not have, so a docs page cannot show a stale or empty number. A "${{ ... }}" is GitHub
//    Actions syntax in a code block, not a placeholder, and is left alone.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DEFAULT_CANDIDATES = [
  resolve(ROOT, "../geometer-packs/templates"),
  resolve(ROOT, "../../geometer-packs/templates"),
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
        const m = last?.type === "text" && last.value.match(/\s*\{#([a-z0-9-]+)\}$/);
        if (m) {
          last.value = last.value.slice(0, -m[0].length);
          node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id: m[1] } };
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
