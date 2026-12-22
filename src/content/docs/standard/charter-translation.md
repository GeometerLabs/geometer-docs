---
title: Charter Translation Guide (for AI & Teams)
description: Canonical guide for translating between plain business language and geometer.charter/1 rules files without exposing raw schema jargon in human conversation.
---

This is the canonical **Human ↔ Charter translation context** used by Geometer's MCP servers, the homepage sandbox AI, and developer assistants to interpret everyday workflow descriptions into valid `geometer.charter/1` documents — and translate Charter rules and Guard verdicts back into clear, human-readable English.

- **Canonical Apache-2.0 spec file:** [geometer-spec/charter/v1/TRANSLATION.md](https://github.com/GeometerLabs/geometer-spec/blob/main/charter/v1/TRANSLATION.md)
- **Live plain-Markdown endpoint for AI context:** `https://demo-chat.geometer.dev/translation.md`
- **Format reference:** [Geometer Charter (`geometer.charter/1`)](/standard/charter/)

## Why a Translation Guide Exists

Business owners describe work in terms of responsibilities, dollar caps, approvals, and mistakes to avoid. Enforcement engines require strict schemas, explicit failure policies, and deterministic digests.

By loading one shared translation guide as AI context:

1. **Plain English becomes a deterministic contract** — every workflow rule lands in the exact `geometer.charter/1` field and passes schema validation before anything runs.
2. **Machine rules stay readable for people** — the AI never leaks raw field paths (`autonomy.forbid[0]`), YAML dumps, or 64-character SHA-256 hex strings into everyday explanations.

## Plain English → Charter Field Mapping

| What a person says | Charter field | Rule |
| --- | --- | --- |
| *"Approve refunds up to $50 automatically"* | `autonomy.allow[]` | Concrete bounded work with explicit limits. |
| *"Pause anything over $50 for a manager"* | `autonomy.require_human[]` + `owner.role` | Exact threshold or trigger and accountable human reviewer. |
| *"Never pay twice"* or *"Never close critical alerts"* | `autonomy.forbid[]` | Hard boundaries enforced outside the AI prompt. |
| *"If the payment API times out, do not blindly retry"* | `autonomy.on_unknown_outcome` | Must be `hold_for_human`, `reconcile_first`, `deny`, or `escalate_and_freeze`. |
| *"Stripe holds our real payment records"* | `action.system_of_record` | Authoritative ledger used for reconciliation. |
| *"Staff can still refund manually in Stripe"* | `coverage.exclusions[]` | Must be non-empty (honesty rule: name manual or bypassed paths). |

## Charter → Plain English Rules for AI Assistants

When explaining a Charter or Guard decision to a person:

- **Translate field names into plain speech:** say *"what AI can handle on its own"*, *"when it pauses for a person"*, *"what is strictly off-limits"*, and *"your real record of truth"* rather than raw YAML keys.
- **Lead Guard explanations with the outcome:** *"Allowed within your rules"*, *"Paused for human approval"*, or *"Blocked before anything happened"*.
- **Keep code in the inspector:** keep raw YAML and SHA-256 digests in the structured preview or downloadable file rather than pasting them into chat prose.
- **Stay strictly honest:** describe what rules are checked, what failure scenarios were tested, and what exclusions remain — never overclaim.
