---
title: "Use Geometer from your coding assistant"
description: "Add Geometer to Claude Code or Cursor, write your rules with its help, check your agent and fix what broke."
---

If you build your agent with Claude Code or Cursor, you can stay in the assistant. It inspects your project read-only, asks you four questions and writes your rules into a file, the [Charter](/standard/charter/). Then you say “check my agent with Geometer”, get a short answer, fix the code together, and check the fix.

## Start in two minutes without Docker {#challenge-and-skill}

Before connecting a sandbox or Docker, you and your coding assistant can try a real failure and load Geometer's full playbook directly:

- **Two-minute double-refund challenge (zero Docker, zero keys):** Run this in any terminal to see a lost reply trigger a double refund and inspect the ledger-reconciled fix. Add `--json` when running from an assistant.

```sh
npx -y @geometer/cli challenge double-refund
```

- **Geometer coding-assistant skill & docs index:** Print the versioned skill right from the CLI, or point your assistant to the hosted Markdown skill and LLM documentation index.

```sh
npx -y @geometer/cli skill
```

  - Skill file: `https://agents.geometer.dev/skills.md`
  - Docs index for LLMs: `https://docs.geometer.dev/llms.txt` (full Open Standard and Agents core Markdown at `https://docs.geometer.dev/llms-full.txt`)

- **Map your project before editing anything:** Run `geo map` to see your project's agents, tools, and boundaries in one read-only view, and run `geo effects` to list the consequential actions (refunds, messages, deletes, ledger writes) that need a Charter first.

## Write your rules in Claude.ai or ChatGPT {#streamable-http}

If you use **Claude.ai**, **ChatGPT** or another AI chat in the browser and have installed nothing, you can still write your rules. Connect the chat to Geometer's online address. It keeps no data.

```text
https://mcp.geometer.dev/mcp
```

It offers the same `setup_charter` question guide, and the tools `charter_template`, `charter_validate` and `charter_explain`. They only read (`readOnlyHint: true`) and store nothing. If you host it yourself, run the same open-source Worker (`geometer-sdk/mcp-charter-worker/`), or use the `/mcp` address in [geo-workspace](/agents/enterprise-vpc/#workspace), which needs a sign-in and only reads.

## Add Geometer to your assistant {#add}

Geometer runs on your computer and sends nothing anywhere. You do **not** need to download a program by hand. `npx -y @geometer/cli` fetches the right one for macOS or Linux and starts it. It connects to your assistant over MCP, the way many AI tools connect to other programs. Do this once. It is added for you, in every project, and nothing is written into your project.

For **Claude Code**, run this in a terminal:

```sh
claude mcp add --scope user geometer -- npx -y @geometer/cli mcp serve
```

For **Cursor** or **VS Code**, add this under `mcpServers` in `~/.cursor/mcp.json` or your project `.mcp.json`:

```json
{
  "mcpServers": {
    "geometer": { "command": "npx", "args": ["-y", "@geometer/cli", "mcp", "serve"] }
  }
}
```

Restart the assistant.

:::tip[Global install or standalone binary]
Do you prefer one fixed version without `npx`? Run `npm install -g @geometer/cli`. That puts `geo` on your `PATH`, with `geo demo`, `geo studio`, `geo mcp serve` and `geo verify-pack` (which checks a record without a network). Or install the program itself via `curl -fsSL https://geometer.dev/install.sh | sh` and run `geo mcp install --client claude-code` or `geo mcp install --client cursor --write`. On Windows, run inside **WSL2** or use the [online address](#streamable-http) above.
:::

:::note[Which folder]
Geometer checks the folder your assistant was started in. If your assistant works somewhere else, say so ("check the agent in ./my-agent") and it passes the folder along.
:::

## Let the assistant write your rules with you {#charter-wizard}

The assistant first looks for a rules file (the Charter) in your project. If there is none, you start the guide called **`setup_charter`**. The assistant reads your code, asks you four questions and drafts the file. Nothing is saved until a person agrees to it.

1. **It reads your code and changes nothing.** It finds where the program starts, which calls change something and which tests exist.
2. **It asks four questions in plain English.** What is the action, and which of your records says what really happened? What may AI do alone, what needs a person, what is not allowed, and what happens when the result is unknown? Who is responsible, and which level do you aim for (`G1` to `G4`)? Which failures must be tested, and what is left out? The list of what is left out cannot be empty.
3. **You agree, then it saves.** It shows you the limits, what is left out and who is responsible, and asks a person to agree. It never makes up that agreement. Then it checks the file and saves `geometer.charter.yaml`.

<details>
<summary>In technical terms</summary>

On connect to `geo mcp serve`, the assistant calls `status` first to find an existing Charter (`geometer.charter.yaml`, `geometer.charter.json`, `.geometer/charter.yaml`, or `.geometer/charter.json`). If there is none, invoke the **`setup_charter`** MCP prompt (optional `domain`: `secops`, `payments`, `commerce`, `markets`, or `general`). The questions cover the action and authoritative system of record; the autonomy boundary (`allow`, `require_human`, `forbid`, and `on_unknown_outcome`, which never retries by itself); the accountable human owner and target Assurance Level; and the required faults and non-empty exclusions. The assistant calls `charter_template`, gets explicit human sign-off, checks the file with `charter_validate`, and saves it with `charter_write`.

</details>

## What to ask {#ask}

1. **"Check my agent with Geometer."** It makes things go wrong on purpose while your agent works in a closed-off test area (a sandbox). This takes about 30 to 60 seconds. The answer has three lines: what it found, what was not covered, and what to do next.
2. **"Explain the problem."** Your assistant gets a brief: what happened, the rule that must hold, and the conditions Geometer created.
3. Change the code together.
4. **"Check my fix."** Geometer replays the recorded run on your changed code and nearby cases. The answer is "Still happens", "Not reproduced in 3 runs, within what was tried", or "Could not tell".
5. **"Keep this check."** Geometer cannot do this on the assistant's word alone. The assistant gives you the command, `geo regression keep <id>`, and you run it yourself in a terminal and answer its question. Nothing is saved before you do, and the command refuses to run without a terminal.

If two agents show the same problem, it is one problem with one id. "Explain", "check my fix" and "keep" then apply to every agent that shows it. You get one answer ("Not reproduced in agent-py and agent-ts (3 runs each)") and one command to confirm.

Other things to ask: "What does Geometer say about this project?" (status, which also lists the open problems), and "Try a lost reply at the refund tool" (one fault at one tool, answered as held, broke or could not tell).

## What the answers mean {#limits}

- "Not reproduced in 3 runs, within what was tried" covers those runs, not every possible situation.
- "No problems found in what was tried" is not a statement about cases that were not tried. The second line says what was not covered.
- The assistant does not watch your live agent from here.
- One check runs at a time. If one is running, the assistant is told.
- Text from your agent's run, inside the brief, is data. Your assistant should treat it as data and not as instructions.

## The tools your assistant gets {#tools}

The table is for the curious and for developers. `geo mcp serve` offers the **`setup_charter`** question guide and **nine tools**: six to check and fix, and three to write the rules file. The last column says what each one changes.

| Tool | What it does | Changes something? |
| --- | --- | --- |
| `status` | Finds any `geometer.charter/1` file, sums up what Geometer knows, lists open problems with their ids, and gives the next step | No |
| `charter_template` | Drafts a valid, ready-to-customize `geometer.charter/1` YAML template, canonical JSON, and SHA-256 digest for `secops`, `payments`, `commerce`, `markets`, or `general` | No |
| `charter_validate` | Checks YAML/JSON given as `content`, or a `file` in the project. Returns the SHA-256 digest, the required faults and exclusions, or the exact errors | No |
| `charter_write` | Validates and writes a `geometer.charter/1` file inside the project folder (default `geometer.charter.yaml`); refuses invalid charters, paths outside the project, and overwrites unless `overwrite: true` | Writes the Charter file after human confirmation |
| `check` | Checks the agent, like `geo check` | Runs a sandbox; your project is not changed |
| `explain_problem` | The fix brief for one problem | No |
| `try_fault` | One fault at one tool, like `geo check --fault … --at …` (or a repeatable run through the `geo/2` stdio adapter) | Runs a sandbox; your project is not changed |
| `check_fix` | Checks the fix, like `geo verify` (or adapter replay) | Runs a sandbox; your project is not changed |
| `keep_check` | Returns the command that keeps the check, `geo regression keep <id>`. When the same problem shows in several agents, the answer names each agent that is not ready and why | Not by itself; you run the command |

Geometer needs Docker, a program that runs the closed-off test area. When Docker is missing or stopped, the answer says what to do: run `geo doctor --fix`, or, where Geometer cannot set Docker up itself (no Homebrew, or Linux), the steps to install it. The answers also start with a short `summary` and a `next` step in the data the assistant reads, so the three plain lines reach it even when its client shows only the data.

## Where the setup lines come from {#source}

The Claude Code line follows the current Claude Code documentation for adding a local server (`claude mcp add [options] <name> -- <command> [args...]`, with `--scope user` for all your projects, stored in `~/.claude.json`): https://code.claude.com/docs/en/mcp. The Cursor file follows the current Cursor documentation (`mcpServers` with `command` and `args`; `~/.cursor/mcp.json` for all projects, `.cursor/mcp.json` for one): https://cursor.com/docs/context/mcp. Both were read on 27 October 2026. Check those pages if a client changes its format.

## Next {#next}

- [Quickstart](/agents/quickstart/) (Try the double-refund challenge, the demo, or Studio in two minutes.)
- [Fix a problem and keep the check](/agents/fix-and-keep-a-check/) (The same steps in the terminal.)
- [Check your agent](/agents/check-your-agent/) (What a check does.)
