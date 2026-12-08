---
title: "Verify receipts & dispute packs"
description: "Verify signed sale records, policy changes, and Chargeback & Mandate Evidence Packs offline with commerce-verify."
---

Every quote, rule change, locked return policy, verified buyer mandate, human approval, and payment capture is written to an append-only signed record.

## Export a dispute pack or daily PDF report

From the Console or CLI, export a single-order **Chargeback & Mandate Evidence Pack** or a printable A4 daily summary PDF:

```bash
geometer-commerce dispute --session <session_id> --out ./dispute-pack/
geometer-commerce report --pdf --out ./daily-report.pdf
```

## Verify offline with `commerce-verify`

`commerce-verify` is a standalone, offline Apache-2.0 tool that checks each signed record, signature, and locked sale policy — without trusting Geometer or your store server:

```bash
commerce-verify ./dispute-pack/
```

Returns are always checked against the return policy locked at the time of sale, never against later store policy edits.
