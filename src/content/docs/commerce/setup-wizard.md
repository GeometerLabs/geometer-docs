---
title: "Guided setup wizard & Approvals Inbox"
description: "Five-step merchant setup wizard, SKU Cost CSV upload, plain-English rule drafting, readiness checks, and local Approvals Inbox."
---

The embedded Admin Console runs locally (`http://127.0.0.1:8081/console`) inside `geometer-commerce serve` and `geometer-commerce start`, protected by your operator token with no external scripts.

## Five-step merchant setup wizard

### Step 1: Welcome
Plain-language overview of what Geometer commerce does (second front door for AI shopping agents, 0% GMV commission, non-custodial) and what it never does.

### Step 2: Terms
Review, save, or print the combined terms (clearly marked as draft terms pending legal review while in draft), type your name, and tick to accept. Acceptance is saved in `config.json` and recorded as a signed record with the terms version and fingerprint; future terms updates never block refunds or dispute pack exports.

### Step 3: Choose (mode, costs, margin floors & Terms)
- Choose Shadow or Live mode, your store platform, and currency.
- **Drag-and-drop SKU Cost CSV:** Upload `sku,unit_cost,min_margin` rows in normal currency and percentages; exact decimal math sets each item's minimum selling price.
- **Lock your store terms:** Fetch your Terms & Return Policy URL and fingerprint it automatically.
- **Draft My Rules:** Describe your rules in plain English. A built-in rule parser (no AI) previews the exact changes and saves nothing until you click **Confirm & Lock**.

### Step 4: Connect (store, payments & AI agents)
- Connect **WooCommerce**, **Shopify**, **Medusa v2**, **Custom REST**, or the **Demo sandbox** with live **Test & Sync**, full catalogue loading, and automatic SKU cost matching.
- Check your Stripe or Razorpay credentials, review storefront readiness, add trusted wallet issuers, and connect Claude, Cursor, or VS Code via `geometer-commerce connect`.

### Step 5: Finish (first test sale & signed receipt)
Run a **First Test Sale** (in an isolated sandbox without touching real store records or stock) plus a margin-floor refusal check, or run all 15 built-in crash tests. Inspect the **Signed Sale Receipt** (with one-click Dispute Pack and Daily PDF downloads), and switch from **Shadow** to **Live** only once every check passes.

## Approvals Inbox

When an AI shopper submits a cart above your approval threshold, the Guard pauses capture and lists the pending order in the Console's **Approvals Inbox**. Each card shows the order total, net amount after discounts and estimated payment fees, and the exact cart fingerprint — click **Approve Exact Cart** (one-time approval tied to that cart) or **Reject**.
