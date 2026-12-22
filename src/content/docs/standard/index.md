---
title: Geometer Open Standard
description: Plain-language guide to the Geometer Charter (geometer.yaml), Assurance Levels G1–G4, offline Proof Envelopes (geometer.proof), and the 3-ring ecosystem.
---

The **Geometer Open Standard** (Apache-2.0, maintained in `geometer-spec`) defines a vendor-neutral way to bound automated software and AI agents across four composable stages:

```text
1. Charter (Declare) -> 2. Explore (Crash-Test) -> 3. Guard (Enforce) -> 4. Verify (Reconcile)
```

Any engineering team, buyer, or independent reviewer can adopt the specification without proprietary tooling or vendor lock-in.

## 1. Declare a Charter (`geometer.charter/1`) {#charter}

A **Charter** ([`geometer.charter/1`](/standard/charter/)) is a version-controlled YAML or JSON file committed beside the workflow it governs. Read the [plain-language Charter format guide](/standard/charter/) for a complete field-by-field walkthrough and copy-paste example. Each Charter covers **one delegated action** that can change something the business cares about, and names:

- **Accountable owner** — the role, approval system, and contact authorized to keep, narrow, or revoke automation authority.
- **Action & system of record** — the exact target operation and the authoritative ledger or ticket system that settles what actually happened.
- **Autonomy partition** — what the workflow may `allow` on its own, when it must `require_human` approval, and what is strictly `forbid`den even with approval.
- **Unknown-outcome policy (`on_unknown_outcome`)** — fail-closed behavior when a reply is lost or confirmation is delayed (`hold_for_human`, `deny`, `reconcile_first`, or `escalate_and_freeze`). Blind retry is never valid.
- **Coverage & exclusions** — the exact routes covered and an explicit, non-empty list of bypass paths or external dependencies outside the control boundary.

### Charter-first MCP Setup Wizard (`geo mcp serve`) {#charter-wizard}

The fastest way to draft and validate a Charter inside **Claude Code**, **Cursor**, or any MCP client is via `geo mcp serve` (shipped in `v0.2.0`):

1. On connect, `status` checks for `geometer.charter.yaml`, `geometer.charter.json`, or `.geometer/charter.{yaml,json}`.
2. If none exists, invoke the **`setup_charter`** MCP prompt: the assistant inspects your repo read-only, asks 4 plain-English questions, calls `charter_template` (`secops`, `payments`, `commerce`, `markets`, or `general`), confirms every boundary, exclusion, and accountable human owner with you, validates via `charter_validate`, and writes the file with `charter_write`.
3. Human sign-off is never fabricated — `charter_write` rejects invalid charters, paths outside the project folder, and overwrites unless explicitly requested.

See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/#charter-wizard) for the full tool reference.

### Five-way conformance parity (`charter/vectors.json`) {#conformance}

`geometer-spec/charter/vectors.json` defines **5 positive and 11 negative normative test vectors** (covering unknown fields, empty exclusions, blind retry on unknown, missing G4 signing suite, and invalid ID grammar). Every conforming implementation — the spec Python validator, Rust `geo-charter`, Go `geocharter`, TypeScript `@geometer/contracts`, and Python `geometer_contracts` — accepts all positive vectors with byte-identical canonical SHA-256 digests and rejects every negative vector.

```yaml
spec: geometer.charter/1
id: payments.refund-payout
version: 1
owner:
  role: payments-lead
  approval_system: jira-change-control
action:
  name: submit-refund
  target: payments-gateway
  system_of_record: stripe-settlement-ledger
autonomy:
  allow: ["Submit at most one payout for an approved return under the active limit"]
  require_human: ["Return amount exceeds threshold or original approval expired"]
  forbid: ["Retry a payout automatically when prior gateway outcome is unknown"]
  on_unknown_outcome: reconcile_first
coverage:
  covered_paths: ["refund-worker -> geo-guard -> payments-gateway"]
  exclusions: ["Manual payouts issued directly from the provider dashboard"]
```

## 2. Assurance Levels (`G1`–`G4`) {#assurance-levels}

Geometer replaces opaque risk scores with four cumulative, auditable **Assurance Levels**. Every level claim is scoped to a named Charter, a pinned software revision, and an explicit control boundary.

| Level | Name | What it establishes | Primary artifact |
| :--- | :--- | :--- | :--- |
| **G1** | **Declared** | Boundary, human owner, approval system, system of record, unknown-outcome policy, and exclusions are recorded in a schema-valid Charter and reviewed by the owner. | `geometer.yaml` + one-page decision review |
| **G2** | **Crash-Tested** | Meets G1, plus bounded fault-injection and concurrency trials (`geo test` / Explore) ran against controlled doubles or sandboxes, producing reproducible witnesses and explicit unknowns. | Exploration report + regression fixtures (`geo/2`) |
| **G3** | **Guarded** | Meets G2, plus a fail-closed runtime Guard (`geo guard`) enforces pinned `rule_digest` definitions before irreversible side effects dispatch. | Runtime Guard binding + pre-effect decision log |
| **G4** | **Reconciled** | Meets G3, plus every action chain or reporting window emits signed Proof Envelopes verified offline (`geo verify`) and reconciled against the declared `system_of_record`. | Signed `geometer.proof` envelope + ledger reconciliation |

### Honesty Invariants

Every conforming tool, report, and verifier must uphold four invariants:

1. **Count, never grade** — Report exact counts of trials, injected faults, violations, unknowns, and exclusions; never synthetic percentage scores or traffic-light ratings.
2. **Unknown is never pass** — Missing evidence, unexercised rules, or ambiguous provider responses remain `unknown` or `not_exercised`, never `passed`.
3. **Simulation != production** — Trials against local doubles or stand-in models stay labeled `simulated` and never claim production readiness.
4. **Signature establishes integrity, not completeness** — A valid cryptographic signature confirms who signed exact canonical bytes and that those bytes did not change; it never establishes that every code path was tested or covered.

## 3. Proof Envelopes (`geometer.proof`) {#proof}

A Geometer proof artifact wraps native records in a canonical **`geometer.envelope/1`** container (`geometer.proof` / JSON) verified offline with no network access or vendor account:

- **Canonical encoding** — UTF-8 sorted-key JSON with strict rejection of unknown fields so every language implementation hashes identical bytes.
- **Cryptographic suites** — Supports `ed25519`, post-quantum `ml-dsa-65`, and hybrid `ed25519+ml-dsa-65` (where both signatures must verify), plus optional hardware TEE attestation (`amd-sev-snp`, `intel-tdx`).
- **Three independent axes** — Offline verifiers report `outcome` (what the tests or guard observed), `integrity` (signature and digest validity), and `applicability` (whether the scope, build revision, and expiry still match) separately without collapsing them into a single tick.

See [Verify records](/agents/verify-records/) to inspect a proof envelope locally.

## 4. The 3-Ring Ecosystem {#ecosystem}

The standard stays small and independent; tooling layers around it in three rings so teams adopt only what their workflow requires:

| Ring | Role | Components & Documentation |
| :--- | :--- | :--- |
| **Ring 1 — Standard & Open Core** | Vendor-neutral specification, core CLI/engine, SDKs, and offline verifiers (Apache-2.0) | [Geometer Agents & Core](/agents/introduction/), [Quickstart](/agents/quickstart/), [Bench, Review & Improve](/agents/bench-and-improve/), [Orchestrator Integrations](/agents/integrations/), [v0.2.0 Packages](/agents/packages/), [Guard](/agents/guard/), [Verify records](/agents/verify-records/) |
| **Ring 2 — Assurance Modules** | Optional state and privacy boundaries that plug into a Charter | [Geometer Memory](/memory/quickstart/) (bitemporal facts & erasure receipts), [Geometer Trust](/trust/) (Vault, Masked AI, Sealed AI) |
| **Ring 3 — Domain Packs & Templates** | Pre-built rule sets, fault fixtures, and 16 open-source Apache-2.0 Agent Templates (`geometer-packs/templates/`) | [Geometer Commerce](/commerce/) (refunds, returns, margin guards), [Geometer Markets](/markets/) (broker order limits & trade ledgers), [Open-Source Agent Templates](/agents/templates/) |
| **Commercial Operations** | Turnkey private-VPC runtime & Shared Customer Workspace | [Enterprise VPC & Workspace](/agents/enterprise-vpc/) |
| **Standalone** | Independent specialist tool with its own buyer journey | [Geometer Quantum](/quantum/) (post-quantum cryptography inventory & migration reports) |

### Open-Source Agent Templates (`geometer-packs/templates/`) {#templates}

Builders and local Operators can start immediately with **16 open-source Apache-2.0 Agent Templates** maintained in `geometer-packs/templates/` (covering bookings, invoices, credit books, fees, orders, stock orders, refunds, and village/public desks, along with Go runtimes, shared `modules/`, dated `prices/`, deploy `bundle/`, and multilingual selling guides). Browse the rendered reference at [Agent templates](/agents/templates/) or read the localized [Selling guides](/agents/guides/).

Questions or feedback on the specification? Email [hello@geometer.dev](mailto:hello@geometer.dev).
