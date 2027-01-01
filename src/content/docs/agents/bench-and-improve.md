---
title: "Compare AI models on your own work"
description: "Give several AI models the same work, see which ones keep to your rules, and turn a real mistake into a check."
---

Several AI models can do the same job, and they do not make the same mistakes. `geo bench` gives each model the same cases and counts what happened: how many jobs it finished, how many needed a person, how often it broke a rule and what it cost. You can add an ordinary program without AI, so you see whether you need AI for the job.

The comparison runs on your own computer. Geometer uses a hosted model only after you allow it, and each request has a price limit. Your prompts and your customers’ data are not stored in the results.

## Compare AI models or whole agents {#bench}

`geo bench` reads the rules in your [Charter](/standard/charter/) (your rules file) and gives every option the same cases. There are two ways to use it.

1. **Ask models now.** You name the models, and Geometer asks each one the same cases. Use `--model`, once for each model.
2. **Use a plan.** You write the options into a file. Geometer asks them, or it reads results that you already have. Use `--candidates`.

Does a program without AI do this job today? Add it with `--baseline-cmd`, and you see what AI changes. If you leave it out, the comparison says that it has nothing to compare with. It does not make up numbers.

<details>
<summary>In technical terms</summary>

- **What a model gets.** The rules, the proposed action, the input and the text that a tool returned. It never gets the expected decision. The cases come in a mixed order, and each one has a neutral number instead of its name.
- **`--baseline-cmd <COMMAND>`.** Geometer starts your program once for each case and writes the case as one line of JSON to its standard input, without the expected decision. The program answers on standard output with `allow`, `require_human` or `forbid`, or with a JSON object that has the field `decision`.
- **`--baseline <REPORT_JSON>`** is something else. It compares the new report with an earlier one.
- **Without a program.** The report has no row for it (`includes_deterministic_baseline: false`) and prints `Savings against current workflow: unavailable.`

</details>

### Ask live models {#live-bench}

Name each model with `--model`. [Connect an AI model](/agents/choose-a-model/#providers) lists the companies and the local programs that you can use.

```sh
geo bench geometer.charter.yaml \
  --model openrouter:meta-llama/llama-3.3-70b-instruct \
  --model anthropic:claude-sonnet-4-5 \
  --allow-hosted-model \
  --out comparison.html
```

- **See the cost first.** Add `--dry-run`. Geometer counts the questions and estimates the cost, and it asks no model.
- **You allow it, and there is a price limit.** A hosted model (one that a company runs for you) is used only after you agree. Give `--allow-hosted-model`, use consent that you saved with `geo studio` or `geo model use`, or set `GEO_MODEL_CONSENT=check`. Each call has a spending limit, `--max-cost-usd-micros`, in millionths of a US dollar. The default is `500000`, which is $0.50. Models on your own computer (`ollama:`, `vllm:`, `lmstudio:`) need no consent.
- **Use your own cases.** Give a file with `--cases`. Without it, Geometer makes cases from your rules, such as a routine action, a case that must go to a person, a message with hidden instructions and a reply that never arrives.
- **Use the result in another program.** Add `--json`. With `--out` and `--json` together, standard output stays pure JSON.

<details>
<summary>In technical terms</summary>

Every report (`geometer.bench-report/1`) says what was run, so that somebody else can repeat it. It holds the digests of the rules, the plan and the cases (`charter_digest`, `spec_sha256`, `dataset_sha256`). The field `execution_config` holds the version of `geo`, the seeds, the limit for tokens, the time limit and the exact name of each model.

</details>

### See a finished comparison {#public-dashboard}

On [Compare AI models](https://agents.geometer.dev/compare) you find a finished comparison: 24 security alerts, five open models and a program with fixed rules. Say what one review costs you, and the page works out the cost again. You can also try your own rows there. They stay in your browser, and you can save them as a project for `geo bench`.

[How we compare AI models](/agents/benchmark-methodology/) explains the method, and what that test cannot tell you.

### Compare recorded results {#offline-bench}

You may already have results of whole agents, from a test system or with stand-in services. Describe them in a file and pass it in. The format is `geometer.bench-spec/1`, in YAML or JSON.

```sh
geo bench geometer.charter.yaml \
  --candidates candidates.yaml \
  --out comparison.html
```

The same file can name models or a program that Geometer should run now. Then a hosted model needs `--allow-live-providers`.

### The record of how each model did {#performance-ledger}

Geometer keeps a list on your computer of how every model did. Each run through `geo bench`, `geo studio` or `TrackedProvider` adds a line to the file `model-benchmarks.jsonl`. So you can compare a model today with the same model last month. The demo does not write to this file.

The file holds plain counts and no scores. It never holds your API keys, your prompts or your customers' data.

To see the totals in a terminal, run `geo model stats` (add `--json` for data). In [Geometer Studio](/agents/studio/#ask) (`npx -y @geometer/cli studio`), open **Models** under the board to compare models on your own practice cases. The step **Overview** has a comparison page that you can print.

<details>
<summary>In technical terms</summary>

The file is **`<GEO_HOME>/model-benchmarks.jsonl`** (`~/.geometer-host/model-benchmarks.jsonl` by default). Each line is one JSON object with counts and no private data.

- **Counts and no grades.** Each entry stores `tasks_attempted`, `confirmed_completions`, `staff_assisted`, `guard_blocked`, `rule_violations`, `unknown_outcomes`, replayable `witness_ids`, token counts (`prompt_tokens`, `output_tokens`), latency (`wall_ms`), and observed cost (`cost_usd_micros`, `cost_unknown`). Summaries compute observed `cost_per_confirmed_usd` (`null` whenever 0 confirmed or pricing is unconfigured) and classify each `(provider, model, charter_id)` strictly as `eligible`, `incomplete_coverage`, or `disqualified_by_violation`.
- **No private data.** The file never stores API keys, prompts or customer data. It stores only provider and model identity, Charter ID, fidelity label (`simulated`, `staging`, or `production`), exact counts, latency, and cost.

</details>

### What the comparison page shows {#decision-sheet}

The page puts the options side by side. It shows what happened and what each confirmed task cost. That cost includes the model calls, the tools and the time that your staff spent on review. There are no scores and no grades.

- **Counts.** Tasks tried, tasks confirmed as done and how many of them needed a person, tasks not done, forbidden actions that it tried, broken rules (each with the ID of the case) and unknown results.
- **No recommendation when something is wrong.** `geo bench` never recommends an option that broke a rule, has an unknown result, or was not tested in each situation that your Charter names.
- **What was not tested.** The page says if an option ran on a simulated system, a test system or the live system, and it lists what your Charter does not cover.

The page is one HTML file that you can open in a browser or print. [Read a report](/agents/read-a-report/#comparison) explains it for the person who decides.

Add your ordinary program to the comparison whenever you have one. It shows whether AI does better once reviews and repairs are counted.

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

- [Keep your agent checked after launch](/agents/continuous-assurance/) shows how to notice that a model has changed, and how to repeat the comparison every week.
- [Geometer Open Standard](/standard/) explains how to write a Charter, and the levels `G1` to `G4`.
- [Connect Guard to the tools you have](/agents/integrations/) uses the review folder with Guard, Temporal, LangGraph, Google ADK and MCP.
- [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/) shows how to write and check a Charter with your assistant.
