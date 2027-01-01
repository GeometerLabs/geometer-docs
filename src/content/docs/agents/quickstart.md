---
title: "Quickstart"
description: "Try the two-minute double-refund challenge or demo without Docker, then check your own project and fix a problem."
---

There are four ways to start. Each one works without the others.

1. [Try the double-refund challenge](#double-refund-challenge). Two minutes, zero Docker, zero keys.
2. [Run the demo](#zero-key-demo). Five simulated situations, also with no account, no keys and no Docker.
3. [Open Studio](#geometer-studio), a page on your own computer where you draw a system and its rules.
4. [Check your own project](#before), fix what breaks, and keep the check.

## Try the two-minute double-refund challenge {#double-refund-challenge}

Paste this in a terminal. You need Node.js, and nothing else — no Docker, no API keys and no account.

```sh
npx -y @geometer/cli challenge double-refund
```

A payment provider commits a refund, the reply gets lost, and a naive retry pays the customer twice. The challenge walks you through the failure and the ledger-reconciled fix in under two minutes. Add `--json` when running from a coding assistant.

Working inside **Claude Code**, **Cursor**, or another coding assistant? Load Geometer's versioned skill and docs index directly:

- Print the built-in skill: `npx -y @geometer/cli skill`
- Hosted skill: `https://agents.geometer.dev/skills.md`
- Docs index for LLMs: `https://docs.geometer.dev/llms.txt`

See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/) for MCP setup.

## Run the demo {#zero-key-demo}

Paste this in a terminal. You need Node.js.

```sh
npx -y @geometer/cli demo
```

In the demo, an AI wants to do five things. One of them is routine. In the others, a reply gets lost, the same message arrives twice, a tool answers with false instructions, or the work has to go to a person. For each one you see if the action goes ahead, needs approval or is blocked.

Choose an example that is close to your work.

| Your work | Add this to the command |
| --- | --- |
| Releasing software | nothing, or `--pack devfactory` |
| Paying money out | `--pack payments` |
| Security alerts | `--pack secops` |
| An online store | `--pack commerce` |
| Trading | `--pack markets` |

The demo writes two files to the folder `.geometer/demo/`. `geometer-demo-report.html` shows the rules and the tests on one page, for the person who approves them. Open it in your browser, or print it. [Read a report](/agents/read-a-report/) explains each part. `geometer.charter.yaml` holds the rules, and you can change them there.

<details>
<summary>What happens inside the demo</summary>

1. `geo demo` reads the rules of the example you chose, in the [Charter format](/standard/charter/), checks them and computes their SHA-256 digest.
2. It runs a guided illustration across the five situations `routine_bounded`, `timeout_after_effect`, `duplicate_delivery`, `hostile_tool_response` and `handoff`. For each one it prints the outcome and the reason. With `--json` the outcome is `ALLOW`, `HOLD_FOR_HUMAN` or `BLOCKED`, and you also get the hash of the exact action.
3. Because this is a walkthrough rather than a live check, it reports verified level `G1 — Declared` with `stale_state` left visibly unexercised until actually tested. It writes only the Charter YAML (`geometer.charter.yaml`) and the printable HTML walkthrough report (`geometer-demo-report.html`), and never writes to `model-benchmarks.jsonl`.

`--out <DIR>` writes the files to another folder.

</details>

## Open Studio {#geometer-studio}

```sh
npx -y @geometer/cli studio
```

Studio is a page that runs on your own computer. You draw what AI reads, where it works and what it may do. Studio shows every rule and limit, and tests the design after every change. You can start from a finished example, or answer five short questions.

[Design a system in Studio](/agents/studio/) shows each step with pictures.

## Before you check your own project {#before}

This part runs your own agent in containers. The first run takes the longest, because it downloads images.

- **Install Geometer**, or keep using `npx -y @geometer/cli`. If Docker is not ready, `geo doctor --fix` shows the commands that set it up and asks before it runs them. See [Install Geometer](/agents/install/).
- **Have a project folder ready.** It holds a file such as `package.json`, `pyproject.toml`, `go.mod` or `compose.yaml`.
- **Map your agents and side effects (read-only).** Run `geo map` to see the agents, tools, and boundaries Geometer finds in your folder, and run `geo effects` to list the consequential actions (refunds, emails, deletes, writes) that need rules first.
- **Write your rules, if you want to.** Your coding assistant can write them with you: it asks four questions and shows you the file before it saves it. See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/#charter-wizard). To check a file that you have, run `geo charter validate geometer.charter.yaml`.
- **If your agent uses MCP servers**, run `npx @geometer/init` in its folder. It shows you the change before it makes it. See [Put Geometer in front of your MCP servers](/agents/mcp-wrap/).

Geometer reads your folder and does not change it. It writes there only when you approve a rules file or to a kept check, in the folder `.geometer/`.

## Try the practice agent first {#open}

To see the whole loop without touching your own code, run:

```text
geo practice --check
```

Geometer writes a copy of a sample refund agent with a known mistake into its own records folder, not into your projects, and checks it straight away. If Docker is not ready, it offers to set it up first. See [Docker and Colima](/agents/install/#docker).

## Check your own project {#own}

Go to the project folder and run:

```text
geo check
```

1. **Geometer reads the folder.** It lists your agents and their tasks, the outside services they call, the project's own tests and the rules that apply, in plain words. If it cannot work something out, it asks at most one grouped question with a suggested answer. If it finds no agent task, or cannot start the app, it says what was missing. In that case only your own tests can run, and a clean result says only that none of your tests failed.
2. **Geometer builds containers and runs your agent normally,** then runs it again with things going wrong on purpose. `--budget SECONDS` sets how long agent runs may take. Starting services and building images comes on top of this limit. When the limit is reached, the check stops trying new runs and says so. The first check downloads container images and installs dependencies, which can take several minutes. Later checks start much faster. Press Ctrl-C to end a check early.
3. **Read the result.** The first line is the verdict: "Found 1 problem: ..." (or "Found 3 problems."), "No problems found in what was tried.", "Not enough evidence to say.", "Couldn't run: ..." or "Geometer could not finish the check." After it come the agent the problem is in and its **Problem id**, any suggestions (they do not fail the check), anything missing, and the next command to run. The last lines say how many fault runs were **Tried** and how many approved rules no run reached (**Not tried**).

:::note[A clean result is a sample]
"No problems found in what was tried" is not a promise that nothing can go wrong. Read the **Not tried** line before you rely on it.
:::

## Read a problem {#problem}

The verdict names the problem by what happened, for example that a customer was refunded twice. The line **Problem id** is the identifier you give to the other commands. For the whole story of one problem, use:

- `geo ci --json`: the JSON report lists every problem, with its rule and the steps.
- `geo replay <finding>`: runs the problem again from a clean start, so you see it happen.
- Your coding assistant, through `geo mcp serve`: its `explain_problem` tool gives a brief of what happened, the rule that must hold and the conditions Geometer created.

## Replay it {#replay}

Run `geo replay <finding>`. Geometer repeats the run from a clean start with the same recorded answers as the first time, so you can see for yourself that the problem is real. See [Checks, rules and problems](/agents/concepts/#replay).

## Check your fix {#fix}

Change your agent's code in your own editor, right where it is: Geometer saved a recording of the problem when the check found it, so the order check, edit, `geo verify`, `geo regression keep` works. In the sample, for example, make the agent ask the payment provider whether the first call happened before it tries again. Then run:

```text
geo verify <finding>
```

Geometer replays the problem on your code as it is now and tries a few nearby cases. It prints one line with the verdict and how many runs were made, how many exercised the risky path and how many broke the rule, then any reasons:

- `reproduced`: the problem still happens. Exit code 1.
- `no_longer_reproduced`: the recorded run and the nearby cases no longer break the rule. The counts say how many were tried. It is not a claim about every situation. Exit code 0.
- `inconclusive`: something needed was missing, so Geometer does not call it fixed. Exit code 2.
- `incompatible`: the recorded run cannot be repeated on this version of the code. Exit code 2.

## Keep the check {#keep}

Run `geo regression keep <finding>`. Geometer records the problem again as a check that can be re-run, and writes a reviewable file under `.geometer/regressions/` in your project. Commit that file with your fix. This is the one place where Geometer changes your project's files. See [Fix a problem and keep the check](/agents/fix-and-keep-a-check/).

## Run it again, and in CI {#ci}

`geo check` runs your kept checks after the automatic checks. In scripts and CI use `geo ci`, which does the same work with output made for machines. Run `geo` on its own for a short status and the next step.

Both commands exit with 0 when nothing failed, 1 when a confirmed problem or a reproduced kept check was found, 2 when required evidence is missing and 3 for an infrastructure failure such as Docker not running. To use it in CI, see [Run your checks on every change](/agents/run-in-ci/).

## About the practice project {#practice}

The sample refund agent has a known mistake. The practice check reaches every rule the project declares: a small refund, a refund above the limit that comes with an approval (Geometer's test approver gives it, as a person would) and an email to a customer. The one problem it finds is the double refund; once that is fixed, the agent holds on all three rules. There is a second practice world for game teams: an item restoration desk that double-credits a player after a lost reply. Run `geo practice --world games --check`. Both use the same agents, and the games world tells its stories in game words. Finishing the loop says nothing about your own agent.

## What next {#what-next}

- [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/) (Connect Claude Code or Cursor, load `geo skill`, and draft your Charter.)
- [Checks, rules and problems](/agents/concepts/) explains the words on this page.
- [Let Guard watch first](/agents/watch-with-guard/) records what Guard would block, before it blocks anything.
- [Compare AI models on your own work](/agents/bench-and-improve/) shows which model keeps to your rules (and see [Benchmark methodology](/agents/benchmark-methodology/) for the security alert `v1` record).
- [Connect Guard to the tools you have](/agents/integrations/), for example Temporal, LangGraph or an MCP server.
- [Issue and share a certificate](/agents/issue-a-certificate/) to show somebody what was checked.
