---
title: "Guided setup wizard & Approvals Inbox"
description: "Four-step merchant setup wizard, SKU Cost CSV upload, deterministic plain-English rule drafting, inline readiness linting, and localhost Approvals Inbox."
---

The embedded Admin Console runs on loopback (`http://127.0.0.1:8081/console`) inside `geometer-commerce serve` (and `geometer-commerce start`), protected by your operator token with zero external CDN assets.

## Five-step merchant setup wizard

### Step 1: Welcome
Plain-language overview of what Geometer commerce does (second front door for AI shopping agents, 0% GMV commission, non-custodial) and what it never does.

### Step 2: Terms
Review, save, or print the combined terms, type your name, and tick to accept (`POST /admin/setup/accept-terms`). Acceptance is recorded in `config.json` and signed into the Ed25519 ledger (`RecordPolicyChange`, with exact version and SHA-256); re-acceptance never blocks refunds or dispute pack exports.

### Step 3: Choose (mode, costs, margin floors & Terms)
- Choose Shadow or Live mode, store platform, and currency.
- **Drag-and-drop SKU Cost CSV (`POST /admin/setup/upload-costs`):** Upload `sku,unit_cost,min_margin` rows in normal currency and percentages; exact decimal math maps each SKU to minor-unit cost floors.
- **Auto-hash Terms (`POST /admin/setup/hash-terms`):** Fetch your Terms & Return Policy URL and compute `tos_content_sha256` automatically.
- **Draft My Rules (`POST /admin/setup/draft-rules`):** Describe your guardrails in plain English. A pure-Go deterministic parser (zero LLM) previews the exact policy diff and writes nothing until you click **Confirm & Lock** (`POST /admin/setup/apply`).

### Step 4: Connect (store, payments & AI agents)
- Connect **WooCommerce**, **Shopify**, **Medusa v2**, **Custom REST**, or the **Demo sandbox** with live **Test & Sync** (`POST /admin/setup/test-store`), full catalog pagination, and `CostOverlay`.
- Verify Stripe or Razorpay credentials (`POST /admin/setup/check-payment`), inspect inline ACP/UCP/MCP readiness (`GET /admin/setup/readiness`), add trusted AP2 wallet issuers (`POST /admin/setup/ap2-issuer`), and connect Claude/Cursor/VS Code via `geometer-commerce connect`.

### Step 5: Finish (first simulated AI sale & signed receipt)
Run a live **First Simulated AI Sale** plus a Margin-Guard 80%-discount refusal (`POST /admin/setup/first-sale`) or the full 15-scenario crash test (`POST /admin/setup/simulate`), inspect the offline-verified **Signed Sale Receipt** (with 1-click Dispute Pack PDF/JSON and Daily PDF downloads), and flip **Shadow → Live** (`POST /admin/setup/mode`) only once every check passes.

## Approvals Inbox

When an AI shopper submits a cart above your approval threshold, the Guard pauses capture and lists the pending order in the Console's **Approvals Inbox** (`GET /admin/approvals`). Each card displays the order total, net realization after discounts and estimated gateway fees, and exact `cart_sha256` digest — click **Approve Exact Cart** (one-shot, bound to that cart digest) or **Reject**.
