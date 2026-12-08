---
title: "Set up a shop"
description: "The panel's five setup steps for a shop, the languages, the limits in plain words, and who can widen a limit."
---

You set up a shop on a phone in five steps. Every limit is one plain sentence, and only a person can change one.

## The panel {#panel}

The panel is a plain web page where you set up shops. A builder runs it beside their own shops. Geometer runs the same panel for Operators' shops. It works in English, Hindi, Malayalam and Kannada. Hindi, Malayalam and Kannada are machine-written and wait for a native reader. Every page in them says so.

The first sign-in is a one-time invitation link. On your own server:

```sh
node bundle/geometer.ts panel invite --role builder
```

An Operator sees only the shops they serve. A builder sees every shop on their server.

## First-run welcome, terms & live activation {#first-run}

The first time an Operator or builder opens the zero-JS panel (or whenever the terms text updates), the panel walks through five clear stages — **Welcome**, **Terms** (with a Save/Print download and an Ed25519-signed, hash-chained acceptance record in `panel/data/terms-acceptances.jsonl`, never blocking emergency stops, refunds, or cancellations), **Choose**, **Connect**, and **Finish**. After clicking **Ready to go live**, the Checks screen shows live deployer activation status (**Live now** with shop URL, counter QR link, and a 1-click **Run first customer check** link, or **Activation queued** with automatic status refresh).

## The five steps {#steps}

Example: Glow Salon, a Bookings shop.

1. **The business (with Quick Import).** Shop name. Up to 12 services (or paste a price list like `Haircut - 300 - 30m` into **Quick Import** to prefill services for your review — nothing is saved until you click Save). Opening and closing time, days open, and optional equipment-rental slot/buffer pools. The price is also the lowest price the agent will agree to.
2. **Deposit and cancellation.** The deposit, and how many hours before the start a customer can cancel and get it back. Orders shops can also set monthly subscription / tiffin plans right in the form (no JSON editing).
3. **Languages and your number.** The customers' main language and any others, the owner's language, and up to 6 named approvers.
4. **Connect the shop's accounts (Web + UPI first, WhatsApp optional Step 2).** Launch immediately with a web shop page, counter QR, built-in booking list, and UPI ID (checked for email addresses and common bank-handle typos before saving). Razorpay, Google Calendar, and WhatsApp Business sit right below as optional upgrades when the owner is ready.
5. **Checks.** Save, then the panel runs the checks. [Check it before it goes live](/agents/check-before-live/) explains them.

A Fees centre has its own first two steps: "The centre and its fees" (up to 16 batches and 300 students, or paste a student CSV into **Quick Import**) and "Due dates, late fee and limits". Multi-part shops (`parts`) also configure Orders, Fees, and Stock parts using structured forms instead of raw JSON.

Keys you type are written once to a private inbox and are never shown again. The agent itself never holds a key.

## The limits, in plain words {#limits}

The panel shows each limit as one sentence under the step:

- It can't go below your prices, and it asks you before any refund.
- It never books outside your opening hours.
- The deposit is ₹200, never more than your cheapest price, and the slot is held 15 minutes while it is paid.
- A customer who cancels at least 24 hours before gets the deposit back. Anything later, or any refund above ₹200, waits for your OK on WhatsApp.
- When it says booked, the slot is in your calendar and the deposit is in your account.
- Your customers are answered in their language, with the right price and date.
- You stay in charge from your phone.

For Fees, the settings you choose are: the due day (1 to 28), the late fee, which days and which hour reminders go, the most reminders for one fee in a month, whether a parent may pay part, the most the agent may take off a student's month by itself, and the most it may refund by itself.

:::note[The numbers are the shop's own]
The amounts above are examples. Your shop's page shows its real ones.
:::

## Who can widen a limit {#widen}

Only a person. The agent cannot change its own limits, and neither can a customer. The limits are made from the shop's settings and enforced by Guard, outside the AI.

To widen one, an Operator or builder signed in to the panel changes the setting and saves. The deployer then applies it. A deploy is refused, with the rule named, unless Guard shows every limit it can test.

A refund above the refund limit is a different case. The limit stays, and the owner approves that one refund on WhatsApp. [Owner approvals](/agents/owner-approvals/) shows how.

Editing settings in the panel does not move the shop to a new template version. Only `update` and `rollback` do that. See [Versions per client](/agents/versions-per-client/).

## After the five steps {#after}

"Ready to go live" makes the go-live certificate. It does not switch anything on. The deployer puts the shop live. See [Deploy on your server](/agents/deploy-on-your-server/).
