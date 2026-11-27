---
title: "Discounts the agent may give"
description: "Let a Bookings or Orders agent give a small discount on its own, and ask the owner for anything bigger. Off until you switch it on."
---

A customer asks "any discount?". With this on, the agent answers at a price the owner already allowed, and asks the owner about anything lower.

## What you set {#set}

In the panel, on the deposit step of Bookings or the rules step of Orders, switch on **Discounts** (it is off for every shop until then). Then fill in:

| Box | What it does |
| --- | --- |
| Floor, for each service or item | The lowest price the agent may ever agree. An item with no floor keeps its list price: no discount |
| Cap in percent and cap in rupees | The most the agent may take off alone. The smaller of the two wins |

## What happens {#flow}

- **Within the cap:** the agent agrees the price and says it.
- **"Any discount?" with no number:** the agent answers at the cap price.
- **Above the cap, at or above the floor:** the owner gets a card for the exact total, on WhatsApp or on the owner page, and the customer is told the owner will answer. The owner replies `approve b-3 K7M2QX` or `deny b-3 K7M2QX`.
- **Below the floor:** the agent says the list price. Nothing goes to the owner.

The code on the card is tied to the exact item, quantity and price. If any of them changes, the old yes does nothing and a new card is sent.

## What the owner sees {#owner}

The card, in their language. The monthly report adds a line for discounts given, asked and refused. A shop with discounts off has no such line.

## What Geometer holds {#holds}

The payment link carries only the agreed total. In Bookings the link stays the deposit, so a floor can never be below the deposit. Every discount is a line in the shop's record, and the owner can tighten the caps from the assistant's limit card; loosening them needs the passkey page.
