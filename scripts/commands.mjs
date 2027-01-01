// The commands that our pages show, compared with what each program says in its own help.
// A reader copies a command and runs it. So a command that the released program does not know must not reach a page.
// scripts/pull-commands.mjs asks the released programs and keeps their answers in tests/commands.json. tests/commands.test.mjs reads every page
// with the functions below and compares. The websites use the same reader and the same answers for their own pages. Nothing here starts a program.

/** The programs whose commands we check. `optionsFirst`: written in Go, where an option after the first other word is not read. */
export const PROGRAMS = {
  geo: {},
  "geo-guard": {},
  "geo-verify": {},
  geometer: {},
  "geometer-memory": {},
  "memory-verify": {},
  geometerdb: {},
  "geometer-commerce": { optionsFirst: true },
  "commerce-verify": { optionsFirst: true },
  "commerce-lint": { optionsFirst: true },
  "geometer-markets": { optionsFirst: true },
  "geometer-markets-verify": { optionsFirst: true },
  "geometer-quantum": { optionsFirst: true },
  "quantum-scan": { optionsFirst: true },
  "quantum-verify": { optionsFirst: true },
};

/** Code blocks that hold commands. A block without a language does too. */
const SHELL = new Set(["", "sh", "bash", "shell", "console", "text", "powershell"]);
const PLAIN = /^[a-z][a-z0-9-]*$/;

/** One shell line as simple commands, each a list of words. It knows quotes, comments, pipes, `&&`, `$(…)` and a placeholder such as `<key file>`. */
export function split(line) {
  const commands = [[]];
  let word = null;
  const end = () => {
    if (word !== null) commands.at(-1).push(word);
    word = null;
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "'" || c === '"') {
      const close = line.indexOf(c, i + 1);
      if (close === -1) break;
      word = (word ?? "") + line.slice(i + 1, close);
      i = close;
    } else if (c === "<" && /^<[^<>\n]+>/.test(line.slice(i))) {
      const close = line.indexOf(">", i);
      word = (word ?? "") + line.slice(i, close + 1);
      i = close;
    } else if (c === "$" && line[i + 1] === "(") {
      // The inner command counts as one of its own: $(geo …).
      const close = line.indexOf(")", i);
      commands.splice(-1, 0, ...split(line.slice(i + 2, close === -1 ? undefined : close)));
      word = (word ?? "") + "$(…)";
      i = close === -1 ? line.length : close;
    } else if (/\s/.test(c)) end();
    else if (c === "#" && word === null) break;
    else if ("|;&><()".includes(c)) {
      end();
      commands.push([]);
    } else word = (word ?? "") + c;
  }
  end();
  return commands.filter((words) => words.length > 0);
}

/** The program and its words, when one of ours is called: `FOO=1 sudo ./geo.exe check` is `geo` with `check`. */
function called(words) {
  let rest = [...words];
  while (rest.length && (/^[A-Z_][A-Z0-9_]*=/.test(rest[0]) || rest[0] === "sudo" || rest[0] === "$" || rest[0] === "export")) rest = rest.slice(1);
  if (rest[0] === "npx") {
    rest = rest.slice(1).filter((word, i) => !(i < 1 && /^(-y|--yes)$/.test(word)));
    const name = (rest[0] ?? "").replace(/(?<=.)@[\w.^~-]+$/, "");
    const program = { "@geometer/cli": "geo", geometerdb: "geometerdb", "@geometer/quantum-scan": "quantum-scan" }[name];
    return program ? { program, words: rest.slice(1) } : null;
  }
  const program = (rest[0] ?? "").replace(/^.*[\\/]/, "").replace(/\.exe$/, "");
  return Object.hasOwn(PROGRAMS, program) ? { program, words: rest.slice(1) } : null;
}

/** Every command of our programs on one Markdown page, with its line. */
export function commandsIn(markdown) {
  const found = [];
  const take = (code, line) => {
    for (const words of split(code)) {
      const command = called(words);
      if (command?.words.length) found.push({ ...command, line });
    }
  };
  const lines = markdown.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const fence = /^\s*(`{3,})\s*([\w-]*)/.exec(lines[i]);
    if (fence) {
      const shell = SHELL.has(fence[2]);
      for (i++; i < lines.length && !lines[i].trim().startsWith(fence[1]); i++) {
        if (!shell) continue;
        const start = i;
        let code = lines[i];
        while (/\\\s*$/.test(code) && i + 1 < lines.length) code = code.replace(/\\\s*$/, " ") + lines[++i];
        take(code, start + 1);
      }
    } else for (const [, code] of lines[i].matchAll(/(?<!`)`([^`]+)`(?!`)/g)) take(code, i + 1);
  }
  return found;
}

/** Every command of our programs on a built page. There each <code> holds what a reader can copy: one command, or several lines. */
export function commandsInHtml(html) {
  const marks = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#x27;": "'", "&#39;": "'", "&amp;": "&" };
  return [...html.matchAll(/<code[^>]*>([\s\S]*?)<\/code>/g)].flatMap(([, code]) =>
    commandsIn(`\`\`\`sh\n${code.replace(/<[^>]+>/g, "").replace(/&(?:lt|gt|quot|amp|#x27|#39);/g, (mark) => marks[mark])}\n\`\`\``),
  );
}

const optionName = (word) => word.replace(/^-{1,2}/, "").replace(/=.*$/s, "");

/** What is wrong with a command, in a few words, or null. `known` is this program's part of tests/commands.json. */
export function problemWith({ program, words }, known) {
  if (!known) return `no answers of ${program} are kept`;
  const path = [];
  while (words[path.length] && Object.hasOwn(known.paths, [...path, words[path.length]].join(" "))) path.push(words[path.length]);
  const here = path.join(" ");
  const next = words[path.length];
  if (words[0] === "help") return null;
  if (known.paths[here]?.group && next !== undefined && PLAIN.test(next)) return `${program}${here && ` ${here}`} has no command "${next}"`;
  const options = new Map();
  for (let i = 0; i <= path.length; i++) for (const option of known.paths[path.slice(0, i).join(" ")]?.options ?? []) options.set(option.replace("=", ""), option.endsWith("="));
  let other = null;
  for (let i = path.length; i < words.length; i++) {
    const word = words[i];
    if (word === "--") break;
    if (!/^-{1,2}[A-Za-z]/.test(word)) {
      if (!/^(\[|…|\.\.\.)/.test(word)) other ??= word;
      continue;
    }
    const name = optionName(word);
    if (["help", "h", "version", "V", "v"].includes(name)) continue;
    if (!options.has(name)) return `${program}${here && ` ${here}`} has no option "${word.replace(/=.*$/s, "")}"`;
    if (PROGRAMS[program].optionsFirst && other !== null) return `"${word}" stands after "${other}", and ${program} reads options only before other words`;
    // The next word is the value, unless it is an option itself: in `--pdf --out page.pdf` nothing follows `--pdf`.
    if (options.get(name) && !word.includes("=") && !/^-{1,2}[A-Za-z]/.test(words[i + 1] ?? "")) i++;
  }
  return null;
}
