---
title: "Set up a shop"
description: "The 3-Screen Operator Quick Setup (six direct presets and collapsed Advanced drawer), the full five-step editor, languages, and plain-word limits."
---

You can set up a shop on a phone in **3 quick screens** using smart defaults, or open the full editor whenever you want every custom option. Every limit is one plain sentence, and only a person can change one.

## The panel {#panel}

The panel is a plain web page where you set up shops. A builder runs it beside their own shops. Geometer runs the same panel for Operators' shops. It works in English, Hindi, Malayalam and Kannada. Hindi, Malayalam and Kannada are machine-written and wait for a native reader. Every page in them says so.

The first sign-in is a one-time invitation link. On your own server:

```sh
geometer invite builder
```

An Operator sees only the shops they serve. A builder sees every shop on their server.

## First-run welcome, terms & live activation {#first-run}

The first time an Operator or builder opens the panel (or whenever the terms update), it walks through five clear steps — **Welcome**, **Terms** (with a Save/Print download and a signed record saved locally — never blocking emergency stops, refunds, or cancellations), **Choose**, **Connect**, and **Finish**. After clicking **Ready to go live**, the Checks screen shows live activation status (**Live now** with shop URL, counter QR link, and a one-click **Run first customer check** link, or **Activation queued** with automatic refresh).

## Quick Setup (3 Steps — default for Operators) {#quick-setup}

New Shop opens directly on **Quick Setup (3 Steps)** (`/setup/quick`) with **six direct functional presets** upfront:

- **Invoice Follow-Up** — Chase open B2B bills with owner-approved reminder batches and payment tracking.
- **Repair & Alteration Job Card** — Track drop-offs, estimates, extra-part approvals, and pickup alerts.
- **Enrolment & Access Desk** — Match paid learners against verified payments before sending class links.
- **Bookings & Deposits** — Time slots, deposit protection, and cancellation rules.
- **Bakery Orders** — Advance orders, deposit holds, and next-day batch sheets.
- **Tuition Fees** — Monthly dues reminders that stop once payment is recorded.

The three screens keep everyday onboarding short:

1. **Step 1 — Job & basics:** Pick one of the 6 presets (smart defaults load automatically), enter Shop Name, Owner Phone/WhatsApp, Payment Method (instant UPI with zero gateway fee, or Razorpay), and 2–3 plain limits Guard enforces outside the AI.
2. **Step 2 — WhatsApp & ping:** Launch immediately on **Web + UPI only** (shop web page + counter QR) or connect Gupshup self-serve / Meta Cloud API using the exact prefilled webhook URL and **Save & run test ping**.
3. **Step 3 — Test & go live:** Review the **1 happy check + 1 blocked/held check** summary, run the automated test check, and click **Go live**.

Custom character packs, voice tuning, per-shop monthly budget overrides, raw settings JSON previews, and the full multi-step editor live inside a **collapsed Advanced settings drawer** so they never clutter everyday setup.

## The full five-step editor {#steps}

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
