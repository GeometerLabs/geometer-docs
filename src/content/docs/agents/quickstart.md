---
title: "Quickstart"
description: "Run the 20-second zero-key demo, launch local Geometer Studio, or check a project, replay a problem, verify your fix, and keep the check in CI."
---

Start in 20 seconds with zero API keys and zero Docker via `geo demo`, open the local visual **Geometer Studio** workbench (`geo studio`), or walk through the full container-backed project check, replay, fix, and CI loop below.

## 20-second zero-key demo (`geo demo`) {#zero-key-demo}

See Trustworthy Automation in action — Charter validation, deterministic Play Mode fault simulation, enforceable Guard decisions, and a printable offline review report — with zero API keys, zero Docker, and zero cloud accounts:

```sh
# Default: AI Software Factory release guard (packs/devfactory)
npx -y @geometer/cli demo --pack devfactory

# Or try bounded business operations & security presets:
npx -y @geometer/cli demo --pack payments
npx -y @geometer/cli demo --pack secops
```

Supported `--pack` presets are `devfactory`, `payments`, `secops`, `commerce`, and `markets`. Add `--out <DIR>` to choose where artifacts are written (default `.geometer/demo/`) or `--json` for structured output.

In one run, `geo demo`:

1. Loads and validates the preset `geometer.charter/1` specification (for example the [Software Factory Release Guard](https://github.com/GeometerLabs/geometer-packs/tree/main/packs/devfactory)) and computes its canonical SHA-256 digest.
2. Runs five Play Mode fault scenarios (`routine_bounded`, `timeout_after_effect`, `duplicate_delivery`, `hostile_tool_response`, and `handoff`), printing exact `ALLOW`, `HOLD FOR HUMAN`, and `BLOCKED` decisions with call-bound payload hashes.
3. Writes `geometer.charter.yaml` and a self-contained offline HTML report (`geometer-demo-report.html`) and records the deterministic baseline run in your local Automatic Model Performance Ledger (`model-benchmarks.jsonl`).

## Local Geometer Studio (`geo studio`) {#geometer-studio}

Launch the Apache-2.0 single-binary **Geometer Studio** control deck locally on `127.0.0.1` (strict Content Security Policy, zero external CDNs, zero cloud login):

```sh
npx -y @geometer/cli studio
```

Pass an optional project path, `--charter <FILE>`, `--port <PORT>` (default `8090`), or `--no-open` to keep the browser closed. Studio auto-detects any existing `geometer.yaml` / `geometer.charter.yaml` in your project folder (or starts with the Software Factory preset) and gives you six focused views:

- **Control Deck:** Charter digest, target `G1`–`G4` standing, exact raw run counts, workflow switcher, and instant Guard action probe bar.
- **Charter Blueprint:** Edit, validate, and save `geometer.yaml` with accountable human owner, autonomy boundaries (`allow`, `require_human`, `forbid`, `on_unknown_outcome`), and explicit exclusions.
- **Play Mode Chaos Lab:** Toggle fault classes (lost API replies, concurrent duplicates, prompt-injection overrides, high-impact escalations) and watch deterministic Guard containment step by step.
- **Plug-and-Play Models & Auto-Bench:** Connect open-weight, proprietary, cloud enterprise, or local models (keys stored locally in macOS Keychain or a `0600` file, never echoed over HTTP), benchmark live or simulated against your Charter, and compare exact raw counts and cost per confirmed completion in `model-benchmarks.jsonl`. See [Choose a model](/agents/choose-a-model/) and [Compare candidates & auto-benchmark models](/agents/bench-and-improve/).
- **Live Guard & Approvals:** Test arbitrary proposed actions against your Charter and approve or deny held calls bound to exact SHA-256 `bound_payload_hash` digests.
- **G1–G4 Proof & Export:** Download offline printable executive review (`geometer-review.html`) and comparative model Decision Sheet (`bench.html`) reports.

:::note[Control deck, not a drag-and-drop workflow builder]
Geometer Studio authors enforceable boundaries, fault simulations, model benchmarks, approvals, and independently verifiable proof exports around whatever coding assistant, orchestrator, or agent stack you already run.
:::

## Full project check loop: before you start {#before}

When you are ready to run container-backed checks against your own project repository, follow this full loop: check a project, understand a problem, fix it, keep the check, and run it in CI. The first container check spends most of its time on image downloads.

- Install Geometer (or invoke via `npx -y @geometer/cli`). If Docker is not ready, Geometer offers to set it up where you are: the installer and the terminal commands (`geo doctor --fix`) show the exact commands and ask first. See [Install](/agents/install/) and [v0.2.0 Packages & install reference](/agents/packages/).
- **Start with a Charter (`geometer.charter/1`):** In Claude Code or Cursor, connect `geo mcp serve` and run the `setup_charter` wizard (`charter_template` → human confirmation → `charter_validate` → `charter_write`), or validate an existing file offline with `geo charter validate geometer.charter.yaml`. See [Geometer Open Standard](/standard/#charter) and [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/#charter-wizard).
- If your agent uses MCP servers, run `npx @geometer/init` in its folder to wrap them with a preview first (or `npx @geometer/init --from ./review-bundle` to import a Workflow Review). See [Put Geometer in front of your MCP servers](/agents/mcp-wrap/) and [Orchestrator-agnostic integrations](/agents/integrations/).
- Have a project folder ready. If your project has an AI agent, it should be in a folder that holds files such as `package.json`, `pyproject.toml`, `go.mod` or `compose.yaml`.
- Geometer reads the folder and does not change it. It writes into your project only when you explicitly confirm writing a Charter or keeping a check under `.geometer/`.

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

Run `geo replay <finding>`. Geometer repeats the run from a clean start with the same recorded answers as the first time, so you can see for yourself that the problem is real. See [Concepts](/agents/concepts/#replay).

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

Both commands exit with 0 when nothing failed, 1 when a confirmed problem or a reproduced kept check was found, 2 when required evidence is missing and 3 for an infrastructure failure such as Docker not running. To use it in CI, see [Run kept checks in CI](/agents/run-in-ci/).

## About the practice project {#practice}

The sample refund agent has a known mistake. The practice check reaches every rule the project declares: a small refund, a refund above the limit that comes with an approval (Geometer's test approver gives it, as a person would) and an email to a customer. The one problem it finds is the double refund; once that is fixed, the agent holds on all three rules. There is a second practice world for game teams: an item restoration desk that double-credits a player after a lost reply. Run `geo practice --world games --check`. Both use the same agents, and the games world tells its stories in game words. Finishing the loop says nothing about your own agent.

## What next {#what-next}

- [Compare candidates, export reviews and improve from incidents](/agents/bench-and-improve/) (`geo bench`, `geo review export`, and `geo improve`.)
- [Orchestrator-agnostic integrations](/agents/integrations/) (Temporal, LangGraph, Google ADK, MCP Relay, and Unified Guard CLI.)
- [Concepts](/agents/concepts/) (What a rule, a situation, a problem and a kept check are.)
- [Watch with Guard](/agents/watch-with-guard/) (Record what Guard would stop before it stops anything.)
- [Issue a certificate](/agents/issue-a-certificate/) (Share what was checked with a reviewer.)
