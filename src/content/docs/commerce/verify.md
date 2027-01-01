---
title: "Check a sale record"
description: "Save the record of one order or one day, and check that nobody changed it."
---

Commerce writes down every price that it gave, every rule that you changed, every approval and every payment. When a customer or a bank questions a sale, you save the record of that one order and send it. They can check for themselves that nobody changed it.

## Save the record of an order or a day {#export-a-dispute-pack-or-daily-pdf-report}

The record of one order is a **dispute pack**. Give the number of the order:

```bash
geometer-commerce dispute --out ./dispute-pack ORD-00001
```

The record of a day is a report:

```bash
geometer-commerce report --out ./daily-report
```

Each command makes the folder and writes three files into it. The HTML page is for reading, the PDF is for printing or sending, and the JSON file is for the check below. Both PDF files are also in your browser, with **Download Dispute PDF** and **Daily Report PDF**.

## Check it with `commerce-verify` {#verify-offline-with-commerce-verify}

`commerce-verify` is a separate, open-source program (Apache-2.0). It works without internet, and it needs neither Geometer nor your store.

```bash
commerce-verify ./dispute-pack/dispute-ORD-00001.json
```

It checks every entry, every signature and the return terms of the sale. The answer starts with `"ok": true` when nothing was changed. If one letter was changed, it says `"ok": false` and names the entry.

A return is always checked against the terms on the day of the sale, and never against terms that you changed later.

<details>
<summary>In technical terms</summary>

- The exit code is `0` for a good record and `1` for a changed one.
- The entries are linked by SHA-256 fingerprints and signed with Ed25519. The pack holds the public key of the store in `public_keys`.
- Anybody can sign a pack with their own key. To check that it comes from one store, get the store's public key from the store itself and pass it with `--pubkey <64 hex characters>`. The check then fails for every other key.

</details>
