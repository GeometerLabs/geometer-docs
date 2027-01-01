---
title: "Geometer Commerce"
description: "Decide which refunds, returns and orders from AI go ahead on their own, and which ones need your approval."
sidebar:
  label: Overview
pages: true
---

Your online store gets routine requests all day. Somebody orders two shirts, or returns a jacket after two days. Geometer Commerce closes those requests with your rules. A large or unusual one needs your approval.

It also lets AI assistants such as ChatGPT, Gemini and Claude buy from your store. They see your products and prices, and they stay inside the same rules.

You stay the seller. Payments go to your own Stripe or Razorpay account, and Geometer takes no share of a sale. Your customer data, payment keys and price limits stay on your own server.

## What stays in your hands {#what-stays-locked-down}

- **Your settings are not public.** Shoppers and AI assistants reach only the shop front. Rules, approvals and the stop switch open only on your own computer.
- **Nothing sells below your cost by mistake.** You give the cost of each item. An item without a cost is refused.
- **An AI shopper cannot change a rule.** It cannot go below your lowest price, approve its own order, raise a limit, switch off a stop or combine coupons that you excluded.
- **A large order needs your approval.** Your approval counts for that exact cart and for no other.
- **The terms of the sale stay.** A return is checked against the terms that the customer had on the day of the sale.

## For your technical team {#technical}

Commerce runs beside your store as one program, `geometer-commerce`. It works with Shopify, WooCommerce, Medusa v2 or your own REST API.

- **Protocols.** It speaks ACP, UCP with AP2 mandates, and MCP.
- **Public addresses.** Only the shop front is open to the internet: `/ucp`, `/acp`, `/mcp`, `/feeds`, `/webhooks` and a health check. The admin page stays on `127.0.0.1:8081`.
- **Money.** Prices, tax, shipping, fees and margins are worked out with exact decimals, so nothing is lost to rounding.
- **Records.** Every sale leaves a signed record, and `commerce-verify` checks it offline. A dispute pack holds everything about one order.
