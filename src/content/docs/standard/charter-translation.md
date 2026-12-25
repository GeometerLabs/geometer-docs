---
title: "From plain words to a Charter"
description: "How to turn what a business says into a rules file, and how to explain a rules file in plain words."
---

People say “small refunds are fine, but ask me about the big ones”. A program needs exact rules. This page shows how to get from the first to the second, and how to say a rule in plain words again. Geometer’s own assistants use the same text when they turn your words into a [Charter](/standard/charter/).

The text is open. The original is in [geometer-spec](https://github.com/GeometerLabs/geometer-spec/blob/main/charter/v1/TRANSLATION.md), and an AI assistant can read it from `https://demo-chat.geometer.dev/translation.md`.

## Why there is a shared guide {#why-a-translation-guide-exists}

A business owner talks about tasks, money limits, approvals and mistakes to avoid. The program that enforces the rules needs exact fields, and needs to know what to do when something fails. An AI assistant that reads one shared guide can go between the two.

1. **Your words become exact rules.** Each rule goes into the right field of the Charter (`geometer.charter/1`), and the file is checked against the format before anything runs.
2. **The rules stay readable.** The assistant explains them in everyday words. It does not show you field names such as `autonomy.forbid[0]`, blocks of YAML or 64-character fingerprints (SHA-256).

## Where each sentence goes in the file {#plain-english--charter-field-mapping}

| What a person says | Charter field | What goes there |
| --- | --- | --- |
| *"Approve refunds up to $50 automatically"* | `autonomy.allow[]` | A specific task with stated limits. |
| *"Pause anything over $50 for a manager"* | `autonomy.require_human[]` + `owner.role` | The exact amount or event, and the person who reviews it. |
| *"Never pay twice"* or *"Never close critical alerts"* | `autonomy.forbid[]` | Limits that are enforced outside the instructions to the AI. |
| *"If the payment API times out, do not blindly retry"* | `autonomy.on_unknown_outcome` | Must be `hold_for_human`, `reconcile_first`, `deny`, or `escalate_and_freeze`. |
| *"Stripe holds our real payment records"* | `action.system_of_record` | The records that the result is compared with. |
| *"Staff can still refund manually in Stripe"* | `coverage.exclusions[]` | Must not be empty. Name what is done by hand or goes around the checks. |

## How an assistant explains a rule back to you {#charter--plain-english-rules-for-ai-assistants}

An AI assistant follows these rules when it explains a Charter, or a decision of Guard, to a person.

- **Use plain words for field names.** Say *"what AI can handle on its own"*, *"when it pauses for a person"*, *"what is strictly off-limits"* and *"your real record of truth"*, not the names used in the file.
- **Start with what happened.** For a Guard decision, say first: *"Allowed within your rules"*, *"Paused for human approval"*, or *"Blocked before anything happened"*.
- **Keep code out of the chat.** The raw file and its fingerprints belong in the preview or the file you download.
- **Do not claim too much.** Say which rules are checked, which failures were tested and what is still left out. Never say more than that.
