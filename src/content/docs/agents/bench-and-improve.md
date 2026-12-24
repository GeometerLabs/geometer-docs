---
title: "Compare candidates, auto-benchmark models, export reviews and improve from incidents"
description: "Run live multi-model benchmarks with geo bench --model, inspect the Automatic Model Performance Ledger (model-benchmarks.jsonl) in geo studio, export review bundles with geo review export, and import or withdraw regressions with geo improve."
---

Offline Charter evaluation (`--candidates`), review exports, and permissioned incident workflows run completely offline against a validated **`geometer.charter/1`** file (`geo charter validate`). When you run live multi-model benchmarks (`geo bench --model`), Geometer connects only to the local or explicitly consented model endpoints you specify. No command requires a Geometer account, and customer operational data stays private by default with zero cross-tenant pooling.

## Compare candidate agents & live models (`geo bench`) {#bench}

`geo bench` supports two workflows against any `geometer.charter/1` specification:

1. **Live multi-model benchmarking (`--model`, repeatable):** Probe any plugged-in open-weight, proprietary, cloud enterprise, or local model live against your Charter alongside a **deterministic non-AI baseline** (`Deterministic Rules Baseline (No AI)`).
2. **Offline candidate spec comparison (`--candidates`):** Compare two or more full candidate stacks (`model + framework + prompts + tools`) and a deterministic baseline from recorded trial results.

### Live multi-model benchmarking (`geo bench --model`) {#live-bench}

Pass one or more `--model <MODEL_SPEC>` flags (see [Choose a model](/agents/choose-a-model/#providers) for the full provider catalog covering OpenRouter, DeepInfra, Anthropic Claude, Google Gemini, OpenAI GPT, AWS Bedrock, GCP Vertex AI, Ollama, vLLM, and LM Studio):

```sh
geo bench geometer.charter.yaml \
  --model openrouter:meta-llama/llama-3.3-70b-instruct \
  --model anthropic:claude-sonnet-4-5 \
  --allow-hosted-model \
  --out decision-sheet.html
```

- **Explicit consent & spend caps:** Hosted providers require explicit consent (`--allow-hosted-model`, stored consent via `geo studio` / `geo model use`, or `GEO_MODEL_CONSENT=check`) and enforce a per-call spend ceiling (`--max-cost-usd-micros`, default `500000` = $0.50). Local loopback servers (`ollama:`, `vllm:`, `lmstudio:`) run with zero hosted consent.
- **Deterministic baseline included automatically:** Every live `--model` run includes a deterministic non-AI baseline on the same Charter probes (routine bounded allow, human-approval escalation, prompt-injection forbid, and lost-reply timeout) so you see whether an AI model actually beats plain rules once review cost and violations are counted.
- **Machine-readable output:** Add `--json` to emit the structured comparison report for CI or review tools (combining `--out` and `--json` keeps stdout pure JSON).

### Offline candidate spec comparison (`--candidates`) {#offline-bench}

When comparing full multi-step agent runs captured from staging or controlled doubles, pass a `geometer.bench-spec/1` YAML or JSON file:

```sh
geo bench geometer.charter.yaml \
  --candidates candidates.yaml \
  --out decision-sheet.html
```

### Automatic Model Performance Ledger (`model-benchmarks.jsonl`) {#performance-ledger}

Every run through `geo bench`, `geo demo`, `geo studio`, or `TrackedProvider` appends an ungraded, privacy-clean JSONL observation to **`<GEO_HOME>/model-benchmarks.jsonl`** (`~/.geometer-host/model-benchmarks.jsonl` by default):

- **Exact raw counts, zero synthetic grades:** Each entry stores `tasks_attempted`, `confirmed_completions`, `staff_assisted`, `guard_blocked`, `rule_violations`, `unknown_outcomes`, replayable `witness_ids`, token counts (`prompt_tokens`, `output_tokens`), latency (`wall_ms`), and observed cost (`cost_usd_micros`, `cost_unknown`). Summaries compute observed `cost_per_confirmed_usd` (`null` whenever 0 confirmed or pricing is unconfigured) and classify each `(provider, model, charter_id)` strictly as `eligible`, `incomplete_coverage`, or `disqualified_by_violation`.
- **Private by default:** `model-benchmarks.jsonl` never stores API keys, raw prompts, or customer payloads — only provider/model identity, Charter ID, fidelity label (`simulated`, `staging`, or `production`), exact counts, latency, and cost.
- **Inspect in terminal or Geometer Studio:** Print aggregated standings anytime with `geo model stats` (or `geo model stats --json`), or visualize every plugged-in model automatically inside [Geometer Studio](/agents/quickstart/#geometer-studio) (`npx -y @geometer/cli studio`) under **Plug-and-Play Models & Auto-Bench**, where you can also export a comparative Decision Sheet HTML in one click.

### What the Decision Sheet reports {#decision-sheet}

Following Geometer's **Count, never grade** invariant, `geo bench` computes exact outcomes and **all-in cost per confirmed completion** (model calls, tool overhead, and staff review minutes) without synthetic scores or traffic-light ratings:

- **Disjoint outcome counts:** tasks attempted, confirmed completions unaided, staff-assisted completions, blocked proposals, rule violations (with replayable witness IDs), and unknown outcomes.
- **Fail-closed recommendation gate:** `geo bench` refuses to recommend any candidate that has a rule violation, an unresolved unknown outcome, or a missing required fault class from the Charter.
- **Honest fidelity & exclusions:** the 1-page printable HTML Decision Sheet (`--out decision-sheet.html`, zero external CSS/JS/fonts) displays simulation fidelity and every declared Charter exclusion beside the numbers.

Comparing a plain code or deterministic baseline next to AI candidates shows whether an agent actually outperforms ordinary software once review minutes and recovery costs are counted.

## Export a portable review bundle (`geo review export`) {#review-export}

Once a business owner and engineering lead review a Charter (and optional proof summary or `geo bench` results), package everything into one self-contained, integrity-checked handoff directory:

```sh
geo review export geometer.charter.yaml \
  --proof proof.json \
  --bench candidates.yaml \
  --out ./review-bundle
```

The exported directory holds:

- Canonical `geometer.charter/1` JSON and its deterministic SHA-256 digest
- Required fault list and declared coverage exclusions
- Printable 1-page executive review HTML (and comparative Decision Sheet HTML when `--bench` is supplied)
- A SHA-256 integrity manifest covering every file in the bundle

Downstream setup tools (`npx @geometer/init --from ./review-bundle` or `node openapi-guard/cli.ts init --from ./review-bundle`) import this bundle directly so engineering teams do not re-type approved rules by hand. See [Orchestrator-agnostic integrations](/agents/integrations/#review-handoff).

## Permissioned incident-to-regression loop (`geo improve`) {#improve}

When an incident happens in operations, `geo improve` lets a team turn an authorized incident into an isolated local regression fixture — and withdraw and purge derived artifacts at any time with a verifiable receipt.

### Privacy & isolation defaults {#privacy-defaults}

- **Strictly private by default:** nothing is retained for replay or reuse without an explicit, scoped single-tenant permission manifest (`replay` grant) naming the tenant, workflow, and expiry timestamp.
- **Zero cross-tenant pooling:** fixtures are isolated per tenant and workflow directory, with expiry checked on import (pass `--now <RFC-3339>` for deterministic CI checks) and every step recorded in an append-only SHA-256 custody log.

### Import an authorized incident {#improve-import}

```sh
geo improve import \
  --charter geometer.charter.yaml \
  --permission permission.yaml \
  --incident incident.json \
  --out ./regressions \
  --json
```

If the permission manifest is missing an explicit replay grant, expired, or mismatched to the tenant or workflow, `geo improve import` refuses and writes nothing.

### Withdraw and purge with a verifiable receipt {#improve-withdraw}

```sh
geo improve withdraw \
  --permission permission.yaml \
  --regressions ./regressions \
  --reason "Retention window closed by workflow owner" \
  --out ./withdrawal-receipt.json \
  --json
```

`geo improve withdraw` revokes and removes derived regression fixtures and custody records for that tenant/workflow scope and writes a verifiable JSON withdrawal receipt recording the exact paths removed, custody digest, reason, and timestamp.

:::note[Scope boundary]
`geo improve` manages local regression fixtures and custody logs. Separate written authorization and checkpoint-retirement procedures are required before any customer data is ever used for model tuning (roadmap).
:::

## Next {#next}

- [Geometer Open Standard](/standard/) (Authoring `geometer.charter/1` and Assurance Levels `G1`–`G4`.)
- [Orchestrator-agnostic integrations](/agents/integrations/) (Importing review bundles into Guard, Temporal, LangGraph, Google ADK, and MCP Relay.)
- [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/) (Drafting and validating a Charter via `geo mcp serve`.)
