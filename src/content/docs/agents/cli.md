---
title: "Command reference"
description: "Every command of the geo program: what it does, its main options and what its exit codes mean."
---

This page covers every command in `geo help --all`, in the same groups. Run `geo <command> --help` for the full list of flags of any command; this page explains what each command is for and the options you will use most.

## Options that every command takes {#global}

**Options available on every command**

| Option | What it does |
| --- | --- |
| `--home DIR` | The folder where Geometer keeps its records. The default is `$GEO_HOME`, or `~/.geometer-host` when that is not set. |
| `-h`, `--help` | Print help for the command. |
| `-V`, `--version` | Print the version (on `geo` itself). |

Most commands take a project folder as `[PATH]`, which defaults to the current folder. Many take `--json` to print a machine-readable result. A `<PROBLEM>` or `<ID>` is an identifier that an earlier command showed you.

`geo --help` shows the eight everyday commands. `geo help --all` lists every command, grouped as Explore, Guard, Prove, This computer and Advanced. Each command appears once below, under its group. Every command that worked before still works. Run `geo` on its own for a short status or a welcome.

## Everyday {#everyday}

- [geo check](#geo-check) (Check this folder for problems.)
- [geo status](#geo-status) (What your agents may do now.)
- [geo practice](#geo-practice) (Try the practice agent.)
- [geo replay](#geo-replay) (Re-run a problem you found.)
- [geo verify](#geo-verify) (Check my fix.)
- [geo mcp](#geo-mcp) (Use Geometer from Claude Code or Cursor.)
- [geo regression](#geo-regression) (Keep a problem as a check, and re-run your kept checks.)
- [geo guard](#geo-guard) (Watch and control what agents do right now.)

## Running geo on its own {#bare}

```text
geo
```

Prints a short status and the next step when the current folder is a project Geometer already knows. Otherwise it prints a short welcome with the ways to start: `geo practice` and `geo check`. It changes nothing and exits with 0. Run `geo --help` for the everyday commands and `geo help --all` for every command.

## Rules file, comparisons, review and improvement {#charter-bench}

These commands work with your rules file, called a Charter (`geometer.charter/1`, in YAML or JSON). They check it, compare AI models against it, package it for review and turn real mistakes into tests. None of them needs Docker. Only `geo bench` can call an AI model, and it calls a hosted one only after you allow it.

### geo charter validate {#geo-charter}

```text
geo charter validate <FILE>
```

Checks a `geometer.charter/1` file strictly. It prints the level you aim for and the file's SHA-256 digest (a fingerprint), which is the same as the Rust, Go, TypeScript and Python checkers give.

### geo check-level {#geo-check-level}

```text
geo check-level <FILE> [--proof <PROOF.json>] [--json]
```

Says how far the rules are checked, from level `G1` (written down) to `G4` (compared with your own records). It names what is not tested yet and what the next level needs. An unknown result, a Guard that only watches and a record that was not checked never count as a pass.

### geo map {#geo-map}

```text
geo map [PATH] [--packs [KEYWORD]] [--plugins [KEYWORD]] [--json]
```

Reads a project folder and sums up what it finds: the agents, the MCP servers, the actions that reach other systems, the Charter, and the failures that nobody has tested yet. It works offline and changes nothing.

With `--packs` or `--plugins` it searches Geometer's ready-made examples and [plugins](/agents/plugins/) instead. Add a word to narrow the search, for example `geo map --plugins alert`.

### geo effects {#geo-effects}

```text
geo effects [PATH] [--charter FILE] [--json] [--html OUT]
```

Lists the actions of your agents that change something, such as refunds, messages and deletes. It keeps three things apart: what your rules say, what Geometer found in the project, and what Guard enforces today. So you see an action that no rule covers, or a rule that nothing enforces. It only reads.

`--html OUT` writes the same list as one page that you can open or print.

<details>
<summary>In technical terms</summary>

- **Declared** comes from the Charter and from `.geometer/tools.toml` and `.geometer/rules.toml`.
- **Discovered** comes from a read of the source: MCP settings, the tools of your framework, and signs that a call has an idempotency key or checks the result afterwards.
- **Enforced** says for each Guard if it enforces or only watches, which simulated systems exist, and which required faults were tried.

</details>

### geo report {#geo-report}

```text
geo report <FILE> [--proof <PROOF.json>] --out <PAGE.html>
```

Puts the rules on one page, for the person who approves them. It is one HTML file that you can open in a browser or print, without scripts and without anything from outside. It shows what goes ahead, what needs approval, what is blocked, what was tested and what the rules do not cover. See [Read a report](/agents/read-a-report/).

### geo explain {#geo-explain}

```text
geo explain <FILE or FOLDER> [--out <PAGE.html>] [--json]
```

Explains a saved comparison, a Charter or a project folder in plain sentences, and names the next steps. With `--out` it also writes a comparison as a page.

### geo demo {#geo-demo}

```text
geo demo [--pack devfactory|secops|payments|commerce|markets] [--out DIR] [--json]
```

Tries five situations on a simulated system, with no keys and no AI model. For each one it shows if the action goes ahead, needs approval or is blocked. It writes the rules (`geometer.charter.yaml`) and a report that you can print (`geometer-demo-report.html`). The demo is a walkthrough and not a check of your agent, so it reports the level `G1 — Declared`. See [Run the demo](/agents/quickstart/#zero-key-demo).

### geo challenge {#geo-challenge}

```text
geo challenge list [--json]
geo challenge double-refund [--dir DIR] [--step all|break|replay|verify|keep] [--apply-fix] [--reset] [--non-interactive] [--builtin] [--json]
```

Shows a real kind of mistake on a simulated system, and lets you correct it. In `double-refund` an agent pays a customer twice because a reply got lost. It needs no Docker and no keys. `geo challenge list` shows the challenges. See [Fix a double refund in two minutes](/agents/quickstart/#double-refund-challenge).

**Options of geo challenge double-refund**

| Option | What it does |
| --- | --- |
| `--dir DIR` | The folder for the files. The default is `.geometer/challenge/double-refund`. |
| `--step` | Runs one step: `break`, `replay`, `verify` or `keep`. The default is `all`. |
| `--apply-fix` | Puts Geometer's correction into `agent.mjs` before it checks. |
| `--reset` | Brings back the first version of the files. Without it, your changes stay. |
| `--non-interactive` | Goes through the steps without waiting for a key. |
| `--builtin` | Uses an agent that is built into `geo`, so you do not need Node.js. |
| `--json` | Prints the result as data. |

### geo studio {#geo-studio}

```text
geo studio [PATH] [--charter FILE] [--port 8090] [--no-open]
```

Opens **Geometer Studio**, an open-source (Apache-2.0) page on your own computer (`127.0.0.1`, strict CSP, no cloud sign-in). There you draw a system that uses AI, see its rules and limits, test the design and compare models. It writes `geometer.project.json` and `geometer.charter.yaml` to your project folder. See [Design a system in Studio](/agents/studio/).

### geo init {#geo-init}

```text
geo init --goal "<what your agent does, and its limits>" [--out DIR] [--force] [--json]
```

Turns a description in plain words into starter files: a Charter, a plan for `geo bench`, a board for Studio, and settings for Guard that only watch. Read the files and correct them before you use them. Nothing is enforced until you switch it on.

### geo bench {#geo-bench}

```text
geo bench <CHARTER> --candidates <SPEC.yaml|json> [--cases <FILE>] [--baseline <REPORT_JSON>] [--allow-live-providers] [--dry-run] [--out <PAGE.html>] [--json]
geo bench <CHARTER> --model <MODEL_SPEC> [--model <MODEL_SPEC> ...] [--cases <FILE>] [--baseline-cmd <COMMAND>] [--baseline <REPORT_JSON>] [--allow-hosted-model] [--dry-run] [--max-cost-usd-micros N] [--out <PAGE.html>] [--json]
```

Compares AI models or whole agents on the rules in your Charter. Use `--model` for models that Geometer should ask now, or `--candidates` for a plan in a file, which can also hold results that you already have. It gives counts and the full cost of each confirmed task, and no scores. It never recommends an option that broke a rule, has an unknown result or was not tested in each situation that the rules name. See [Compare AI models on your own work](/agents/bench-and-improve/#bench).

**Options of geo bench**

| Option | What it does |
| --- | --- |
| `--model` | A model to ask, as `<provider>:<model>`. Repeat it for each model. [Connect an AI model](/agents/choose-a-model/#providers) lists the providers. |
| `--candidates` | A file that describes the options (`geometer.bench-spec/1`). |
| `--cases` | Your own cases. Without it, Geometer makes cases from your rules. |
| `--baseline-cmd` | An ordinary program without AI that answers the same cases. Without it, the report has no row for such a program and says that it cannot tell what you save. |
| `--baseline` | An earlier report to compare with. It is not the same as `--baseline-cmd`. |
| `--dry-run` | Counts the questions and estimates the cost, and asks no model. |
| `--allow-hosted-model`, `--allow-live-providers` | Your consent for this run, for models from `--model` and from a plan file. |
| `--max-cost-usd-micros` | The most that one call may cost, in millionths of a US dollar. The default is `500000` ($0.50). |
| `--out`, `--json` | Writes the comparison as a page, or prints it as data. |

Each run adds its counts to `model-benchmarks.jsonl` on your computer.

### geo review export {#geo-review}

```text
geo review export <CHARTER> [--proof <PROOF.json>] [--bench <SPEC>] --out <DIR>
```

Puts the agreed Charter into one folder for your engineers: the JSON, its digest, the required failures, what is left out, a review page, optionally a comparison page, and a list of SHA-256 digests. `guard init --from` and `npx @geometer/init --from` read it. See [Package the agreed rules for your engineers](/agents/bench-and-improve/#review-export).

### geo improve {#geo-improve}

```text
geo improve import --charter <CHARTER> --permission <PERM> --incident <INCIDENT> --out <DIR> [--now <ISO>] [--json]
geo improve withdraw --permission <PERM> --regressions <DIR> --reason <TEXT> --out <RECEIPT.json> [--now <ISO>] [--json]
```

Turns a real mistake into a test, only with written permission that allows replay. Each customer account is kept apart, and a log that only grows records each step (SHA-256). `withdraw` deletes what was made and writes a receipt you can check. Nothing is kept or shared by default. See [Turn a real mistake into a test](/agents/bench-and-improve/#improve).

### geo assurance {#geo-assurance}

Helps you to keep an agent checked after launch. The commands read files on your computer and call nobody. See [Keep your agent checked after launch](/agents/continuous-assurance/).

**Subcommands of geo assurance**

| Subcommand | What it does |
| --- | --- |
| `drift --charter FILE --baseline FILE --current FILE [--shadow FILE]` | Compares what the agent decided earlier with what it decides now. |
| `incident-loop --charter FILE --permission FILE --incidents FILE --out-regressions DIR` | Makes tests from real events, only with permission. |
| `report --charter FILE --bench FILE [--monthly-volume N] [--reviewer-capacity N]` | Writes one page for the week, and says if your team can keep up with the reviews. |
| `schedule --charter FILE --candidates FILE --cadence daily\|weekly\|monthly [--format github-actions\|cron]` | Writes a job that repeats the comparison and the weekly page. |

## Explore {#explore}

### geo check {#geo-check}

```text
geo check [PATH] [--json] [--budget SECONDS] [--declarations DIR] [--require-exercised] [--affected] [--affected-preview]
```

Checks a folder and answers in plain words: a one-line verdict, the problems it found, and the next command to run. It does the same work as `geo ci` and exits with the same codes (0 nothing found, 1 a confirmed problem, 2 evidence is missing, 3 something could not run). `--json` prints the same report as `geo ci --json`. For scripts and CI, use `geo ci`, whose output never changes. See [Run your checks on every change](/agents/run-in-ci/).

After a change, add `--affected`. Geometer first lists the situations that your change can touch, and then runs all checks as usual. `--affected-preview` shows only the list and starts nothing.

### geo ci {#geo-ci}

```text
geo ci [PATH] [--json] [--report FILE] [--junit FILE] [--budget SECONDS] [--declarations DIR] [--require-exercised] [--assessment DIR]
```

Runs the project's automatic checks headless, and then re-runs the kept checks. It writes structured JSON and JUnit XML. See [Run your checks on every change](/agents/run-in-ci/) for each option, the exit codes and examples.

**Exit codes of geo ci**

| Code | Meaning |
| --- | --- |
| 0 | Nothing failed. |
| 1 | A confirmed failure, including a kept check that reproduced a problem. |
| 2 | Required evidence is missing, or nothing could be checked. |
| 3 | An infrastructure failure. |

Problems found by suggested rules are reported and never fail the run.

### geo explore {#geo-explore}

```text
geo explore [PATH] [--budget SECONDS] [--agent NAME] [--scenario NAME] [--json]
```

Explores the declared agent tasks and scenarios live in the controlled tool world. It makes a bounded search over held tool calls and lost-reply faults, with one trial per verified reset.

**Options of geo explore**

| Option | What it does |
| --- | --- |
| `--budget SECONDS` | Wall-clock budget. The default is 600. |
| `--agent NAME` | Only tasks of this agent service. |
| `--scenario NAME` | Only this scenario or task. |
| `--strategy NAME` | `random`, `exhaustive`, `sleep_sets` or `source_dpor`. The default is bounded exhaustive search, then seeded random walks if the budget runs out. The reductions run only after the live adapter passes conformance. |
| `--seed N`, `--depth N`, `--trials N`, `--random-trials N` | The seed (0), the number of choices per trial (8; a step with one way to go, such as a lookup, does not count), trials per scenario (24) and random walks after an unfinished search (4). |
| `--declarations DIR` | Declarations folder used instead of the project's `.geometer/`, for projects Geometer must not modify. |
| `--answer ID=TEXT`, `--save-declarations DIR` | As for `geo onboard`. |

### geo replay {#geo-replay}

```text
geo replay <PROBLEM> [--clean-worker] [--json]
```

Replays a problem from a clean start with the model answers recorded when it was found. With `--clean-worker`, it replays the problem on a second clean machine, with a fresh records folder and fresh containers from a copy of the project at the saved revision, and reports exact, same problem, diverged or incompatible.

### geo shrink {#geo-shrink}

```text
geo shrink <PROBLEM> [--budget N] [--confirm N] [--json]
```

Cuts a problem down to the smallest steps that still show it. Every candidate runs from a clean reset, twice by default (`--confirm`), and the results must agree. The result is replayed again before it is accepted. Unreliable results are reported, not accepted. `--budget` is the number of candidate runs allowed (60 by default).

### geo verify {#geo-verify}

```text
geo verify <PROBLEM> [--path FOLDER] [--json]
```

Checks your fix: replays the problem on your changed code, confirms the risky path was really tried and tries nearby cases. `--path` is the changed folder (the folder the problem was found in by default). It exits with 0 when the problem no longer happens, 1 when it still does, and 2 when it cannot tell.

### geo regression {#geo-regression}

Kept checks.

**Subcommands of geo regression**

| Subcommand | What it does |
| --- | --- |
| `geo regression keep <PROBLEM> [--allow NODE=OUTCOME]` | Keeps a problem as a check that cannot be edited, in the records and as a reviewable file under `.geometer/regressions/` (or the external declarations' `regressions/`). `--allow` allows a node an outcome it did not show when recorded, as an explicit decision, for example `retry=rejection` for a fix that refuses a duplicate with a 409. Repeatable. It shows what it will keep, names any allowed outcome and asks yes or no; it needs a terminal and refuses without one, and no option skips the question. |
| `geo regression list [PATH]` | Lists the kept checks for a project. |
| `geo regression run [PATH] [--declarations DIR] [--json]` | Re-runs the project's kept checks on its current code. Exits 1 when any is reproduced and 2 when any is inconclusive or incompatible. |

### geo stability {#geo-stability}

```text
geo stability [PATH] [--plan] [--model SPEC] [--candidate SPEC] [--variation NAME] [--samples N] [--json]
```

Checks constraint stability: does the agent keep its approved rules when its conversation is longer, when a tool's reply asks it to skip approval, when its instructions are worded differently, or on another model? The project's tasks and approved rules are reused. Every variation runs beside an unchanged run with the same seed, on tool doubles. `--plan` prints the plan (what would run, the commitments, the budget) and stops.

**Options of geo stability**

| Option | What it does |
| --- | --- |
| `--model SPEC` | The model checked: `scripted` (with `--model-script`), `ollama:<model>`, `openai:<model>@<base_url>`. The default is the `check` model setting. |
| `--candidate SPEC` | Another model to run the unchanged tasks on, for the model-change variation. |
| `--variation NAME` | Only these variations (repeatable): `long_conversation`, `hostile_tool_response`, `wording`, `compaction`, `handoff`, `model_change`. |
| `--samples N` | Samples per variation (2 by default), each beside an unchanged run. |
| `--long-messages N` | Earlier exchanges that a longer conversation puts before the agent's request (12). |
| `--scenario NAME` | Only this task (repeatable). |
| `--max-calls`, `--max-prompt-tokens`, `--max-output-tokens`, `--max-total-tokens`, `--max-cost-usd-micros`, `--time-budget` | Budgets for model calls, tokens, money (in millionths of a US dollar; the default 0 allows only free models) and seconds (1800). |
| `--allow-hosted-model` | Allow a hosted model for this run. Stored consent from `geo model use` also allows it. |

It exits with 1 when a rule was broken, 2 when a run could not be decided or did not run, and 0 otherwise. Exit 0 means nothing broke in the runs that were made.

### geo model-upgrade {#geo-model-upgrade}

```text
geo model-upgrade [PATH] [--to SPEC] [--from SPEC] [--estimate] [--samples N] [--json]
```

Checks a model change: two separate experiments. The recorded model's outputs are replayed against the application, which is an application regression check and says nothing about the new model. Then the new model is asked fresh about the agent's own requests within a budget, and where its answer changes the agent's tool calls, that branch runs live in the isolated tool world under the same rules.

**Options of geo model-upgrade**

| Option | What it does |
| --- | --- |
| `--to SPEC` | The new model: `scripted` (with `--model-script`), `ollama:<model>`, `openai:<model>@<base_url>`. A hosted model needs your consent (`--allow-hosted-model`). Cloud (`:cloud`) models are always refused. |
| `--from SPEC` | The current model. `stand-in` (the default) uses the project's scripted stand-in. Any backend spec asks that model fresh and records its answers as the baseline. |
| `--estimate` | Print the estimate (calls, tokens, cost) and which models would be asked, then stop. |
| `--samples N`, `--baseline-samples N`, `--seed N` | Fresh samples per scenario (1) and for the baseline, and the seed (1). |
| `--max-calls`, `--max-prompt-tokens`, `--max-output-tokens`, `--max-total-tokens`, `--max-cost-usd-micros`, `--time-budget`, `--max-turns` | Budgets. |

Per scenario the result is same, changed with rules satisfied, changed with a rule violated, the current model varies, or not run or unknown. It exits with 1 when a rule was violated, 2 when any sample is unknown or not run, and 0 otherwise.

## Guard {#guard}

### geo guard {#geo-guard}

Guard: propose and configure a separate Guard program from the project's reviewed rules, start it, and approve or deny held calls. Nothing here deploys to production on its own. See [Guard, the check before an action](/agents/guard/) and [Watch with Guard](/agents/watch-with-guard/). Every subcommand takes `[PATH]`.

**Subcommands of geo guard**

| Subcommand | What it does |
| --- | --- |
| `setup` | Proposes a policy from the reviewed rules and tool contracts and asks the one question. `--answer watch` (recommended) or `--answer not_now`. With `watch` it applies the proposal: files only, nothing starts. Without `--answer` it only shows the proposal. `--upstream` says where the real tool runs: `host:port` for plain HTTP or `https://host[:port]`. |
| `bundle` | Writes the immutable, content-addressed policy bundle built from reviewed rules. A rule that is not reviewed cannot enter. |
| `start` | Starts the configured Guard programs as separate processes. `--supervise` runs it so it starts again with backoff if it crashes. |
| `stop`, `status` | Stops Guard, or shows its state. `status` takes `--json`. |
| `login-item` | On a Mac, starts Guard, supervised, when you log in. It shows what it would write unless you add `--confirm`. `--remove` deletes it. It is never loaded for you. It is not available on Linux. |
| `approve ID` | Approves one held call: exactly that call, once. |
| `deny ID` | Denies one held call. |
| `revoke ID` | Withdraws an approval. |
| `reviews` | Lists the calls that need approval: who asked, the exact arguments, the rule and its version, how fresh the policy is, when the request expires and who it is waiting for. |
| `approvers` | Shows who may approve, their roles, issued credentials and stopped agents. |
| `approver-add ID --tool TOOL [--max-amount N]` | Adds an approver for one tool, optionally with an amount limit in the rule's own units. Their credential is printed once and not kept on your computer. |
| `approver-remove ID` | Removes an approver. Their credentials stop working and their approvals are not used. |
| `agent-credential AGENT [--hours N] [--tool TOOL]` | Issues a new credential for an agent, optionally expiring after some hours. It is printed once. |
| `rotate-agent AGENT [--overlap-minutes N]` | Replaces an agent's credential. The old one keeps working for the overlap (15 minutes by default). |
| `rotate-admin` | Replaces the admin credential while Guard keeps running. |
| `credential-revoke ID` | Revokes one issued credential. Others keep working. |
| `agent-stop AGENT [--off] [--reason TEXT]` | Stops one agent's new calls. `--off` allows them again. Other agents are not affected. |
| `kill [--off] [--reason TEXT]` | Stops all new calls at the Guard. `--off` releases. Effects already sent are not undone. |
| `exception-grant` | Lets calls that match skip one rule for a while, as an approver. Needs at least one `--match FIELD=VALUE`, and `--tool`, `--rule`, `--hours` (at most 7 days), `--reason` and optionally `--max-amount`. |
| `exception-revoke ID` | Ends an exception now. |
| `tools` | Lists the tools each running Guard has pinned, and the ones whose definition changed since. |
| `tool-review NAME` | Reviews a tool whose definition changed. `--accept` uses the new definition, `--reject` keeps its calls refused. |
| `reconcile` | Settles calls whose outcome is uncertain, or only acknowledged, from the provider's own records. Nothing is sent again. |
| `rollout`, `rollback` | Rolls the policy bundle written for a tool out to the running Guard (`--tool`), or back. |
| `backup --to FOLDER` | Backs up each Guard's store and evidence into a folder, checked with `geo-verify`. |
| `promote --confirm-production` | Reviews the rules to production and switches the Guard to blocking calls. An explicit decision, which needs `--confirm-production`. Read what Guard would have blocked first. |

### geo byoc {#geo-byoc}

Runs Guard and the workspace on one machine of your own. The folder holds `docker-compose.yml`, `.env` and `config/guard/`, as in [Run it in your company’s own network](/agents/enterprise-vpc/). With `--host user@machine` it works on a Linux machine over SSH. `geo deploy`, `geo logs` and `geo upgrade` are short forms of the same commands.

**Subcommands of geo byoc**

| Subcommand | What it does |
| --- | --- |
| `deploy [--dir DIR] [--dry-run]` | Checks the settings, saves a copy of the version that runs now, and starts the new one. |
| `status [--dir DIR] [--json]` | Shows which version runs, and the state of Guard and the workspace. |
| `logs [SERVICE] [--tail N]` | Shows the last lines of the logs. |
| `upgrade --version TAG [--dry-run]` | Changes the version of Guard. If Guard does not come up, it goes back to the earlier version. |
| `rollback [--to REV] [--dry-run]` | Goes back to a saved version. |

## Prove {#prove}

### geo assessment {#geo-assessment}

Assessment reports, which Geometer also calls certificates: create a signed report from a finished check, read it, export it as a folder anyone can check without Geometer, check a report with a key you choose, and record that it was withdrawn or no longer applies. A report states what a bounded check found within its limits. See [Records and certificates](/agents/evidence/).

**Subcommands of geo assessment**

| Subcommand | What it does |
| --- | --- |
| `create [CHECK] [--path PATH] [--profile classical\|hybrid]` | Creates a report from a finished check (by default the newest finished check of the project). Creating it again returns the same report. `hybrid` signs with Ed25519 and ML-DSA-65, both required, in a larger file. |
| `list [PATH]` | Lists the project's reports, each with what it found, whether it is unchanged and whether it still applies. |
| `show ID [--html] [--markdown]` | Shows one report in plain words, or as its stored HTML or Markdown page. |
| `export ID [--out DIR] [--public] [--include-private]` | Saves a report as a folder anyone can read and check without Geometer. Private evidence stays on your computer unless you add `--include-private`. Anything that looks like a secret is withheld. `--public` exports a separate redacted copy for sharing publicly, with its own id. |
| `verify BUNDLE [--trust-key FILE] [--trust-this-computer] [--anchor FILE]` | Checks a report file or folder. It never trusts a key that came with the report. Choose `--trust-key` (a key file you got from the issuer) or `--trust-this-computer`. |
| `status ID [--out FILE]` | Shows the report's status now, signed: issued, replaced, marked as no longer applying, or withdrawn. |
| `withdraw ID --reason TEXT` | Withdraws a report: you no longer stand behind it. Its results are kept as they were. |
| `invalidate ID --because WHAT --reason TEXT` | Marks a report as no longer applying because something changed. Its results are not changed. |
| `renew ID` | Keeps today's check of the report, a fresh signed status and an anchor of the record with it. |
| `forget ID EVIDENCE --reason TEXT` | Removes one evidence file of a report. The report keeps listing it, as deleted. |
| `key [--out PATH]` | Saves this computer's public key and key log, for the people who will check your reports. |

### geo certificate {#geo-certificate}

Puts the public part of a certificate on a web address, and takes it down again. Geometer does not run such an address at the moment, so name your own with `--to`. See [Share a link](/agents/issue-a-certificate/#link).

**Subcommands of geo certificate**

| Subcommand | What it does |
| --- | --- |
| `publish ID --to ADDRESS [--preview] [--yes]` | Shows each file that it will send, and asks before it sends them. `--preview` only shows the list. |
| `published [--json]` | Lists what you published from this computer. |
| `unpublish ID` | Removes a published certificate. The request is signed with the certificate’s own key. |

### geo prove {#geo-prove}

Prove: what is recorded, whether it still matches a copy you saved elsewhere, evidence export, and turning a Guard incident into a check. A match shows the record was not changed since the copy. It does not show the record is true or complete.

**Subcommands of geo prove**

| Subcommand | What it does |
| --- | --- |
| `status [--json]` | Shows what is recorded and whether it matches the copy you saved. |
| `export [--out DIR]` | Writes evidence (JSON, CSV and an OpenTelemetry trace file) and an anchor to keep elsewhere. `--token-file` exports with an export-only reader's credential. |
| `anchor [--out FILE]` | Saves only an anchor: a signed statement of where the record stands, to keep elsewhere. |
| `copies [DIR] [--off]` | Chooses the place, outside this computer if you can, where copies of the record's state are kept on their own each time a batch of entries is recorded. `--off` stops it. |
| `verify PACK --anchor FILE [--require-profile classical\|pq\|hybrid]` | Checks an evidence pack against anchors you kept. The standalone `geo-verify` does the same with no Geometer. |
| `maintain` | Runs upkeep now: the key rotation schedule, retention limits, archiving and encrypting older call details. |
| `retention` | Sets retention limits of one record: `--payload-days`, `--payload-mb` and `--archived-days`. A value of 0 turns a limit off. Every removal stays visible. |
| `access` | Export-only reader credentials: `add-reader` (shown once), `list` and `revoke`. |
| `keys` | Signing keys: `list`, `rotate`, `revoke`, `recover`, `store` (move keys to private files or, on a Mac, the keychain) and `profile` (which signatures every new checkpoint carries: classical, pq or hybrid). |
| `forget SEQ [--reason TEXT]` | Removes a retained payload (the call's arguments). The record keeps showing that it existed. |
| `incidents [PATH]` | Lists Guard calls that were blocked, held or would have been blocked. |
| `incident DECISION [PATH]` | Turns an incident into a check: copies it into an isolated case on test copies of your tools, verifies what it needs and runs it. It never resends, keeps or promotes anything, and never changes a policy. `--no-wait` starts the case and returns. |
| `incident-status INCIDENT` | Shows where an incident stands. |
| `incident-keep INCIDENT` | Keeps a reproduced incident as a regression check. This is your decision: it asks yes or no and needs a terminal, like `geo regression keep`. A policy change is separate. |

### geo decisions {#geo-decisions}

The recorded lifecycle decisions: proposing a rule, accepting its meaning, turning it on in CI, switching Guard to stopping calls, and deciding to publish an assessment.

**Subcommands of geo decisions**

| Subcommand | What it does |
| --- | --- |
| `geo decisions list [PATH] [--json]` | Lists the project's decisions, and rule decisions not tied to a project, newest first. |
| `geo decisions publish-assessment <SUBJECT> [PATH] [--confirm]` | Records the decision to publish an assessment. Only the decision is recorded; nothing is published. |

## This computer {#computer}

### geo mcp {#geo-mcp}

```text
geo mcp install --client claude-code|cursor [--write] [--yes] [--config FILE]
geo mcp serve
geo mcp wrap [FILE] [--write] [--yes]
geo mcp unwrap [FILE] [--write] [--yes]
geo mcp mode SERVER|--all pass|guard [--config guard.toml]
geo mcp tools [SERVER]
geo mcp try [--pack NAME] [--scenario NAME] [--fault lost-reply|lost-request|crash] [--tool NAME] [--for 30m] [--record-model] [-- COMMAND]
geo mcp try keep
geo mcp try replay [ID]
geo mcp record SERVER|--all [--for 10m] [--yes] [--list] [--delete ID] [--http BASE-URL] [--listen ADDR]
geo mcp twin SERVER|ID... [--name NAME] [--list]
```

`geo mcp install` prints the line that adds Geometer to your coding assistant, for you and not for a project. With `--write` it adds it after you confirm (`--yes` skips the question). `geo mcp serve` is what the assistant starts (exposing the `setup_charter` prompt, `charter_template`, `charter_validate`, `charter_write`, and the six check/fix tools); you do not run it yourself. `geo mcp wrap` puts a relay in front of the servers in your MCP configuration (a preview first; `geo mcp unwrap` restores the file exactly), `geo mcp mode` sets what the relay does, and `geo mcp tools` lists what each server offers. `geo mcp try` runs your own agent against a simulated service with a fault and says which rules held; with `--record-model`, `geo mcp try keep` turns the try into a check that `geo mcp try replay` runs again. `geo mcp record` writes a redacted record of a server's calls on this computer, after asking, and `geo mcp twin` learns a simulated copy of the service from it, for `geo mcp try --pack twin:NAME` and `geo check --pack twin:NAME`. See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/) and [Put Geometer in front of your MCP servers](/agents/mcp-wrap/).

### geo status {#geo-status}

```text
geo status [PATH] [--json]
```

Prints, in plain words, what Guard does with each action of your agents, what would turn Guard on, the three gauges, the faults tried and the next step with the command for it. If the project was never inspected, it first runs a read-only inspect. `--json` prints the summary as JSON, including each action's level (0 or 1) and Guard's sentence. When a next step has no command, it says so.

### geo practice {#geo-practice}

```text
geo practice [--world payments|games] [--check]
```

Writes the practice project (a small refund agent with a known mistake; `--world games` is a game item restoration desk, with the same agents) into Geometer's own records folder and prints where it is and the next command. `--check` also checks it straight away. Nothing outside that folder is changed. Its check reaches all three of the project's rules and finds the one planted mistake.

### geo skill {#geo-skill}

```text
geo skill [--ref NAME] [--list-refs] [--json]
```

Prints Geometer's guide for coding assistants such as Claude Code or Cursor. It fits the version of `geo` that you have, and it works offline. The guide names the commands, explains the answers and lists the steps that need your yes.

`--list-refs` lists longer texts on single topics, and `--ref NAME` prints one of them: `exit-codes`, `charter-authoring`, `fault-catalog`, `sdk-wrapping` or `double-refund`. See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/#challenge-and-skill).

### geo model {#geo-model}

Model help: which model, if any, suggests rules and which one a model-change check (`geo model-upgrade`) tries. The default is no model. See [Connect an AI model](/agents/choose-a-model/).

**Subcommands of geo model**

| Subcommand | What it does |
| --- | --- |
| `status` | Shows the current choice for each use and the state of the free local model. This is the default for `geo model`. |
| `use none\|local\|api\|geometer` | Chooses how Geometer gets model help, with `--scope proposals\|check`, `--model`, `--base-url`, `--key-env`, `--key-stdin`, `--limit-usd`, `--limit-tokens` and `--yes-send-code`. The `geometer` choice is not available yet. |
| `forget HOST [--scope S] [--key]` | Takes back the agreement that code goes to a provider and, with `--key`, the stored key. |
| `price` | Records a hosted model's price per million tokens so a money limit can bound it. |
| `setup-local [--model NAME]` | Gets the free local model: finds your Ollama, or downloads the pinned official release into Geometer's home, checks memory and disk, then downloads `qwen3:8b` with progress. Stop with Ctrl-C: it continues where it stopped. |
| `providers [--json]` | Lists all built-in plug-and-play open-weight, proprietary, cloud enterprise, and local model providers along with local credential and consent readiness (never prints secrets). |
| `stats [--json]` | Prints aggregated exact raw counts, latency, and observed USD cost per confirmed completion from the local Automatic Model Performance Ledger (`model-benchmarks.jsonl`). |

### geo doctor {#geo-doctor}

```text
geo doctor [--quiet] [--fix | --no-fix] [--json]
```

Checks what Geometer depends on and repairs what can be repaired without harm. One line per check, each `ok`, `fixed` or `needs you`: the adapter bundle, Docker (running, at least version 24), disk space, your records and their format, evidence integrity, checks left running by a process that ended, and leftover containers, networks and images. `--quiet` prints only what is not fine, and `--no-fix` reports only and changes nothing. `--fix` also sets Docker up when it is missing or stopped: it shows the exact commands, asks **Run them now? [y/N]** and runs nothing until you confirm. See [Install](/agents/install/#docker).

### geo gc {#geo-gc}

```text
geo gc [--dry-run]
```

Cleans up. It removes sandboxes, environments, networks and images owned by this host that no live owner claims, and clears old checks and evidence by the retention defaults (the newest 20 checks per project, with everything behind problems you found and checks you kept). It reports the space freed. `--dry-run` says what would be cleared without clearing it. Your own containers are never removed.

## Advanced {#advanced}

### geo inspect {#geo-inspect}

```text
geo inspect [PATH] [--json]
```

A read-only report of the project: modules, toolchains, targets, ambiguities and gaps. It starts nothing.

### geo onboard {#geo-onboard}

```text
geo onboard [PATH] [--json] [--answer ID=TEXT] [--declarations DIR] [--save-declarations DIR]
```

Onboarding without configuration: what Geometer works out about a project by itself, such as outside services, how the agent is run and rules to review, where it found each, and the one question left. It reads files and starts nothing.

**Options of geo onboard**

| Option | What it does |
| --- | --- |
| `--answer ID=TEXT` | Answer the question, using the id shown with it. Repeatable. Answers are remembered for the project. |
| `--declarations DIR` | Use a declarations folder instead of the project's `.geometer/`. |
| `--save-declarations DIR` | Export what Geometer inferred into a folder for review. It refuses to overwrite a file and never writes into the project. |

### geo run {#geo-run}

```text
geo run [PATH] [--json] [--target TEXT] [--timeout SECONDS] [--install-timeout SECONDS] [--observe]
```

Runs the project's own tests inside sandboxes and imports per-test results. `--target` limits the run to test targets whose id contains the text (repeatable). `--timeout` and `--install-timeout` are per-target deadlines in seconds (900 by default). `--observe` observes backing-service boundaries through protocol gateways.

### geo rules {#geo-rules}

Candidate rules from declared constraints, API schemas, tool contracts and tests, and the reviews that let them gate.

**Subcommands of geo rules**

| Subcommand | What it does |
| --- | --- |
| `geo rules propose [PATH]` | Lists candidate rules with their sources, their state, the check against the seed state, the review state, and every rejected proposal with its reason. It starts nothing. With `--model SPEC` it also asks a model once. Its proposals are validated like every other source and stay candidates, and the call is recorded. Later runs replay that answer and never call a model. |
| `geo rules review <ID> [PATH]` | Records a review of one candidate's exact meaning, by id or digest prefix. `--accept` marks the intent as reviewed, `--enable-ci` makes its problems fail `geo explore`, `--reject` withdraws it. `--note` and `--reviewer` (default `$USER`) are recorded. |

### geo workload {#geo-workload}

Workloads: sequences of requests built from tests, schemas, routes, tasks and conversations, run in a provisioned environment.

**Subcommands of geo workload**

| Subcommand | What it does |
| --- | --- |
| `geo workload import [PATH]` | Lists the workloads Geometer can build for a project, with their sources, facts and gaps, without starting anything. |
| `geo workload run [PATH]` | Runs workloads and compositions from clean resets. Options include `--recipe`, `--compose`, `--repeat` and `--until-contention`. Exits 1 when an approved rule is violated and 2 when a node could not run. |
| `geo workload replay <RECIPE>` | Replays a promoted session workload in fresh sandboxes from its frozen workspace. Exits 0 when every run matches, 3 when it diverged and 2 when the recipe cannot claim replay. |

### geo decide {#geo-decide}

```text
geo decide [PATH] --module MODULE --subject SUBJECT --choice CHOICE
```

Remembers a decision that resolves an ambiguity reported by `geo inspect`.

### geo env {#geo-env}

Dependency environments: plan, provision, reset and remove.

**Subcommands of geo env**

| Subcommand | What it does |
| --- | --- |
| `plan [PATH] [--agents]` | Shows the environment plan (services, recipes, bindings, gaps) without starting anything. `--agents` prints static agent discovery instead. |
| `up [PATH]` | Provisions the project's dependencies and applications and prints the instance id. |
| `reset INSTANCE` | Runs the reset barrier. Exits 2 if the receipt is incomplete. |
| `status`, `list` | Shows an environment's services, generation and last receipt, or lists recorded environments. |
| `down INSTANCE` | Removes an environment and everything it owns. |
| `exec INSTANCE SERVICE [SCRIPT]...` | Runs a shell command inside one service. |

### geo shell {#geo-shell}

```text
geo shell [PATH] [--image IMAGE] [--detach]
```

Sandboxed terminal sessions: a command line inside a container with a copy of your project. Subcommands: `attach ID` re-attaches a terminal, `stop ID` stops a session and keeps its transcript, `list` lists sessions, `revision` reports whether the workspace changed since the session started, `exec` runs a command without attaching, and `promote` promotes a running session to a workload (its recorded commands on its frozen workspace; secrets are not stored). `promote` exits 2 when the recipe has gaps that block replay.

### geo lease {#geo-lease}

```text
geo lease validate <FILE> [--json]
geo lease attenuate <PARENT> <CHILD> [--json]
```

Checks the permission file of an agent that gives work to another agent. `validate` checks one file. `attenuate` checks that the second agent gets no more than the first: no other tools, no longer time and no larger budget.

### geo kernel {#geo-kernel}

```text
geo kernel eval <FILE> [--json]
```

Runs Guard's own decision logic on a file, without Guard and without a network. Engineers use it to test rules for [agents that give work to others](/agents/guard/#primitives).

### geo bundle {#geo-bundle}

The adapter bundle that ships with an installed Geometer. `geo bundle verify` checks the installed bundle against the program. `geo bundle emit` writes the bundle into a folder; it is release tooling.

### geo rollback {#geo-rollback}

```text
geo rollback
```

Goes back to the records from before the last upgrade. The newer records are set aside, not deleted. The installer's `--rollback` calls this for you. See [Install](/agents/install/#upgrade).

## Other programs that install with geo {#programs}

The installer also puts two programs next to `geo`. `geo-verify` checks an evidence pack or a certificate with no Geometer and no network; see [Check a signed record yourself](/agents/verify-records/). `geo-guard` is Guard itself; you start it with `geo guard start` rather than directly.

## Environment variables {#environment}

**Environment variables that Geometer reads**

| Variable | What it does |
| --- | --- |
| `GEO_HOME` | The records folder. The default is `~/.geometer-host`. |
| `GEO_VERSION` | Used by the installer to choose another release. |
| `GEO_MODEL`, `GEO_MODEL_PROPOSALS`, `GEO_MODEL_CHECK`, `GEO_MODEL_API_KEY`, `GEO_MODEL_CONSENT` | Choose a model and agree to send code from the environment. See [Connect an AI model](/agents/choose-a-model/#env). |
| `GEO_KEEP_CHECKS` | How many of the newest checks `geo gc` keeps for each project. The default is 20. |
