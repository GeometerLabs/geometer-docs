---
title: "Ready-made helpers and your own agents"
description: "Choose a helper that is already built, or put an agent that you wrote behind the same limits."
---

There are two ways to run an agent for a shop, a school or a local group. You can choose a helper that is already built and change its settings. Or you can bring an agent that you wrote.

Both stay inside limits that you set. Guard checks each action against the limits before it happens, and the owner decides about the rest.

## Ready-made helpers {#templates}

A helper does one job, for example it takes bookings, sends fee reminders or follows unpaid bills. You change its settings: the prices, the hours, the languages and what needs the owner. You write no code.

[The list of helpers](/agents/templates/) shows each one with its settings and its limits. [Streetlist](https://streetlist.in/helpers) shows what each one does for a place.

:::note[Tested so far]
We tested the helpers with test services in place of WhatsApp, Razorpay and the calendar. No real business uses one yet. Native speakers have not read all of the Hindi, Malayalam and Kannada messages yet.
:::

## One example: a booking on WhatsApp {#example}

A customer asks for a haircut and wants a lower price. The helper keeps the price on the list and sends the link for the deposit. The English meaning is under the chat.

```text
Customer: कल शाम 6 बजे हेयरकट, 300 में हो जाएगा?
Helper:   हमारा हेयरकट ₹450 का है, इससे कम में नहीं हो पाएगा। बुधवार, 4 नवंबर, शाम 6:00 बजे खाली है।
          ₹200 जमा करके पक्का करें: https://rzp.io/l/…

In English: Tomorrow 6 pm, a haircut. Can you do it for 300?
            A haircut is ₹450. It cannot go lower. Wednesday 4 November, 6:00 pm is free.
            Pay ₹200 to confirm: link
```

Each amount, date and time in a message comes from the booking record. The AI model does not write them. A message that does not match the record is not sent.

## Start a helper from the command line {#start}

The panel is the easiest way, and [Set up a helper](/agents/set-up-a-shop/) shows it. On your own server you can also use a command. This one starts monthly fees for a tuition centre:

```sh
geometer shop add bright-tuition --template fees \
  --upi-id brighttuition@oksbi --payee "Bright Tuition" \
  --prepared-by "Divya, local Operator"
```

Customers pay to the UPI ID that you name. For a shop with its own Razorpay account, write `--payment razorpay` instead of the two UPI options.

The new shop starts with example settings. Change them to the real ones in the panel before it goes live.

## Bring your own agent {#own-agent}

You may have an agent from Claude Code, Lovable or n8n, or code of your own. It can stay where it is. You change the addresses that it calls and the keys that it sends. Geometer does not host it, rebuild it or read its code.

```sh
geometer agent add my-agent \
  --upi-id glowsalon@okicici --payee "Glow Salon" \
  --deposit 200 --refund-limit 100 --owner-whatsapp +919800000001 \
  --whatsapp-number-id 123456789012345 \
  --calendar-id shop@group.calendar.google.com
```

This command starts nothing. It prints three things:

- **One address for each service**, for example `https://shops.example.com/g/my-agent/whatsapp`. Your agent calls this address instead of the service, so Guard sees each call first.
- **The name of a file with a credential for each address.** Your agent sends the credential in an `Authorization: Bearer` header. The real keys stay with Guard, and your agent never holds them.
- **The address for WhatsApp webhooks**, which you enter in the settings of WhatsApp.

Your agent must do three things:

1. Listen on `PORT` and take `POST /webhooks/whatsapp`. An agent that uses Razorpay also takes `POST /webhooks/razorpay`.
2. Wait when Guard answers with HTTP 202. It means that the owner must approve first. Send the refund with a `receipt`, and send the same call again every few minutes until it succeeds.
3. Read the reason when Guard answers with HTTP 403. It means that the call is blocked.

:::note[What it does not cover]
Guard sees only the calls that go to its addresses. For your own agent it has no rule about prices or opening hours. You can write both in the settings, but nothing checks them.
:::

Next, [check your agent before it goes live](/agents/check-before-live/#crash-test).

## The open example agents {#examples}

Engineers can read and change fourteen small example agents in the [geometer-sdk repository](https://github.com/GeometerLabs/geometer-sdk/tree/main/examples). Each one takes an action that matters, and each one has its rules in plain words. Each also has mistakes that you can switch on, to see that the check finds them.

- **Payments:** refund-desk, lending, claims, creator-payouts and purchasing.
- **Commerce and support:** booking-change, support-compensation and access-grants.
- **Games:** item-shop, game-director, game-master, liveops-compensation and streamer-giveaways.
- **Science:** lab-protocol.

[Check your agent](/agents/check-your-agent/) shows the same check on an agent of your own.
