---
title: "Plans and what Geometer charges"
description: "Operators pay a plan for each live shop, with messages and AI included. Builders with their own server pay one licence for each client business."
---

You pay for what is live. Building and testing are free, and so is the code of the ready-made helpers.

## Operators: the plans {#plans}

For Operators who set up helpers on Geometer's servers. The plan includes the AI, up to the number of messages in the table. WhatsApp comes on top, at cost.

**Price to the Operator for each live shop a month, before GST**

| Plan | Price | For | Messages included |
| --- | --- | --- | --- |
| Basic | {{plan.basic.fee}} | One helper, for bookings or reminders. It keeps to the shop's prices. No money moves | {{plan.basic.allowance}} |
| Business | {{plan.business.fee}} | Adds deposits, refunds, fees and orders, with the owner's approval above the limit, and the monthly report. As many helpers as the shop needs, and they share its messages | {{plan.business.allowance}} |
| Operations | {{plan.operations.fee}} | A business with several branches, or a shop that is usually above {{plan.business.allowance}} messages | {{plan.operations.allowance}} |

A message is one message from a customer that a helper answers. A shop that takes payments needs Business. A shop that takes no payments can use Basic. Each branch counts as a shop of its own. The Operator decides what the shop pays.

A shop counts for a month when it was live on 15 or more days of it.

## Extra messages, WhatsApp and the balance {#extra}

- **Extra messages:** {{overage.extra}} for each 1,000 customer messages above the shop's included number. They come from the Operator's balance, {{overage.block}} at a time. Without a balance, nothing is charged. When the balance is empty, the helper answers with button menus, and every limit still applies.
- **WhatsApp:** at cost, with GST, and never part of a plan price. The balance pays what Meta charges, and the fee of the WhatsApp provider when there is one. We suggest a line of its own on the shop's bill.
- **The fee for a recharge:** Razorpay's fee and GST come off the recharge before it reaches the balance. You see both numbers before you pay.
- **The AI limit:** each shop can use up to {{ai.cap}} of AI for each 1,000 messages it has that month. A usual shop needs far less. When a shop reaches the limit, its helper answers with rules and menus until the month ends, and you get one message about it.
- **Payments of customers:** money goes to the shop directly. With UPI there is no fee from us. A shop that uses Razorpay pays Razorpay's fee to Razorpay.

## Builders: one licence for each client business {#builders}

For builders who run agents on their own server, with their own AI key and their own WhatsApp account.

**Price to the builder for each live client business a month, before GST**

| Licence | Price | What it covers |
| --- | --- | --- |
| Builder licence | {{licence.builder.fee}}, flat | Up to {{licence.builder.fair-use.agents}} agents of that client business, ready-made or your own. You get Guard, the signed licence, an alert when your server stops answering, the monthly report under your name, the tests and the updates |

- **What counts:** one client business at one location that was live on 15 or more days of the month. Its agents share one licence.
- **Fair use:** up to {{licence.builder.fair-use.agents}} agents and {{licence.builder.fair-use.actions}} checked actions a month for one client business. A company running its own agents takes the same licence within the same limits. Above them, write to hello@geometer.dev about a contract.
- **Not included:** no message allowance and no balance. Your server, AI key and WhatsApp are your own, and so are their bills. There is no volume discount.

## Two examples {#example}

An Operator has two Business shops and one Basic shop, all live all month, none above its number of messages.

```text
2 x {{plan.business.fee}} + 1 x {{plan.basic.fee}} a month, before GST, plus WhatsApp at cost
```

A builder looks after three client businesses. One of them, a salon, runs two agents: bookings and orders.

```text
3 client businesses x {{licence.builder.fee}} a month, before GST
```

## Good to know {#notes}

- On Business and Operations, a shop can have several helpers on one WhatsApp number. Basic is for one helper.
- The prices are Geometer's price to the Operator or builder, before GST.
- There is no discount on either list. The first {{innovator.places}} builders and Operators with a live shop get the Innovator badge, and a vote on the next ready-made helper.
- Any change to these prices is shown on the pricing page before it applies to anyone.
- The numbers on this page come from Geometer's price list of {{date}}. The pricing page uses the same list.
