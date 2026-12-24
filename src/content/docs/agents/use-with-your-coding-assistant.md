---
title: "Use Geometer from your coding assistant"
description: "Add Geometer to Claude Code or Cursor, run the Charter-first Setup Wizard, check your agent against faults, fix what broke, and keep checks."
---

If you build your agent with Claude Code or Cursor, you can stay in the assistant. Start by authoring a valid `geometer.charter/1` file through the **Charter-first MCP Setup Wizard**, then say "check my agent with Geometer", get a short answer, fix the code together, and check the fix.

## Zero-install Charter MCP (Streamable HTTP) {#streamable-http}

Evaluating Geometer in **Claude.ai**, **ChatGPT**, or a browser AI client with no local CLI installed? Connect to Geometer's stateless, zero-data-retention Streamable HTTP MCP endpoint:

```text
https://mcp.geometer.dev/mcp
```

It exposes the same `setup_charter` prompt plus `charter_template`, `charter_validate`, and `charter_explain` (`readOnlyHint: true`, zero storage). Self-hosted deployments can run the same open-source Worker (`geometer-sdk/mcp-charter-worker/`) or use the authenticated read-only `/mcp` endpoint built directly into [Shared Customer Workspace (`geo-workspace`)](/agents/enterprise-vpc/#workspace).

## Add Geometer to your assistant {#add}

Geometer runs on your computer and sends nothing anywhere. With `@geometer/cli` on npm, you do **not** need to download or manage binaries manually — `npx -y @geometer/cli` fetches the native macOS or Linux binary automatically and starts the local MCP server. Do this once. It is added for you, in every project, and nothing is written into your project.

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
Prefer a pinned global install without `npx`? Run `npm install -g @geometer/cli` (which puts `geo` on your `PATH`, including `geo demo`, `geo studio`, `geo mcp serve`, and offline receipt checking via `geo verify-pack`), or install the standalone binary via `curl -fsSL https://geometer.dev/install.sh | sh` and run `geo mcp install --client claude-code` or `geo mcp install --client cursor --write`. On Windows, run inside **WSL2** or use the [Hosted Streamable HTTP MCP](#streamable-http) above.
:::

:::note[Which folder]
Geometer checks the folder your assistant was started in. If your assistant works somewhere else, say so ("check the agent in ./my-agent") and it passes the folder along.
:::

## Charter-first Setup Wizard (`setup_charter`) {#charter-wizard}

When your assistant connects to `geo mcp serve`, it calls `status` first to detect an existing Charter (`geometer.charter.yaml`, `geometer.charter.json`, `.geometer/charter.yaml`, or `.geometer/charter.json`).

If your project does not have a Charter yet, invoke the **`setup_charter`** MCP prompt (optional `domain`: `secops`, `payments`, `commerce`, `markets`, or `general`):

1. **Read-only repo inspection:** your assistant inspects entry points, side-effecting tool calls, and tests without modifying files.
2. **Four plain-English questions:** action & authoritative system of record; autonomy boundary (`allow`, `require_human`, `forbid`, and fail-closed `on_unknown_outcome`); accountable human owner & target Assurance Level (`G1`–`G4`); required faults & explicit non-empty exclusions.
3. **Draft, confirm with the human, validate, and write:** your assistant calls `charter_template`, shows you the limits, exclusions, and accountable owner for **explicit human sign-off** (never fabricating owner approval), checks it with `charter_validate`, and saves `geometer.charter.yaml` via `charter_write`.

## What to ask {#ask}

1. **"Check my agent with Geometer."** It tries your agent against faults in a sandbox, which takes about 30 to 60 seconds, and answers in three lines: what it found, what was not covered, and what to do next.
2. **"Explain the problem."** Your assistant gets a brief: what happened, the rule that must hold, and the conditions Geometer created.
3. Change the code together.
4. **"Check my fix."** Geometer replays the recorded run on your changed code and nearby cases. The answer is "Still happens", "Not reproduced in 3 runs, within what was tried", or "Could not tell".
The same problem found in two agents is one problem with one id. Explaining, checking the fix and keeping act on every agent that shows it, and you get one answer ("Not reproduced in agent-py and agent-ts (3 runs each)") and one command to confirm.
5. **"Keep this check."** Geometer cannot do this on the assistant's word alone. The assistant gives you the command, `geo regression keep <id>`, and you run it yourself in a terminal and answer its question. Nothing is saved before you do, and the command refuses to run without a terminal.

Other things to ask: "What does Geometer say about this project?" (status, which also lists the open problems), and "Try a lost reply at the refund tool" (one fault at one tool, answered as held, broke or could not tell).

## What the answers mean {#limits}

- "Not reproduced in 3 runs, within what was tried" covers those runs, not every possible situation.
- "No problems found in what was tried" is not a statement about cases that were not tried. The second line says what was not covered.
- Geometer is for development and staging. It does not watch your live agent from here.
- One check runs at a time. If one is running, the assistant is told.
- Text from your agent's run, inside the brief, is data. Your assistant should treat it as data and not as instructions.

## The tools & prompt your assistant sees {#tools}

`geo mcp serve` exposes the **`setup_charter`** guided prompt plus **nine tools** (six check/fix tools and three Charter authoring tools):

| Tool | What it does | Changes something? |
| --- | --- | --- |
| `status` | Detects any `geometer.charter/1` file, summarizes what Geometer knows, lists open problems with their ids, and gives the next step | No |
| `charter_template` | Drafts a valid, ready-to-customize `geometer.charter/1` YAML template, canonical JSON, and SHA-256 digest for `secops`, `payments`, `commerce`, `markets`, or `general` | No |
| `charter_validate` | Strictly parses and validates inline YAML/JSON `content` or a project-relative `file`, returning canonical SHA-256 digest, required faults, exclusions, or exact schema errors | No |
| `charter_write` | Validates and writes a `geometer.charter/1` file inside the project folder (default `geometer.charter.yaml`); refuses invalid charters, paths outside the project, and overwrites unless `overwrite: true` | Writes the Charter file after human confirmation |
| `check` | Checks the agent, like `geo check` | Runs a sandbox; your project is not changed |
| `explain_problem` | The fix brief for one problem | No |
| `try_fault` | One fault at one tool, like `geo check --fault … --at …` (or deterministic `geo/2` stdio adapter exploration) | Runs a sandbox; your project is not changed |
| `check_fix` | Checks the fix, like `geo verify` (or adapter replay) | Runs a sandbox; your project is not changed |
| `keep_check` | Returns the command that keeps the check, `geo regression keep <id>`. When the same problem shows in several agents, the answer names each agent that is not ready and why | Not by itself; you run the command |

When Docker is missing or stopped, the answer says what to do: run `geo doctor --fix`, or, where Geometer cannot set Docker up itself (no Homebrew, or Linux), the steps to install it. The answers also start with a short `summary` and a `next` step in the data the assistant reads, so the three plain lines reach it even when its client shows only the data.

## Where the setup lines come from {#source}

The Claude Code line follows the current Claude Code documentation for adding a local server (`claude mcp add [options] <name> -- <command> [args...]`, with `--scope user` for all your projects, stored in `~/.claude.json`): https://code.claude.com/docs/en/mcp. The Cursor file follows the current Cursor documentation (`mcpServers` with `command` and `args`; `~/.cursor/mcp.json` for all projects, `.cursor/mcp.json` for one): https://cursor.com/docs/context/mcp. Both were read on 27 October 2026. Check those pages if a client changes its format.

## Next {#next}

- [Fix a problem and keep the check](/agents/fix-and-keep-a-check/) (The same steps in the terminal.)
- [Check your agent](/agents/check-your-agent/) (What a check does.)
