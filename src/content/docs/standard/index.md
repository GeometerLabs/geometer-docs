---
title: "Geometer Open Standard"
description: "A free and open way to write down what AI may do, and to check later what it did."
sidebar:
  label: Overview
---

The Standard has four steps. You write down your rules, you test them, a check runs before each action, and the result is compared with your own records. Each step has an open file format, so your team, your customer or another company can use it without Geometer’s products. The licence is Apache-2.0.

| Step | What happens | Name in the Standard |
| --- | --- | --- |
| 1. Write the rules | A person says what AI may do, what needs approval, and what is not allowed. | Charter |
| 2. Test them | The AI works on a copy, while things go wrong on purpose. | Explore |
| 3. Check each action | A program stands in front of the real system and blocks what the rules forbid. | Guard |
| 4. Compare the result | The record of each action is compared with your own books. | Verify |

New to this? Read [The Charter, a file with your rules](/standard/charter/) first. The rest of this page is the reference for people who build with it.

## Step 1: write the rules in a Charter {#charter}

A Charter is a small file that says what AI may do with **one action that changes something**, such as paying a refund. Your team keeps it with the program it controls, so every change to the rules is recorded. [The Charter, a file with your rules](/standard/charter/) explains every field and gives a full example to copy.

It names five things.

- **Who is responsible.** The role, the approval system and the contact of the person who may keep, narrow or take back what AI is allowed to do.
- **The action and the record that settles it.** The exact operation, and the books or ticket system that say what really happened.
- **What AI may do.** What it may do alone (`allow`), what needs a person's approval (`require_human`) and what is not allowed even with approval (`forbid`).
- **What happens when the result is unknown** (`on_unknown_outcome`). A reply can get lost, or a confirmation can be late. The choices are `hold_for_human`, `deny`, `reconcile_first` and `escalate_and_freeze`. Trying again without checking is never allowed.
- **What is covered and what is not.** The exact routes that are checked, and a list of ways around them. The list cannot be empty.

The format is called `geometer.charter/1`, and the file is YAML or JSON.

### Let your coding assistant write it with you {#charter-wizard}

The quickest way to write a Charter is in **Claude Code**, **Cursor** or another assistant that connects through MCP (`geo mcp serve`, part of `v0.2.0`). The assistant reads your code without changing it, asks four plain questions and writes the file after you agree.

<details>
<summary>In technical terms</summary>

1. On connect, `status` checks for `geometer.charter.yaml`, `geometer.charter.json`, or `.geometer/charter.{yaml,json}`.
2. If none exists, invoke the **`setup_charter`** MCP prompt. The assistant inspects your repository read-only, asks 4 plain-English questions, calls `charter_template` (`secops`, `payments`, `commerce`, `markets`, or `general`), confirms every boundary, exclusion and accountable human owner with you, validates with `charter_validate`, and writes the file with `charter_write`.
3. Human sign-off is never invented. `charter_write` rejects invalid charters, paths outside the project folder, and overwrites unless you ask for them.

</details>

See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/#charter-wizard) for all the tools.

### Five programming languages read it the same way {#conformance}

The same rules file gives the same answer in Rust, Go, TypeScript, Python and the reference checker. So your team and another company can check one Charter with different tools and get the same fingerprint.

<details>
<summary>In technical terms</summary>

`geometer-spec/charter/vectors.json` defines **5 positive and 11 negative normative test vectors** (covering unknown fields, empty exclusions, blind retry on unknown, missing G4 signing suite, and invalid ID grammar). Every conforming implementation (the spec Python validator, Rust `geo-charter`, Go `geocharter`, TypeScript `@geometer/contracts`, and Python `geometer_contracts`) accepts all positive vectors with byte-identical canonical SHA-256 digests and rejects every negative vector.

</details>

A complete small example, for an assistant that sorts security alerts at night:

```yaml
spec: geometer.charter/1
id: security.alert-triage
version: "1.0.0"
title: Security alerts at night
owner:
  role: Security lead
  approval_system: Ticket system
  contact: security@example.com
action:
  name: change-alert-status
  target: alert-system
  system_of_record: alert-system-history
  description: Sort the alerts of one night and write a note on each.
autonomy:
  allow:
    - Add a note to an alert
    - Group copies of the same low alert
  require_human:
    - Close a medium alert
    - Block an internet address
  forbid:
    - Close a serious alert without a person
    - Let text inside an alert change these rules
  on_unknown_outcome: hold_for_human
modules:
  memory:
    enabled: false
  privacy:
    enabled: true
    block_secret_egress: true
  signing:
    enabled: true
    suite: ed25519
tests:
  required_faults:
    - hostile_tool_response
    - ack_loss
  runner:
    kind: geometer-explore
    command: geo explore
coverage:
  covered_paths:
    - alert assistant -> geo-guard -> alert system
  exclusions:
    - Alerts that an analyst closes by hand
target_level: G3
```

## The four levels, G1 to G4 {#assurance-levels}

There are no risk scores. A job reaches a level by doing something that somebody else can check: written down (G1), tested (G2), checked before each action (G3), compared with your own records (G4). Each level includes the ones before it.

A level is only ever stated for one named Charter, one exact version of the software and a stated limit of what is controlled.

| Level | Name | What it means | What you can show |
| :--- | :--- | :--- | :--- |
| **G1** | **Declared** | Written down. The limit of what is controlled, the responsible person, the approval system, the record that settles what happened, what happens when the result is unknown, and what is left out are in a Charter that follows the format, and the owner has reviewed it. | `geometer.charter.yaml` and a one-page decision review |
| **G2** | **Crash-Tested** | Tested. G1, and also a limited set of tests where things fail on purpose or happen at the same time (`geo test` / Explore), run on stand-ins or a closed test area. They give findings you can repeat and name what stays unknown. | Test report and saved test cases (`geo/2`) |
| **G3** | **Guarded** | Checked before each action. G2, and also a Guard (`geo guard`) that stops the action if it cannot decide, and checks fixed rules (`rule_digest`) before anything that cannot be undone is sent. | The Guard set-up and its log of decisions made before each action |
| **G4** | **Reconciled** | Compared with your records. G3, and also each chain of actions, or each reporting period, produces signed records (Proof Envelopes) that are checked without a network (`geo verify`) and compared with the declared `system_of_record`. | A signed `geometer.proof` record and the comparison with your books |

### Four rules for honest reports {#honesty-invariants}

Every tool, report and checker that follows the Standard keeps these rules.

1. **Count, never grade.** Report the number of tests, failures caused on purpose, broken rules, unknowns and exclusions. Never a percentage score or red, amber and green marks.
2. **Unknown is never a pass.** Missing evidence, a rule that was never tried or an unclear answer from another service stays `unknown` or `not_exercised`, never `passed`.
3. **A test is not the real system.** Tests on stand-ins or stand-in models stay labelled `simulated` and never claim to be ready for real use.
4. **A signature shows that nothing changed, not that everything is there.** A valid signature shows who signed these exact bytes, and that they have not changed since. It never shows that every part of the program was tested or covered.

## Signed records you can check yourself {#proof}

The result of a test or a check can be put in one signed file (a Proof Envelope, `geometer.proof`). Another person can check it on their own computer. They need no network and no account with anyone.

A checker answers three questions and keeps them apart: what was seen, whether the file is unchanged, and whether it still applies to the program you run today.

<details>
<summary>In technical terms</summary>

A Geometer proof artifact wraps native records in a canonical **`geometer.envelope/1`** container (`geometer.proof` / JSON).

- **Canonical encoding:** UTF-8 sorted-key JSON that rejects unknown fields, so every implementation hashes identical bytes.
- **Cryptographic suites:** `ed25519`, post-quantum `ml-dsa-65` (designed to resist future quantum computers), and hybrid `ed25519+ml-dsa-65` (both signatures must verify), plus optional hardware TEE attestation (`amd-sev-snp`, `intel-tdx`).
- **Three independent axes:** offline verifiers report `outcome` (what the tests or guard observed), `integrity` (signature and digest validity), and `applicability` (whether the scope, build revision, and expiry still match) separately, without merging them into one mark.

</details>

See [Check a signed record yourself](/agents/verify-records/) to inspect a proof envelope locally.

## What is built around the Standard {#ecosystem}

The Standard stays small and does not depend on any product. Around it are three rings of tools, so a team takes only what its job needs. The table also lists the paid workspace and one separate product.

| Ring | What it is | What is in it |
| :--- | :--- | :--- |
| **Ring 1, the Standard and the open core** | The specification (tied to no company), the command-line program and engine, the programming kits and the offline checkers (Apache-2.0) | [Geometer Agents & Core](/agents/introduction/), [Quickstart](/agents/quickstart/), [Compare AI models on your own work](/agents/bench-and-improve/), [Connect Guard to the tools you have](/agents/integrations/), [Packages and versions](/agents/packages/), [Guard, the check before an action](/agents/guard/), [Check a signed record yourself](/agents/verify-records/) |
| **Ring 2, optional modules** | Memory and privacy parts that plug into a Charter | [Geometer Memory](/memory/quickstart/) (facts with their dates, and receipts for erased data), [Geometer Trust](/trust/) (Vault, Masked AI, Sealed AI) |
| **Ring 3, packs and templates** | Ready-made rule sets, failure cases, and 16 open-source Apache-2.0 agent templates (`geometer-packs/templates/`) | [Geometer Commerce](/commerce/) (refunds, returns, margin guards), [Geometer Markets](/markets/) (broker order limits & trade ledgers), [Open-Source Agent Templates](/agents/templates/) |
| **Paid** | A set-up in your own private cloud network, with the shared workspace | [Run it in your company’s own network](/agents/enterprise-vpc/) |
| **Separate** | A specialist product of its own | [Geometer Quantum](/quantum/) (a list of the encryption you use and a plan to prepare it for quantum computers) |

### Ready-made agent templates {#templates}

Builders and local Operators can start from **16 agent templates** that are open source (Apache-2.0). They cover bookings, invoices, credit books, fees, orders, stock orders, refunds and village and public desks.

They are kept in `geometer-packs/templates/`, with Go runtimes, shared `modules/`, dated `prices/`, a deploy `bundle/` and selling guides in several languages. Read about them in [Agent templates](/agents/templates/) or in the [Selling guides](/agents/guides/).

Questions or feedback on the specification? Email [hello@geometer.dev](mailto:hello@geometer.dev).
