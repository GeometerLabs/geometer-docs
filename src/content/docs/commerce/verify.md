---
title: "Verify receipts & dispute packs"
description: "Verify tamper-evident Ed25519 sale records, policy changes, and Chargeback & Mandate Evidence Packs offline with commerce-verify."
---

Every quote, policy update (`policy_change`), committed return/cancellation `PolicySnapshot`, verified AP2 mandate digest, human approval, and payment capture is chained into an append-only SHA-256 + Ed25519 ledger (`geometer-commerce-attest/1`).

## Export a dispute pack or daily PDF report

From the Console or CLI, export a single-order **Chargeback & Mandate Evidence Pack** or a printable pure-Go A4 daily summary PDF:

```bash
geometer-commerce dispute --session <session_id> --out ./dispute-pack/
geometer-commerce report --pdf --out ./daily-report.pdf
```

## Verify offline with `commerce-verify`

`commerce-verify` is a standalone, zero-dependency Apache-2.0 binary that checks hash chains, Ed25519 checkpoints, and committed `PolicySnapshot` bindings completely offline — without trusting Geometer or the merchant server:

```bash
commerce-verify ./dispute-pack/
```

Returns are always evaluated against the `PolicySnapshot` committed at the time of sale, never against later store policy edits.
