---
title: "Discounts the agent may give"
description: "The agent gives a small discount by itself and asks the owner about a larger one. It is off until you switch it on."
---

A customer asks "any discount?". You can let the agent give a small discount by itself. It asks the owner about a larger one, and it never goes below your lowest price.

## What you set {#set}

Open **All settings** in the panel. For bookings you find **Discounts** in the step about the deposit, and for orders in the step about the rules. Switch it on and fill in two things:

| Setting | What it means |
| --- | --- |
| The lowest price of each service or item | The agent never agrees to less. Without a lowest price, the item has no discount |
| The largest discount that the agent may give alone | You write it in percent and in rupees. The smaller amount counts |

## What happens {#flow}

- **Goes ahead** when the discount is small enough. The agent says the new price.
- **Needs approval** when the discount is larger, but not below your lowest price. The owner gets a card with the exact total and answers `approve b-3 K7M2QX` or `deny b-3 K7M2QX`. The customer reads that the owner will answer.
- **Blocked** when the price would be below your lowest price. The agent says the normal price, and the owner gets no message.

A customer who names no number hears the largest discount that the agent may give alone.

The owner's answer counts for one item, one number and one price. If one of them changes, the owner gets a new card.

## What the owner sees {#owner}

The owner sees each card in their own language. The monthly report has a line with the discounts that the agent gave, asked about and refused.

## What stays fixed {#holds}

The payment link shows only the price that was agreed. For a booking, the link is for the deposit, so the lowest price can never be below the deposit.

The owner can lower the allowed discount from their phone at any time. To raise it, the owner must confirm on their own page with their fingerprint or phone lock.
