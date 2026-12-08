---
title: "Geometer commerce"
description: "Self-hosted AI storefront sidecar speaking ACP, UCP with AP2 mandates, and MCP — with exact minor-unit margin floors, Approvals Inbox, and offline-verifiable dispute packs."
sidebar:
  label: Overview
---

Geometer commerce gives your online store or B2B catalogue a second front door made for AI shopping agents (ChatGPT, Gemini, Claude, and custom buying agents). You stay Merchant of Record on your own Stripe or Razorpay account with **0% GMV commission** — your customer data, payment keys, and price floors stay on your server.

## Start here

1. [Quickstart](/commerce/quickstart/) — launch with `geometer-commerce start`, connect Claude/Cursor/VS Code in one command, and run all 15 built-in AI shopper crash tests.
2. [Guided setup wizard & Approvals Inbox](/commerce/setup-wizard/) — connect WooCommerce, Shopify, Medusa v2, or Custom REST, drag-and-drop a SKU Cost CSV, draft margin rules in plain English, and approve held orders from localhost.
3. [Verify receipts & dispute packs](/commerce/verify/) — inspect tamper-evident Ed25519 hash chains and offline chargeback evidence packs with `commerce-verify`.

## What stays locked down

- **Public vs. operator plane separation:** Public traffic reaches only `/ucp`, `/acp`, `/mcp`, `/feeds`, and `/webhooks`. The embedded Console, policy edits, kill switches, and approvals stay strictly on loopback (`127.0.0.1:8081`).
- **Exact decimal math & fail-closed cost floor:** Zero IEEE-754 floats in price, tax, shipping, fee, or margin calculations. Unconfigured SKU costs fail closed rather than leaking margin.
- **Anti-prompt-injection MCP boundary:** Shopping agents cannot pass override keys (`override_floor`, `self_approve`, `disarm_kill_switch`), widen limits, or stack excluded coupons.
- **Bound one-shot approvals & immutable `PolicySnapshot`:** High-value orders wait for a human approval tied to the exact `cart_sha256` digest, and every return is evaluated against the sale's committed return terms.
