---
title: "Geometer Charter format (geometer.charter/1)"
description: "Plain-language guide to geometer.charter/1 — the open rules file that defines what AI may do, when a person must step in, what sits outside scope, and which record confirms what happened."
---

A **Geometer Charter (`geometer.charter/1`)** is a small, plain-text rules file (written in YAML or JSON) that both business leads and engineers can read.

Before AI touches anything live, the Charter puts four decisions in one place:

1. **What AI may do** on its own (and the exact action it covers).
2. **What still needs a person** (approval thresholds, exceptions, and the named owner).
3. **What happens when a reply goes missing or is unclear** (never silently retrying).
4. **Which business record confirms what actually happened** — plus an explicit list of what sits outside Geometer's checks.

## Why start with one Charter? {#why}

Instead of burying business limits inside prompts or one vendor's settings, you write the Charter once. Every stage of Geometer reads from that **same file**:

- **Choose (`geo bench`)** — Compare candidate AI models, agent frameworks, and a plain non-AI baseline against the same rules.
- **Test (`geo practice`)** — Run pre-launch failure tests (lost replies, duplicate calls, crashes) before shipping.
- **Guard (`geo-guard`)** — Enforce hard caps and one-tap human approvals outside the model.
- **Verify (`geo-verify`)** — Check signed decision records offline and match them to your own billing, SIEM, or order ledger.

Because `geometer.charter/1` is an open Apache-2.0 format, you can switch AI models or orchestrators without rewriting your rules.

## Three ways to create a Charter {#create}

### 1. In Claude.ai or ChatGPT (nothing to install)
1. Open **Settings → Connectors → Add custom connector** in Claude.ai or ChatGPT.
2. Paste Geometer's stateless connector URL: `https://mcp.geometer.dev/mcp` *(zero data stored)*.
3. Describe the task you want AI to handle, which cases still need a person, and what mistake you want to stop. Geometer checks every field and hands back a valid `geometer.charter/1` file you can review with your team.

*(Running inside a private cloud? Self-hosted [`geo-workspace`](/agents/enterprise-vpc/#workspace) exposes the same `/mcp` endpoint inside your VPC.)*

### 2. Inside Claude Code, Cursor, or VS Code (local repo)
Connect [`geo mcp serve`](/agents/use-with-your-coding-assistant/#charter-wizard) in your editor. Your coding assistant reads your existing repo, asks four plain questions, confirms the limits and owner with you, validates the file, and saves `geometer.charter.yaml` directly into Git.

### 3. By hand (or from an open example)
Start from one of the examples in [`GeometerLabs/geometer-spec`](https://github.com/GeometerLabs/geometer-spec/tree/main/charter/examples) (`secops`, `payments`, `commerce`, `markets`) and check it locally:

```sh
geo charter validate geometer.charter.yaml
geo charter digest geometer.charter.yaml
```

## What each section means {#fields}

| Field | Plain-English meaning | Required? |
| :--- | :--- | :--- |
| `spec` | Always `"geometer.charter/1"` so every tool knows the exact format version. | Yes |
| `id` | Short lowercase identifier for this workflow (for example `secops.alert-triage` or `payments.refund-agent`). | Yes |
| `version` | Revision label you bump when rules change (for example `"1.0.0"` or `"2026-12-22"`). | Yes |
| `title` | Human-readable title shown in reviews, workspaces, and audit reports. | Yes |
| `owner` | Accountable person/team (`name`, `role`, `contact`) who can pause, narrow, or expand AI authority. | Yes |
| `action` | The one consequential action covered (`name`, `system`, `system_of_record` — the ledger/tool that confirms what actually happened). | Yes |
| `autonomy.allow` | Concrete cases AI may handle on its own inside limits. | Yes |
| `autonomy.require_human` | Cases that must pause for a named human reviewer before executing. | Yes (may be `[]` at `G1`) |
| `autonomy.forbid` | Actions blocked even if the AI requests them. | Yes |
| `autonomy.on_unknown_outcome` | What happens when a tool reply is lost or unclear: `hold_for_human`, `deny`, `reconcile_first`, or `escalate_and_freeze`. Blind retry (`blind_retry`) is rejected by the validator. | Yes |
| `coverage.covered_paths` | Which runtime paths pass through Geometer's checks. | Yes |
| `coverage.exclusions` | Explicit, non-empty list of bypass paths or external actions **not** covered by this Charter (for example manual changes made directly in a provider dashboard). | Yes (must be non-empty) |
| `tests` | Required failure scenarios (`lost_reply`, `duplicate_request`, `crash`, etc.) and optional local test runner command. | Yes |
| `target_level` | Target [Assurance Level](/standard/#assurance-levels): `G1` (Declared), `G2` (Crash-Tested), `G3` (Guarded), or `G4` (Reconciled — requires signing enabled). | Yes |
| `modules` | Optional add-on rules for `memory` (bitemporal facts & retention), `privacy` (redaction / Trust modes), and `signing` (key suite such as `ed25519` or hybrid `ed25519+ml-dsa-65`). | Optional (`{}` allowed) |

## Complete example (`secops.alert-triage`) {#example}

```yaml
spec: geometer.charter/1
id: secops.alert-triage
version: "1.0.0"
title: Security Alert Triage
owner:
  name: Priya Nair
  role: Security Operations Lead
  contact: secops@example.com
action:
  name: dismiss-or-group-alert
  system: siem-triage-worker
  system_of_record: siem-incident-ledger
autonomy:
  allow:
    - Link a confirmed duplicate alert to an already-open investigation
  require_human:
    - Any high-risk finding or alert with incomplete event history
  forbid:
    - Close a high-risk security alert without analyst approval
  on_unknown_outcome: hold_for_human
coverage:
  covered_paths:
    - triage-agent -> geo-guard -> siem-api
  exclusions:
    - Alerts closed directly by analysts inside the SIEM web console
tests:
  required_faults:
    - lost_reply
    - duplicate_request
    - prompt_injection
target_level: G3
modules:
  signing:
    enabled: true
    suite: ed25519
```

## Five-language validation & open schema {#spec}

Every conforming validator — Rust (`geo-charter` / `geo`), Go (`geocharter`), TypeScript (`@geometer/contracts`), Python (`geometer-contracts`), and the specification's reference validator — checks unknown fields strictly and hashes canonical UTF-8 sorted-key JSON to the exact same SHA-256 digest.

- Read the [Charter Translation Guide (for AI & Teams)](/standard/charter-translation/) — the canonical Human ↔ Charter context guide for translating between plain business language and `geometer.charter/1`.
- Read the full [Geometer Open Standard](/standard/) (`G1`–`G4` levels and Proof Envelopes).
- Browse the JSON Schema, examples, and conformance vectors in [GeometerLabs/geometer-spec](https://github.com/GeometerLabs/geometer-spec) (Apache-2.0).
