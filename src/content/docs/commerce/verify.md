---
title: "Check a sale record"
description: "Save the record of one order or one day, and check that nobody changed it."
---

Commerce writes down every price that it gave, every rule that you changed, every approval and every payment. When a customer or a bank questions a sale, you save the record of that one order and send it. They can check for themselves that nobody changed it.

## Save the record of an order or a day {#export-a-dispute-pack-or-daily-pdf-report}

The record of one order is a **dispute pack**. The record of a day is a page that you can print.

```bash
geometer-commerce dispute --session <session_id> --out ./dispute-pack/
geometer-commerce report --pdf --out ./daily-report.pdf
```

You can also save both from the page in your browser.

## Check it with `commerce-verify` {#verify-offline-with-commerce-verify}

`commerce-verify` is a separate, open-source program (Apache-2.0). It works without internet, and it needs neither Geometer nor your store.

```bash
commerce-verify ./dispute-pack/
```

It checks every entry, every signature and the return terms of the sale. A return is always checked against the terms on the day of the sale, and never against terms that you changed later.
