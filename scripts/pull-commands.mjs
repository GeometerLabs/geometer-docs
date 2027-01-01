#!/usr/bin/env node
// Asks our released programs about every command that the pages show, and keeps the answers in tests/commands.json.
// Run it after a release, or when a page shows a command that is new. Give each program that changed:
//   node scripts/pull-commands.mjs geometer-markets=/path/to/geometer-markets "geometer=node /path/to/bundle/geometer.ts"
// The websites show commands too, and compare them with the same answers. PAGES=<folder of built pages> reads those as well.
// It only ever asks for help, and it asks about a word only when the help of the command before it names that word. So it never starts anything else.
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { PROGRAMS, commandsIn, commandsInHtml } from "./commands.mjs";

const DOCS = fileURLToPath(new URL("../src/content/docs", import.meta.url));
const KEPT = fileURLToPath(new URL("../tests/commands.json", import.meta.url));
const kept = existsSync(KEPT) ? JSON.parse(readFileSync(KEPT, "utf8")) : {};
const home = mkdtempSync(join(tmpdir(), "help-"));
// These two print all their help at once, and read a word after a command as its argument.
const ALL_AT_ONCE = { geometer: ["help"], "geo-guard": ["--help"] };
// `geo --help` names only the usual commands.
const FIRST = { geo: ["help", "--all"] };
// What the program has, and its help leaves out.
const NOT_IN_HELP = {
  geometer: "\n  backup-key <file>   the key of the bucket that holds the copies\n  --snapshots-url <url> --snapshots-endpoint <url> --age-identity-out <file>\n",
};
// This command does two things, and its own help names two other helps for the options.
const MORE_HELP = { "geometer-markets": { connect: [["connect", "claude", "--help"], ["address", "connect", "--help"]] } };

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The options in a help text: `name=` takes a value, `name` does not. Go writes `-name string`, the others `--name <VALUE>` or `[--name VALUE]`. */
function optionsIn(text) {
  const found = new Map();
  for (const [, name, value] of text.matchAll(/(?<![\w-])--?([A-Za-z][\w-]*)(?:[ =](<[^>\n]+>|(?!or\b|and\b|is\b|to\b)[A-Za-z"][\w|./:,"{}<>-]*))?/g)) {
    found.set(name, found.get(name) || value !== undefined);
  }
  return [...found].map(([name, value]) => (value ? `${name}=` : name)).sort();
}

/** The part of a help text about one command: its own line, and the lines under it that stand further in. */
function partAbout(text, program, path) {
  const starts = new RegExp(`^(\\s*)(?:${escape(program)} )?${escape(path)}(?=[\\s|,]|$)`);
  const lines = text.split("\n");
  const part = [];
  for (let i = 0; i < lines.length; i++) {
    const start = starts.exec(lines[i]);
    if (!start) continue;
    part.push(lines[i]);
    while (i + 1 < lines.length && /^\s*/.exec(lines[i + 1])[0].length > start[1].length + 4) part.push(lines[++i]);
  }
  return part.join("\n");
}

/** Does this help text name `word` as a command after `path`? */
function names(text, program, path, word) {
  const before = path ? `(?:${escape(program)} )?${escape(path)} ` : `(?:${escape(program)} )?`;
  return [
    new RegExp(`^\\s+${escape(word)}(?:\\s{2,}|\\s*$|, | <| \\[)`, "m"), // "  start       What it does"
    new RegExp(`^\\s*(?:usage: |Usage: )?${before}(?:[<\\[]?[\\w-]+ ?\\| ?)*[<\\[]?${escape(word)}(?=[\\s|>\\],]|$)`, "m"), // "  report make [--scope NAME]", "connect <claude|cursor>", "backup now | drill"
    ...(path ? [new RegExp(`\\b${escape(path)} ${escape(word)} [<\\[]`), new RegExp("`" + escape(word) + "[` ]")] : []), // "agent go-live <name>" in a sentence, "`keep` (keep the last try)"
  ].some((form) => form.test(text));
}

/** What a program prints. Some end a help text with an error code, and that is fine. A program that does not start is not. */
const ask = (command, words) =>
  new Promise((done, failed) => {
    const [file, ...first] = command.split(" ");
    const env = { ...process.env, HOME: home, GEO_HOME: home, GEOMETER_SERVER: home, NO_COLOR: "1" };
    execFile(file, [...first, ...words], { encoding: "utf8", timeout: 20_000, cwd: home, env }, (error, stdout, stderr) =>
      typeof error?.code === "string" || error?.killed ? failed(error) : done(`${stdout}\n${stderr}`),
    );
  });

function reader(name, command) {
  const seen = new Map();
  return async (asked) => {
    const path = name in ALL_AT_ONCE ? "" : asked;
    if (!seen.has(path)) {
      const args = ALL_AT_ONCE[name] ?? (path ? undefined : FIRST[name]) ?? [...path.split(" ").filter(Boolean), "--help"];
      const answers = await Promise.all([args, ...(MORE_HELP[name]?.[path] ?? [])].map((words) => ask(command, words)));
      // geo-guard names all its commands on one line, with a bar between them.
      seen.set(path, `${answers.join("\n")}${NOT_IN_HELP[name] ?? ""}`.replace(/^usage: .*$/m, (line) => line.replace(/^usage: /, "  ").replaceAll(" | ", "\n  ")));
    }
    return seen.get(path);
  };
}

const pages = readdirSync(DOCS, { recursive: true }).filter((file) => /\.mdx?$/.test(file) && !/^(hi|ml|kn)\//.test(file));
const used = pages.flatMap((page) => commandsIn(readFileSync(join(DOCS, page), "utf8")));
if (process.env.PAGES) {
  for (const file of readdirSync(process.env.PAGES, { recursive: true }).filter((name) => /\.(?:html|md|txt)$/.test(name)))
    used.push(...(file.endsWith(".html") ? commandsInHtml : commandsIn)(readFileSync(join(process.env.PAGES, file), "utf8")));
}
/** Everything that we keep about one program, given as `name=command`. */
async function pull(pair) {
  const at = pair.indexOf("=");
  const name = pair.slice(0, at);
  const command = pair.slice(at + 1);
  if (!Object.hasOwn(PROGRAMS, name)) throw new Error(`${name} is not in the list of programs in scripts/commands.mjs`);
  const help = reader(name, command);
  const paths = { "": null };
  // The commands on the pages, and the ones that we asked about before: a website may use them.
  const asked = [...used.filter((command) => command.program === name).map(({ words }) => words), ...Object.keys(kept[name]?.paths ?? {}).map((path) => path.split(" "))];
  for (const words of asked) {
    let path = "";
    for (const word of words) {
      if (!/^[a-z][a-z0-9-]*$/.test(word) || ![await help(path), await help("")].some((text) => names(text, name, path, word))) break;
      path = `${path} ${word}`.trim();
      paths[path] = null;
    }
  }
  for (const path of Object.keys(paths)) {
    const whole = await help(path);
    // `geometer` reads every option with every command. The others read the options that stand under the command.
    const text = name === "geo-guard" && path ? partAbout(whole, name, path) : whole + (path ? partAbout(await help(""), name, path) : "");
    // A command that holds others: a word after it that it does not name is a mistake, not an argument.
    const group = Object.keys(paths).some((other) => other !== path && other.startsWith(path ? `${path} ` : "")) || /^(Commands|Subcommands):/m.test(name in ALL_AT_ONCE ? "" : whole);
    paths[path] = { ...(group ? { group: true } : {}), options: optionsIn(path || !(name in ALL_AT_ONCE) ? text : "") };
  }
  const version = /\d+\.\d+\.\d+/.exec(await ask(command, ["--version"]));
  kept[name] = { version: version?.[0] ?? null, paths: Object.fromEntries(Object.entries(paths).sort()) };
  console.log(`${name} ${version?.[0] ?? ""}: ${Object.keys(paths).length - 1} commands`);
}

await Promise.all(process.argv.slice(2).map(pull));
rmSync(home, { recursive: true, force: true });
// One line for a command, so that a change is easy to read.
const lines = Object.keys(kept).sort().map((name) => `  ${JSON.stringify(name)}: {\n    "version": ${JSON.stringify(kept[name].version)},\n    "paths": {\n${Object.entries(kept[name].paths).map(([path, answer]) => `      ${JSON.stringify(path)}: ${JSON.stringify(answer)}`).join(",\n")}\n    }\n  }`);
writeFileSync(KEPT, `{\n${lines.join(",\n")}\n}\n`);
execFileSync(process.execPath, ["--test", fileURLToPath(new URL("../tests/commands.test.mjs", import.meta.url))], { stdio: "inherit" });
