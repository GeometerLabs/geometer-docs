// Every command on the English pages is one that its program knows, with options that it has, in an order that it reads.
// The programs are not started here. tests/commands.json keeps what they answered (scripts/pull-commands.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { commandsIn, commandsInHtml, problemWith, split } from "../scripts/commands.mjs";

const DOCS = new URL("../src/content/docs/", import.meta.url).pathname;
const kept = JSON.parse(readFileSync(new URL("./commands.json", import.meta.url), "utf8"));

test("the programs know every command on the pages", () => {
  const problems = [];
  for (const page of readdirSync(DOCS, { recursive: true }).filter((file) => /\.mdx?$/.test(file) && !/^(hi|ml|kn)\//.test(file)).sort()) {
    for (const command of commandsIn(readFileSync(join(DOCS, page), "utf8"))) {
      const problem = problemWith(command, kept[command.program]);
      if (problem) problems.push(`${page}:${command.line} ${problem}`);
    }
  }
  assert.deepEqual(problems, [], "If the command is new, run scripts/pull-commands.mjs with the released program.");
});

test("a command is read as a shell reads it", () => {
  assert.deepEqual(split('geo check "my folder" | tee out.txt # a comment'), [["geo", "check", "my folder"], ["tee", "out.txt"]]);
  assert.deepEqual(split("geometer restore <shop> --identity <key file>"), [["geometer", "restore", "<shop>", "--identity", "<key file>"]]);
  assert.deepEqual(
    commandsIn("Run `npx -y @geometer/cli@0.2.5 demo` or:\n\n```sh\nKEY=1 ./geo ci \\\n  --json\n```\n\n```json\ngeo nothing\n```\n").map(({ program, words, line }) => [program, words.join(" "), line]),
    [["geo", "demo", 1], ["geo", "ci --json", 4]],
  );
  assert.deepEqual(
    commandsInHtml('<p>Run <code>geo demo</code></p><pre><code class="sh"><span>geometer</span> restore &lt;shop&gt; \\\n  --identity &quot;my key&quot;</code></pre>').map(({ program, words }) => [program, ...words]),
    [["geo", "demo"], ["geometer", "restore", "<shop>", "--identity", "my key"]],
  );
});

test("an unknown command, an unknown option and an option in the wrong place are found", () => {
  const markets = { paths: { "": { group: true, options: [] }, verify: { options: ["expect-key=", "json"] }, kill: { options: ["mode="] } } };
  const problem = (line) => problemWith(commandsIn(`\`${line}\``)[0], markets);
  assert.equal(problem("geometer-markets verify --json --expect-key <key> ./records"), null);
  assert.match(problem("geometer-markets record checkpoint"), /has no command "record"/);
  assert.match(problem("geometer-markets kill --paper"), /has no option "--paper"/);
  assert.match(problem("geometer-markets verify ./records --expect-key <key>"), /reads options only before other words/);
  assert.match(problem("geometer-markets verify --expect-key --pdf"), /has no option "--pdf"/);
});
