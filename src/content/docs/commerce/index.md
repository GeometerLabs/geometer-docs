---
title: "Geometer commerce"
description: "Self-hosted AI storefront sidecar speaking ACP, UCP with AP2 mandates, and MCP — with exact price and margin floors, Approvals Inbox, and offline-verifiable dispute packs."
sidebar:
  label: Overview
---

Geometer commerce gives your online store or B2B catalogue a second front door made for AI shopping agents (ChatGPT, Gemini, Claude, and custom buying agents). You stay Merchant of Record on your own Stripe or Razorpay account with **0% GMV commission** — your customer data, payment keys, and price floors stay on your server.

## Start here

1. [Quickstart](/commerce/quickstart/) — launch with `geometer-commerce start`, connect Claude/Cursor/VS Code in one command, and run all 15 built-in AI shopper crash tests.
2. [Guided setup wizard & Approvals Inbox](/commerce/setup-wizard/) — connect WooCommerce, Shopify, Medusa v2, or Custom REST, drag-and-drop a SKU Cost CSV, draft margin rules in plain English, and approve held orders from localhost.
3. [Verify receipts & dispute packs](/commerce/verify/) — inspect signed records and offline chargeback evidence packs with `commerce-verify`.

## What stays locked down

- **Public vs. admin separation:** Public traffic reaches only the storefront endpoints (`/ucp`, `/acp`, `/mcp`, `/feeds`, and `/webhooks`). The embedded Admin Console, rule edits, stop switches, and approvals stay strictly on your local machine (`127.0.0.1:8081`).
- **Exact decimal math and cost floors:** All price, tax, shipping, fee, and margin calculations use exact decimal math with no rounding drift. Items without a configured cost are refused instead of selling at a loss.
- **Strict shopping-agent boundary:** Shopping agents cannot override your floor prices, self-approve orders, disarm stop switches, widen limits, or stack excluded coupons.
- **Exact-cart approvals and locked sale terms:** High-value orders wait for a human approval tied to that exact cart, and every return is checked against the return terms locked at the time of sale.
