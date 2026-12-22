---
title: "Compare candidates, export reviews and improve from incidents"
description: "Use geo bench to compare candidate agent stacks against a deterministic baseline, geo review export to package a portable handoff bundle, and geo improve for permissioned single-tenant regressions and withdrawal receipts."
---

Every command on this page runs completely offline against a validated **`geometer.charter/1`** file (`geo charter validate`). No command requires a Geometer account, and customer operational data stays private by default with zero cross-tenant pooling.

## Compare candidate agents (`geo bench`) {#bench}

`geo bench` compares **two or more candidate agent stacks** (`model + framework + prompts + tools`) — alongside a **deterministic non-AI baseline** — against one `geometer.charter/1` specification and its required fault classes:

```sh
geo bench geometer.charter.yaml \
  --candidates candidates.yaml \
  --out decision-sheet.html
```

Add `--json` to emit the structured comparison report for CI or review tools.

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
