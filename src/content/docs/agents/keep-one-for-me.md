---
title: "Keep one for me"
description: "An Orders variant for shops: a customer sends a photo, the owner picks the exact item, and it is held until pickup time with no money moving."
---

A regular sends a photo of the part they need. The owner says which item it is, and the shop holds it.

## Set it up {#setup}

In the panel, on the Orders rules step, choose the third advance choice (no advance), or the preset **Hardware and electricals, keep one for me**. It is off by default, and delivery and monthly plans are not available with it.

## How it goes {#flow}

1. The customer sends a photo or a model number.
2. The owner gets a card and answers `pick o-3 <the item as listed>`, or `deny o-3`. The listed price is the price.
3. The item is held until the end of the pickup time the customer chose. "Held for you" is said only after the owner's yes.
4. Staff mark it collected (`collected o-3` on WhatsApp, or the button on the owner page). Collected stock goes down once.

No payment link is sent and no money moves: the customer pays at the counter. Two people asking for the last unit get at most one hold. If the time passes or the customer cancels, the hold is released and the owner is told.

## The monthly page {#report}

It counts holds collected, holds that ended uncollected, enquiries, and collections per ten enquiries.

## What Geometer holds {#holds}

The photo goes to the owner, not to the AI's choice: the owner, not the model, decides the item.
