---
title: "Guided setup wizard & Approvals Inbox"
description: "Four-step merchant setup wizard, SKU Cost CSV upload, deterministic plain-English rule drafting, inline readiness linting, and localhost Approvals Inbox."
---

The embedded Admin Console runs on loopback (`http://127.0.0.1:8081/console`) inside `geometer-commerce serve` (and `geometer-commerce start`), protected by your operator token with zero external CDN assets.

## Four-step merchant setup wizard

### Step 1: Connect your store
Choose **WooCommerce**, **Shopify**, **Medusa v2**, **Custom REST**, or the **Demo sandbox**, paste your store credentials, and click **Test & Sync** (`POST /admin/setup/test-store`). All adapters support full catalog pagination and `CostOverlay` so every SKU carries an exact cost basis.

### Step 2: Costs, margin floors & Terms
- **Drag-and-drop SKU Cost CSV (`POST /admin/setup/upload-costs`):** Upload `sku,unit_cost,min_margin` rows in normal currency and percentages; exact decimal math maps each SKU to minor-unit cost floors.
- **Auto-hash Terms (`POST /admin/setup/hash-terms`):** Fetch your Terms & Return Policy URL and compute `tos_content_sha256` automatically.
- **Draft My Rules (`POST /admin/setup/draft-rules`):** Describe your guardrails in plain English (for example, *"Max order 25000, require approval above 10000, keep at least 15% margin"*). A pure-Go deterministic parser (zero LLM) previews the exact policy diff and writes nothing until you click **Confirm & Lock** (`POST /admin/setup/apply`).

### Step 3: Payments & shadow crash-test
Verify your Stripe or Razorpay credentials (`POST /admin/setup/check-payment`), run all 15 built-in AI shopper crash tests in one click (`POST /admin/setup/simulate`), and flip **Shadow → Live** (`POST /admin/setup/mode`) only once the readiness checks pass.

### Step 4: Publish to AI agents
Review inline **ACP feed**, **UCP discovery (`/.well-known/ucp`)**, and **MCP tool** readiness checks (`GET /admin/setup/readiness`), copy your public storefront URLs, and add trusted AP2 wallet issuer keys (`POST /admin/setup/ap2-issuer`).

## Approvals Inbox

When an AI shopper submits a cart above your approval threshold, the Guard pauses capture and lists the pending order in the Console's **Approvals Inbox** (`GET /admin/approvals`). Each card displays the order total, net realization after discounts and estimated gateway fees, and exact `cart_sha256` digest — click **Approve Exact Cart** (one-shot, bound to that cart digest) or **Reject**.
