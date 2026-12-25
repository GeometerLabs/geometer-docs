---
title: "The Charter, a file with your rules"
description: "What each part of the file means, with one complete example to copy."
---

A Charter is a small text file with your rules. A business lead and an engineer can both read it. Its format is called `geometer.charter/1`, and it is written in YAML or JSON.

Before AI touches anything real, the file answers four questions.

1. **What AI may do** on its own (and the exact action it covers).
2. **What still needs a person** (approval thresholds, exceptions, and the named owner).
3. **What happens when a reply goes missing or is unclear** (it is never sent again without anyone knowing).
4. **Which business record confirms what actually happened.** It also lists what Geometer's checks do not cover.

## Why start with one file {#why}

If your limits are written inside instructions to the AI or in one company's settings, they are hard to find and hard to move. With a Charter you write them once, and every stage reads the **same file**.

- **Choose (`geo bench`).** Compare AI models, agent frameworks and a plain program without AI against the same rules.
- **Test (`geo practice`).** Before you go live, try what goes wrong: a lost reply, the same request twice, a crash.
- **Guard (`geo-guard`).** Keep hard limits, and ask a person with one tap, outside the AI model.
- **Verify (`geo-verify`).** Check signed records of decisions without a network, and match them to your own billing, security log (SIEM) or order book.

The format is open (Apache-2.0). You can change the AI model or the program that runs your jobs without writing your rules again.

## Three ways to create a Charter {#create}

### 1. In Claude.ai or ChatGPT (nothing to install) {#1-in-claudeai-or-chatgpt-nothing-to-install}

1. Open **Settings → Connectors → Add custom connector** in Claude.ai or ChatGPT.
2. Paste Geometer's address: `https://mcp.geometer.dev/mcp`. It stores no data.
3. Describe the task you want AI to handle, which cases still need a person, and what mistake you want to stop. Geometer checks every field and hands back a valid `geometer.charter/1` file you can review with your team.

If you run in your own private cloud, your own [`geo-workspace`](/agents/enterprise-vpc/#workspace) has the same `/mcp` address inside your network.

### 2. Inside Claude Code, Cursor, or VS Code (local repo) {#2-inside-claude-code-cursor-or-vs-code-local-repo}

Connect [`geo mcp serve`](/agents/use-with-your-coding-assistant/#charter-wizard) in your editor. Your coding assistant reads your code, asks four plain questions, confirms the limits and owner with you, validates the file, and saves `geometer.charter.yaml` in your project, ready to commit to Git.

### 3. By hand (or from an open example) {#3-by-hand-or-from-an-open-example}

Start from one of the examples in [`GeometerLabs/geometer-spec`](https://github.com/GeometerLabs/geometer-spec/tree/main/charter/examples) (`secops`, `payments`, `commerce`, `markets`) and check it locally:

```sh
geo charter validate geometer.charter.yaml
geo charter digest geometer.charter.yaml
```

## What each section means {#fields}

The middle column says what each field is for in everyday words. The names in the first column are the ones used in the file.

| Field | What it means | Required? |
| :--- | :--- | :--- |
| `spec` | Always `"geometer.charter/1"`, so every tool knows the format version. | Yes |
| `id` | A short name in small letters for this job (for example `secops.alert-triage` or `payments.refund-agent`). | Yes |
| `version` | A version label that you raise when the rules change (for example `"1.0.0"` or `"2026-12-22"`). | Yes |
| `title` | A title for people, shown in reviews, workspaces and audit reports. | Yes |
| `owner` | The person or team responsible (`name`, `role`, `contact`), who can pause, narrow or widen what AI may do. | Yes |
| `action` | The one action that is covered (`name`, `system`, `system_of_record`: the books or tool that confirm what happened). | Yes |
| `autonomy.allow` | Cases AI may handle on its own, within limits. | Yes |
| `autonomy.require_human` | Cases that need a named person's approval before anything happens. | Yes (may be `[]` at `G1`) |
| `autonomy.forbid` | Actions that are blocked even if the AI asks for them. | Yes |
| `autonomy.on_unknown_outcome` | What happens when a reply is lost or unclear: `hold_for_human`, `deny`, `reconcile_first` or `escalate_and_freeze`. Trying again without checking (`blind_retry`) is rejected by the checker. | Yes |
| `coverage.covered_paths` | Which routes go through Geometer's checks. | Yes |
| `coverage.exclusions` | A list, never empty, of ways around the checks and outside actions that this Charter does **not** cover (for example manual changes made directly in a provider dashboard). | Yes (must be non-empty) |
| `tests` | The failures that must be tested (`lost_reply`, `duplicate_request`, `crash` and so on), and optionally the command that runs your tests. | Yes |
| `target_level` | The [level](/standard/#assurance-levels) you aim for: `G1` (Declared), `G2` (Crash-Tested), `G3` (Guarded), or `G4` (Reconciled, which needs signing turned on). | Yes |
| `modules` | Optional extra rules for `memory` (facts with their dates, and how long to keep them), `privacy` (hiding data, Trust modes) and `signing` (the kind of key, such as `ed25519` or both `ed25519+ml-dsa-65`). | Optional (`{}` allowed) |

## A complete example {#example}

This one is for sorting security alerts (`secops.alert-triage`). The AI may link a repeat alert to an open case. It may not close a high-risk alert without an analyst.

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

## Five languages check it the same way {#spec}

You can check a Charter with tools in five programming languages, and each gives the same answer and the same fingerprint.

<details>
<summary>In technical terms</summary>

Every conforming validator (Rust `geo-charter` / `geo`, Go `geocharter`, TypeScript `@geometer/contracts`, Python `geometer-contracts`, and the specification's reference validator) checks unknown fields strictly and hashes canonical UTF-8 sorted-key JSON to the exact same SHA-256 digest.

</details>

- Read [From plain words to a Charter](/standard/charter-translation/), the shared guide for going between business language and `geometer.charter/1`.
- Read the full [Geometer Open Standard](/standard/) (the levels `G1` to `G4` and signed records).
- Browse the JSON Schema, examples and shared test cases in [GeometerLabs/geometer-spec](https://github.com/GeometerLabs/geometer-spec) (Apache-2.0).
