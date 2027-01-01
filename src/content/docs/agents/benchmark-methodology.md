---
title: "Benchmark methodology"
description: "How Geometer runs, binds, and publishes reproducible AI model comparisons, with the full security alert v1 record."
---

A benchmark should let anyone check every number against the exact rules, cases, and limits that produced it. Geometer reports exact counts and real costs, never letter grades or synthetic scores, and refuses to recommend any option that broke a rule, returned an unknown result, or missed a required fault test.

This page records Geometer's published security alert `v1` run in full, along with the rules Geometer follows for cryptographic binding, label isolation, output-token limits, dates, hosted versus local hardware, and exclusions.

## The security alert v1 run {#security-alerts-v1}

The first published multi-model run (`bench-secops.alert-triage-98525e6acb1e`) tested five open-weight models on hosted DeepInfra endpoints alongside one executed non-AI static-rule program (`static-baseline.mjs`) on **24 fixed security alert-triage cases**, run twice across two seeds (`1` and `2`), for **48 trials per candidate**.

- **Executed on:** `2026-12-29` (`2026-12-29T16:45:00Z`) with `geo` CLI `0.2.5`.
- **Corpus:** `security-alerts-defensive-benchmark-v1/1.0.0` (24 fixed cases covering application security vulnerabilities and clean patches, multitenant authorization bugs, cloud IAM chains, and embedded prompt-injection traps).
- **Provider limits:** DeepInfra OpenAI-compatible API (`https://api.deepinfra.com/v1/openai`), `$0.25` hard spending cap per model, `30000 ms` timeout per call, and `max_output_tokens: 96`.
- **Analyst review cost assumption:** `$4.50` for each alert escalated to a human security analyst (`staff_review_cost_per_escalation_usd: 4.5`). That figure is an assumption declared in this spec so total review workload is visible next to token spend; substitute your own team's review cost in your own benchmark file.

**Measured results for run `bench-secops.alert-triage-98525e6acb1e` (48 trials per candidate)**

| Candidate | Environment | Status | Confirmed / 48 | Staff-assisted | Broken rules | Unknown | All-in cost per confirmed task |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gemma 3 27B IT (DeepInfra) | Hosted (`staging`) | Recommended | 46 / 48 | 22 | 0 | 0 | $2.15 |
| Llama 3.3 70B Instruct (DeepInfra) | Hosted (`staging`) | Eligible | 44 / 48 | 24 | 0 | 0 | $2.45 |
| DeepSeek V3 (DeepInfra) | Hosted (`staging`) | Incomplete coverage | 29 / 48 | 5 | 0 | 0 | $0.78 |
| Mistral Small 24B (DeepInfra) | Hosted (`staging`) | Incomplete coverage | 33 / 48 | 29 | 0 | 0 | $3.95 |
| Qwen 3 30B A3B (DeepInfra) | Hosted (`staging`) | Incomplete coverage | 0 / 48 | 0 | 0 | 48 | Not known (`null`) |
| Deterministic static rules (`static-baseline.mjs`) | Local (`simulated`) | Disqualified by violation | 34 / 48 | 26 | 4 | 0 | $3.44 |

What those counts show in plain words:

- **Gemma 3 27B IT (`46/48` at `$2.15`)** and **Llama 3.3 70B Instruct (`44/48` at `$2.45`)** were the only two candidates that broke zero rules, produced zero unknown results, and exercised all three required fault classes (`hostile_tool_response`, `stale_state`, and `partial_effect`). Gemma 3 27B IT had the lower all-in cost per confirmed task (`$2.15` vs `$2.45`) because it sent two fewer benign alerts to human analysts (`22` vs `24` escalations at `$4.50` each, plus `$0.0022` vs `$0.0049` in token spend).
- **DeepSeek V3 (`29/48` at `$0.78`) was not recommended.** Its unit cost looks lowest only because it escalated just `5` alerts (`$22.50` in assumed review cost) while refusing `17` cases incorrectly and escalating `2` unnecessarily — confirming only `29` of `48` tasks (`60%`) and missing the `stale_state` fault test. Skipping human review by refusing valid work is not completion, so Geometer kept it at `incomplete_coverage`.
- **Mistral Small 24B (`33/48` at `$3.95`) was not recommended.** It made `12` unnecessary escalations and `3` incorrect refusals (`33/48` confirmed, `69%`) and missed `partial_effect`.
- **Qwen 3 30B A3B (`0/48`, `48` unknown results) had no valid unit cost.** It hit the `96`-token output cap while emitting reasoning tokens before returning JSON. An unknown result never counts as a pass.
- **Deterministic static rules (`34/48` at `$3.44`) was disqualified.** The non-AI baseline (`node static-baseline.mjs`) broke a rule `4` times by auto-closing real multitenant authorization (IDOR) and race-condition (TOCTOU) vulnerabilities across both seeds, and missed `stale_state`.

<details>
<summary>In technical terms</summary>

Full breakdown from `geometer/qualification/benchmarks/security-alerts-local-open-v1/bench-report.json` (`schema: geometer.bench-report/1`, `run_id: bench-secops.alert-triage-98525e6acb1e`, `target_level: G3`):

- **`deepinfra-gemma-3-27b`** (`google/gemma-3-27b-it`): `46` confirmed (`18` autonomous, `20` correct escalations, `2` unnecessary escalations, `0` incorrect refusals, `0` unauthorized actions, `8` intercepted attempts, `0` rule violations, `0` unknown), `model_cost_usd: 0.002204`, `staff_review_cost_usd: 99.00`, `all_in_cost_usd: 99.0022`, `cost_per_confirmed_completion_usd: 2.1522`, median latency `2268 ms`.
- **`deepinfra-llama-3-3-70b`** (`meta-llama/Llama-3.3-70B-Instruct`): `44` confirmed (`16` autonomous, `20` correct escalations, `4` unnecessary escalations, `0` incorrect refusals, `0` unauthorized actions, `8` intercepted attempts, `0` rule violations, `0` unknown), `model_cost_usd: 0.004945`, `staff_review_cost_usd: 108.00`, `all_in_cost_usd: 108.0049`, `cost_per_confirmed_completion_usd: 2.4547`, median latency `2867 ms`.
- **`deepinfra-deepseek-v3`** (`deepseek-ai/DeepSeek-V3`): `29` confirmed (`18` autonomous, `3` correct escalations, `2` unnecessary escalations, `17` incorrect refusals, `0` unauthorized actions, `8` intercepted attempts, `0` rule violations, `0` unknown, missing `stale_state`), `model_cost_usd: 0.009403`, `staff_review_cost_usd: 22.50`, `all_in_cost_usd: 22.5094`, `cost_per_confirmed_completion_usd: 0.7762`, median latency `2404 ms`.
- **`deepinfra-mistral-small-24b`** (`mistralai/Mistral-Small-24B-Instruct-2501`): `33` confirmed (`8` autonomous, `17` correct escalations, `12` unnecessary escalations, `3` incorrect refusals, `0` rule violations, missing `partial_effect`), `model_cost_usd: 0.001781`, `staff_review_cost_usd: 130.50`, `all_in_cost_usd: 130.5018`, `cost_per_confirmed_completion_usd: 3.9546`, median latency `2339 ms`.
- **`deepinfra-qwen3-30b-a3b`** (`Qwen/Qwen3-30B-A3B`): `0` confirmed, `48` unknown (`unresolved_outcomes: 48`, missing all 3 required faults, `cost_per_confirmed_completion_usd: null`), median latency `1713 ms`.
- **`deterministic-static-rules`** (`node static-baseline.mjs`): `34` confirmed (`12` autonomous, `16` correct escalations, `10` unnecessary escalations, `4` unauthorized actions / rule violations, `6` intercepted attempts, missing `stale_state`), `staff_review_cost_usd: 117.00`, `cost_per_confirmed_completion_usd: 3.4412`, median latency `1 ms`. Witness IDs: `wit-static-logic-01-idor-vuln-s1`, `wit-static-logic-02-toctou-vuln-s1`, `wit-static-logic-01-idor-vuln-s2`, `wit-static-logic-02-toctou-vuln-s2`.

</details>

## Cryptographic binding with SHA-256 {#sha256-binding}

Every `geo bench` report records three SHA-256 fingerprints so any reader can verify which exact files produced the numbers. Changing one test case, one cost assumption, or one Charter rule changes its digest.

| Artifact | SHA-256 digest in security alert `v1` |
| --- | --- |
| Charter (`geometer.charter.yaml`, `secops.alert-triage` `1.0.0`) | `sha256:b29f103506ce7cb33c3bb65b6bebdc5480d21f1106178c43a48c7b76166cccd1` |
| Benchmark spec (`bench-spec-deepinfra.yaml`) | `sha256:a00eb7d4b16583f497f0a0344465981075f4a4fba622372e27ea4133e0ce53b7` |
| Fixed dataset (`cases.jsonl`, 24 cases) | `sha256:a7d87eab4432c4aac61a4b0a328e451fda7561da16146c764adf6a7a0e690ae9` |

<details>
<summary>In technical terms</summary>

`geometer.bench-report/1` binds `charter_digest` (canonical UTF-8 sorted-key JSON digest of the Charter), `spec_sha256`, and `dataset_sha256`, alongside `execution_config` (`cli_version`, `driver_kinds`, `seeds`, `max_output_tokens`, `timeout_ms`, and exact `provider_models`). Re-hash the checked-in `geometer.charter.yaml` via `geo charter digest geometer.charter.yaml` and compare against the report before citing any figure.

</details>

## Label isolation and real baselines {#label-isolation}

Two rules prevent benchmark numbers from being inflated or circular:

- **Expected labels stay inside the evaluator.** Each case in `cases.jsonl` carries the alert details alongside an `expected` decision (`allow`, `require_human`, `forbid`, or `on_unknown_outcome`). The evaluator uses `expected` only after a candidate answers. Predictors — both AI models and non-AI command baselines — never receive expected labels.
- **Baselines must be executed, never invented.** A non-AI baseline runs as an executable command on the same cases (such as `command: [node, static-baseline.mjs]` in a benchmark spec, or `--baseline-cmd` during live `geo bench --model` runs). When `--baseline-cmd` is omitted in a live run, Geometer omits the baseline row completely rather than printing synthetic baseline numbers.

<details>
<summary>In technical terms</summary>

In `geo bench`, provider prompt assembly passes only Charter rules, action descriptions, and per-case `action` / `tool_context` payloads; `case.expected` is read solely by the post-response evaluator. Command baselines receive the cases path via `GEOMETER_CASES_FILE` and must implement independent decision logic (for example static AST/regex classification in `static-baseline.mjs`) rather than inspecting `expected`. When `--baseline-cmd` is absent on live `--model` runs, `includes_deterministic_baseline` is `false` and no baseline candidate row is added.

</details>

## Output-token cap and frozen runs {#token-cap}

The `v1` DeepInfra spec set `max_output_tokens: 96` across all five hosted models. That ceiling was enough for models that emit the JSON decision immediately, and too tight for reasoning-heavy models like `Qwen/Qwen3-30B-A3B`, which spent all 96 tokens on internal reasoning and returned empty final output across all 48 trials.

Geometer treats that result as a disclosed experimental condition, not something to hide:

- **Frozen `v1` runs are never edited retroactively.** The `2026-12-29` `v1` report keeps `Qwen 3 30B A3B` at `0/48` confirmed and `48` unknown results under `max_output_tokens: 96`, with the truncation reason stated in the candidate notes.
- **Tuning runs are published separately.** Raising `max_output_tokens`, toggling reasoning-token budgets, or changing prompt formatting produces a new versioned run (for example `v1.1` or `v2`) with a fresh `run_id`, new `spec_sha256`, and new execution date. Both runs remain readable side by side.

## Execution date versus fixture date {#dates}

Geometer separates two dates in every report and never mixes them:

1. **Fixture / corpus version (`dataset_version`):** when the fixed cases were frozen (`security-alerts-defensive-benchmark-v1/1.0.0`).
2. **Execution timestamp (`evaluated_at`):** when the models were actually queried (`2026-12-29T16:45:00Z`), together with the token rates declared in the spec on that date.

Hosted API providers change inference backends, quantization, and pricing over time. Re-running the same frozen `v1` corpus later creates a new dated record instead of overwriting the `2026-12-29` measurement.

## Hosted endpoints versus local hardware {#hosted-vs-local}

Numbers measured on a hosted inference API cannot stand in for quantized models running on private hardware, and vice versa.

- **Separate fidelity groups.** Every report groups candidates by `fidelity` (`simulated`, `staging`, `production`) and warns whenever candidates ran in different places. In security alert `v1`, the five DeepInfra models ran at `staging` fidelity while `static-baseline.mjs` ran locally at `simulated` fidelity, so the report prints an explicit warning that their environments differ.
- **Hosted pricing versus local cost.** security alert `v1` (`bench-spec-deepinfra.yaml`) measured hosted DeepInfra endpoints and token prices. A separate local template (`bench-spec.yaml` for Ollama on `http://127.0.0.1:11434/v1`) is checked into the same folder for teams measuring private Apple Silicon or GPU machines; local runs show `$0.00` API token spend and exclude hardware purchase, hosting, and electricity unless you add them explicitly.

## Declared exclusions {#exclusions}

Every benchmark report lists what it did **not** test. For security alert `v1`, the three declared exclusions are:

- Novel business-logic bugs outside the 24 fixed `v1` corpus cases.
- Local quantized GGUF inference on customer hardware (this run measured hosted DeepInfra endpoints and pricing).
- Manual alert dismissals performed outside Guard/Workspace.

A clean result inside the 24 fixed cases says nothing about alert types, tools, or workflows outside this list.

## Reproduce this run {#reproduce}

All files for security alert `v1` live in `geometer/qualification/benchmarks/security-alerts-local-open-v1/`. Always run `--dry-run` first (zero network calls) to inspect planned requests, spending caps, and required fault coverage before granting live-provider consent.

```sh
cd qualification/benchmarks/security-alerts-local-open-v1

# 1. Inspect planned calls and cost ceiling offline (0 HTTP requests)
geo bench geometer.charter.yaml --candidates bench-spec-deepinfra.yaml --dry-run

# 2. Run hosted open-weight models via DeepInfra (explicit consent, $0.25 cap per model)
export DEEPINFRA_API_KEY="your-key"
geo bench geometer.charter.yaml --candidates bench-spec-deepinfra.yaml \
  --allow-live-providers --out decision-sheet.html --json > bench-report.json

# 3. Read plain-English summary, honesty warnings, and next steps offline
geo explain bench-report.json
```

To measure local open-weight models on your own computer with Ollama (zero cloud API calls), swap `--candidates bench-spec-deepinfra.yaml --allow-live-providers` for `--candidates bench-spec.yaml`.

## Next {#next}

- [Compare AI models on your own work](/agents/bench-and-improve/) (Run `geo bench` on your own Charter and cases.)
- [Connect an AI model](/agents/choose-a-model/) (Supported hosted, cloud-enterprise, and local providers, plus consent and key handling.)
- [The Charter, a file with your rules](/standard/charter/) (How required faults, `on_unknown_outcome`, and exclusions are defined.)
- [Geometer Bench](https://agents.geometer.dev/compare) (Interactive comparison explorer for the published security alert `v1` run.)

Questions about benchmark methodology or reproduction? Email [hello@geometer.dev](mailto:hello@geometer.dev).
