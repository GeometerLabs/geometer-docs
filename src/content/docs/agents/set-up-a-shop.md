---
title: "Set up a helper"
description: "Choose a helper, answer three screens, try it in a chat and start it. You need no code."
---

You can set up a helper on a phone. You choose what it should do, answer three screens and try it in a chat. Most settings are filled in for you, and you can change each one later.

The panel calls each shop, centre or group a **place**. It can be your own place or somebody else's.

## The panel {#panel}

The panel is the website where you set up helpers. Most Operators use the one that we run: they [sign in on Streetlist](https://app.streetlist.in/). If you have your own server, the same panel runs there. This command makes the link for your first sign-in:

```sh
geometer invite builder
```

The menu has three entries:

- **Today** shows what needs you.
- **Places** lists the places that you look after.
- **Add a helper** starts a new one.

You see only the places that you look after. The panel works in English, Hindi, Malayalam and Kannada. A native speaker has not read the three translations yet, and each page says so.

## The first time you open it {#first-run}

The first visit has five steps.

1. **Welcome** says what a helper does and what it never does.
2. **Terms** shows the terms. Write your name, agree and save a copy. You see this step again when the terms change.
3. **Choose** asks what the helper should do.
4. **Connect** has the three screens of the next section.
5. **Finish** shows if the helper runs, with its page and a QR code for the counter.

An emergency stop, a refund and a cancellation never wait for the terms.

## Choose a helper and answer three screens {#quick-setup}

Open **Add a helper**. The page asks "What should the helper do?" and shows the helpers in four groups: get paid on time, take bookings and orders, keep things in order, and learn something. [The list of helpers](/agents/templates/) describes each one.

Then answer three screens.

1. **The place.** Say who it is for, its name, and the phone number of the person who runs it. Add what the helper needs, such as services with prices. Choose how people pay: the place's own UPI ID, or its Razorpay account. Set the two or three limits.
2. **WhatsApp.** Choose the number that the helper uses, from Gupshup or Meta. Press **Save and try the connection**. You can also choose **No number for now** and add it later. Helpers that do not use WhatsApp have no second screen.
3. **Try and start.** Read what the helper will do and will not do. Press **Try it in a chat** to play the customer yourself. No real message goes out and no money moves. Then save, run the checks and press **Start the helper**.

To begin faster, choose an example near your trade, such as a salon. The panel fills in usual services and prices, and you change them.

## All settings {#steps}

The three screens hold what most places need. **All settings** opens the complete form, in five steps. For bookings they are:

1. **The business.** The name, up to 12 services, the opening hours and the days. You can paste a price list, and the panel turns it into services.
2. **Deposit and cancellation.** The deposit, and how long before the start a customer can cancel and get it back.
3. **Languages and your number.** The languages of the customers, and the people who may approve.
4. **Connect the place's accounts.** Payment, calendar and WhatsApp. The place can use its own booking list instead of Google Calendar.
5. **Checks.** The same checks as on the third screen. [Check it before it goes live](/agents/check-before-live/) explains them.

Other helpers have steps of their own. Monthly fees starts with "The centre and its fees" and "Due dates, late fee and limits".

The panel writes each key once to a private folder on the server and never shows it again. The helper itself never holds a key.

## The limits, in plain words {#limits}

The panel shows each limit as one sentence. These are from a salon:

- It can't go below your prices, and it asks you before any refund.
- It never books outside your opening hours.
- The deposit is ₹200, never more than your cheapest price, and the slot is held 15 minutes while it is paid.
- A customer who cancels at least 24 hours before gets the deposit back. Anything later, or any refund above ₹200, waits for your OK on WhatsApp.
- When it says booked, the slot is in your calendar and the deposit is in your account.

The numbers come from the settings of each place.

## Who can change a limit {#widen}

Only a person can. The helper cannot change its own limits, and a customer cannot either. Guard keeps them, outside the AI.

To change a limit, sign in to the panel, change the setting and save. The server then tries the new limits before it uses them. If a limit does not work as written, the server keeps the old settings and names the problem.

You do not change the limit for one unusual refund. The limit stays, and the owner approves that one refund. [Owner approvals](/agents/owner-approvals/) shows how.

A new setting does not move the place to a new version of the helper. See [Versions for each client](/agents/versions-per-client/).

## After you press Start {#after}

The server switches the helper on, tries each limit on it and shows one of four states:

| State | What it means |
| --- | --- |
| **Waiting to switch on** | The checks are done, and the server is starting the helper. |
| **Live** | Customers can use it. |
| **Paused** | Somebody stopped it. Nothing goes out to customers. |
| **Needs attention** | The place's page says what to look at. |

Print the QR code, put it on the counter, and make the first booking or order yourself.
