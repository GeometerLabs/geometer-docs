---
title: "Compare AI models on your own work"
description: "Give several AI models the same work, see which ones keep to your rules, and turn a real mistake into a check."
---

Several AI models can do the same job, and they do not make the same mistakes. `geo bench` gives each model the same cases from your rules, and counts what happened: how many jobs it finished, how many needed a person, how often it broke a rule and what it cost. You can also include a real executable program without AI on the exact same cases, so you see whether you need AI for the job.

The comparison runs on your own computer. Geometer uses a hosted model only after you allow it, and each request has a price limit. Your prompts and your customers’ data are not stored in the results.

## Compare AI models or whole agents {#bench}

`geo bench` compares candidates on the rules in your [Charter](/standard/charter/) (your rules file). There are two ways to do it.

1. **Ask live models.** You name the models, and Geometer sends each one the same cases now. Use `--model`, once for each model, and add `--baseline-cmd <COMMAND>` when you want to compare them beside your own ordinary program without AI.
2. **Compare recorded results or declarative specs.** You give a file with trial results or runnable candidate definitions (including a `command:` candidate for a non-AI program) for two or more candidates. Use `--candidates`.

If you do not supply an executable non-AI baseline, Geometer omits the baseline row and marks savings against your current workflow as unavailable rather than inventing baseline numbers.

<details>
<summary>In technical terms</summary>

`geo bench` supports two workflows against any `geometer.charter/1` specification, with strict predictor/evaluator separation (models and command baselines receive only Charter rules and label-stripped case inputs; expected outcomes are evaluated strictly after responses return):

1. **Live multi-model benchmarking (`--model`, repeatable):** Probe any plugged-in open-weight, proprietary, cloud enterprise, or local model live against your Charter. Pass `--baseline-cmd <COMMAND>` to execute a real non-AI baseline on the identical label-stripped cases (distinct from `--baseline <REPORT_JSON>`, which diffs against a saved benchmark report). When `--baseline-cmd` is omitted, Geometer omits the baseline row (`includes_deterministic_baseline: false`) and prints `"No executable baseline supplied. Use --baseline-cmd to compare against your existing implementation."` and `"Savings against current workflow: unavailable."`.
2. **Candidate spec comparison (`--candidates`):** Compare two or more full candidate stacks (`model + framework + prompts + tools`) and, when configured, a real executable `command:` non-AI baseline from recorded trial results or declarative live drivers.

</details>

### Ask live models {#live-bench}

Pass `--model <MODEL_SPEC>` once for each model. [Connect an AI model](/agents/choose-a-model/#providers) lists every provider: OpenRouter, DeepInfra, Anthropic Claude, Google Gemini, OpenAI GPT, AWS Bedrock, GCP Vertex AI, Ollama, vLLM and LM Studio.

```sh
geo bench geometer.charter.yaml \
  --model openrouter:meta-llama/llama-3.3-70b-instruct \
  --model anthropic:claude-sonnet-4-5 \
  --allow-hosted-model \
  --out comparison.html
```

- **Your consent and a price limit.** A hosted model (one that a company runs for you) is used only after you agree. Give `--allow-hosted-model`, use consent that you saved with `geo studio` or `geo model use`, or set `GEO_MODEL_CONSENT=check`. Each call has a spending limit, `--max-cost-usd-micros`, in millionths of a US dollar. The default is `500000`, which is $0.50. Models on your own computer (`ollama:`, `vllm:`, `lmstudio:`) need no hosted consent.
- **Include a real plain program with `--baseline-cmd`.** On `--model` runs, pass `--baseline-cmd <COMMAND>` (or define a `command:` candidate such as `static-baseline.mjs` in `--candidates <bench-spec.yaml>`) to run your own executable non-AI program alongside the AI models on the exact same label-stripped cases from your Charter: a routine action within the limits, a case that must go to a person, a message with hidden instructions, and a reply that never arrives. So you measure whether an AI model actually beats plain rules once review cost and broken rules are counted. If you omit `--baseline-cmd`, Geometer omits the baseline row and marks workflow savings as unavailable instead of inventing baseline numbers.
- **Output for programs.** Add `--json` to get the comparison as data for CI or review tools. With `--out` and `--json` together, standard output stays pure JSON. Every `geometer.bench-report/1` output records cryptographic reproducibility bindings — `spec_sha256`, `dataset_sha256`, and `execution_config` (CLI version, driver kinds, seeds, token limits, timeouts, and exact provider model IDs) — so anyone can verify what was run.

### Public dashboard and measured cybersecurity run {#public-dashboard}

You can explore interactive comparisons, test your own CSV or JSONL examples locally in the browser, and export a runnable `geo bench` project on [Geometer Bench](https://agents.geometer.dev/compare).

The dashboard publishes Geometer's first reproducible live 5-model cybersecurity alert-triage run (`24` fixed cases × `2` seeds = `48` trials per candidate) comparing five open-weight models on hosted DeepInfra endpoints against an executable deterministic static-rule baseline (`static-baseline.mjs`):

- **Recommended on hosted DeepInfra endpoints:** `Gemma 3 27B IT` reached `46` confirmed completions (`22` with human help), zero rule violations, and zero unknown results at `$2.15` all-in per confirmed task (including `$4.50` per escalated analyst review).
- **Deterministic static-rule baseline (`static-baseline.mjs`):** reached `34` confirmed completions (`26` staff-assisted) and broke a rule `4` times, so Geometer disqualified it rather than recommending it.
- **Hosted measurement vs. private local evaluation:** That published run measured hosted DeepInfra endpoints and pricing, not local quantized GGUF inference on private hardware. Teams with private-only data should run `geo bench` against their own local Ollama, vLLM, or LM Studio endpoints and never treat hosted endpoint results as measurements of local hardware.

Read [Benchmark methodology](/agents/benchmark-methodology/) for the full security alert `v1` table, SHA-256 digests, label-isolation rules, output-token cap disclosure, and reproduction commands.

### Compare recorded results {#offline-bench}

You may already have full agent runs, recorded in a test system or with stand-in services. Describe them in a `geometer.bench-spec/1` YAML or JSON file and pass it in.

```sh
geo bench geometer.charter.yaml \
  --candidates candidates.yaml \
  --out comparison.html
```

### The record of how each model did {#performance-ledger}

Geometer keeps a list on your computer of how every model did. Each run through `geo bench`, `geo studio` or `TrackedProvider` adds a line to the file `model-benchmarks.jsonl` (scripted `geo demo` walkthroughs do not write to it). So you can compare a model today with the same model last month.

The file holds plain counts and no scores. It never holds your API keys, your prompts or your customers' data.

To see the totals in a terminal, run `geo model stats` (add `--json` for data). In [Geometer Studio](/agents/studio/#ask) (`npx -y @geometer/cli studio`), open **Models** under the board to compare models on your own practice cases. The step **Overview** has a comparison page that you can print.

<details>
<summary>In technical terms</summary>

The file is **`<GEO_HOME>/model-benchmarks.jsonl`** (`~/.geometer-host/model-benchmarks.jsonl` by default). Each line is an ungraded JSONL observation with no private data.

- **Exact raw counts, no synthetic grades:** Each entry stores `tasks_attempted`, `confirmed_completions`, `staff_assisted`, `guard_blocked`, `rule_violations`, `unknown_outcomes`, replayable `witness_ids`, token counts (`prompt_tokens`, `output_tokens`), latency (`wall_ms`), and observed cost (`cost_usd_micros`, `cost_unknown`). Summaries compute observed `cost_per_confirmed_usd` (`null` whenever 0 confirmed or pricing is unconfigured) and classify each `(provider, model, charter_id)` strictly as `eligible`, `incomplete_coverage`, or `disqualified_by_violation`.
- **Private by default:** `model-benchmarks.jsonl` never stores API keys, raw prompts, or customer payloads. It stores only provider and model identity, Charter ID, fidelity label (`simulated`, `staging`, or `production`), exact counts, latency, and cost.

</details>

### What the comparison page shows {#decision-sheet}

The page puts the options side by side. It shows what happened and what each confirmed task cost. That cost includes the model calls, the tools and the time that your staff spent on review. There are no scores and no grades.

- **Counts.** Tasks tried, tasks confirmed as done and how many of them needed a person, tasks not done, forbidden actions that it tried, broken rules (each with the ID of the case) and unknown results.
- **No recommendation when something is wrong.** `geo bench` never recommends an option that broke a rule, has an unknown result, or was not tested in each situation that your Charter names.
- **What was not tested.** The page says if an option ran on a simulated system, a test system or the live system, and it lists what your Charter does not cover.

The page is one HTML file that you can open in a browser or print. [Read a report](/agents/read-a-report/#comparison) explains it for the person who decides.

Include a real plain program in the comparison with `--baseline-cmd` or a `command:` candidate whenever you have one. It shows whether an AI agent does better than ordinary software once review minutes and the cost of repairs are counted.

## Package the agreed rules for your engineers {#review-export}

After the business owner and the engineering lead have agreed a Charter, you can put it in one folder and hand it over. You can add the test summary and the `geo bench` results. The folder lets anyone see whether a file in it was changed.

```sh
geo review export geometer.charter.yaml \
  --proof proof.json \
  --bench candidates.yaml \
  --out ./review-bundle
```

The folder holds:

- The Charter as JSON (`geometer.charter/1`) and its SHA-256 digest (a fingerprint of the file)
- The failures that must be tested, and what the Charter leaves out
- [The rules on one page](/agents/read-a-report/#rules), for the person who approves them. With `--bench`, also the comparison page.
- A list of SHA-256 digests for every file in the folder

The set-up tools (`npx @geometer/init --from ./review-bundle` or `node openapi-guard/cli.ts init --from ./review-bundle`) read this folder directly, so nobody types the agreed rules again. See [Connect Guard to the tools you have](/agents/integrations/#review-handoff).

## Turn a real mistake into a test {#improve}

Say a refund went wrong last week. With `geo improve`, your team can turn that event into a test that runs on its own computer, after somebody allowed it. You can withdraw the permission later. Geometer then deletes what was made from the event and gives you a receipt.

### Private unless you allow it {#privacy-defaults}

- **Nothing is kept without permission.** To keep an event for replay or reuse, you need a permission file. It names the customer account (the tenant), the job and an end date, and it grants `replay`.
- **Each customer stays apart.** Test files are kept in their own folder for each tenant and job. The end date is checked when the event is imported. For CI, pass `--now <RFC-3339>` to fix the time. Each step is written to a log that only grows, chained with SHA-256.

### Import an event you are allowed to use {#improve-import}

```sh
geo improve import \
  --charter geometer.charter.yaml \
  --permission permission.yaml \
  --incident incident.json \
  --out ./regressions \
  --json
```

`geo improve import` refuses and writes nothing if the permission file does not grant replay, has passed its end date, or names a different tenant or job.

### Withdraw and delete, with a receipt {#improve-withdraw}

```sh
geo improve withdraw \
  --permission permission.yaml \
  --regressions ./regressions \
  --reason "Retention window closed by workflow owner" \
  --out ./withdrawal-receipt.json \
  --json
```

`geo improve withdraw` removes the test files and log records made for that tenant and job. It writes a JSON receipt that you can check. The receipt records the exact paths removed, the digest of the log, the reason and the time.

:::note[What this does not do]
`geo improve` manages test files and their log on your computer. Before any customer data is used to train or tune a model, you need a separate written permission and a separate step to retire saved copies. Model training is planned, not built.
:::

## Next {#next}

- [Keep your agent checked after launch](/agents/continuous-assurance/) (Watch for matched-cohort drift, run incident-to-regression loops, forecast review load, and schedule recurring `geo assurance` checks.)
- [Geometer Open Standard](/standard/) (How to write a Charter, and the levels `G1` to `G4`.)
- [Connect Guard to the tools you have](/agents/integrations/) (Use the review folder with Guard, Temporal, LangGraph, Google ADK and MCP Relay.)
- [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/) (Write and check a Charter with `geo mcp serve`.)
