---
title: "Owner approvals on WhatsApp"
description: "The owner answers one WhatsApp message to approve or decline what the agent may not decide alone."
---

The agent does not decide about a large refund. The owner gets one WhatsApp message and answers it. Until then, no money moves.

## How it works {#flow}

1. A customer asks for a refund that is above the shop's limit.
2. Guard holds it. The agent cannot go around this.
3. The owner gets one message in their own language, with a code.
4. The owner answers `approve CODE` or `deny CODE`.
5. After a yes, the agent sends the same refund again, and Guard lets it through. After a no, nothing is paid.

The owner has 24 hours to answer. After that, the refund is not made. Each code works once. When too many wrong codes arrive, all codes are ignored for the rest of the hour.

## When customers pay by UPI {#upi}

Money on the owner's own UPI ID can only be sent back by the owner. The agent writes what to send, and to which payment it belongs. The owner sends it from their UPI app and marks it as sent.

## One example {#example}

For a Fees centre, the owner receives:

```text
Approval needed: refund ₹1,800 for +919844444444 (Rohan Mehta, Nov 2026).
Reply "approve K7M2QX" or "deny K7M2QX" within 24 hours.
```

Guard fills in the amount from the refund itself. The names come from the record of the fee.

## What needs approval, and what is blocked {#holds}

| What the agent tries | What Guard does |
| --- | --- |
| A refund above the limit | It needs the owner's approval |
| A refund that is larger than the payment | It is blocked, also when the owner would say yes |
| A payment link for another amount than the deposit | It is blocked |
| A payment to somebody else | It is blocked, whoever asks |
| An entry in a calendar that is not the shop's own | It is blocked |
| A message from a number that is not the shop's own | It is blocked |
| More links, refunds, messages or entries than the limits allow | It is blocked |

Each blocked action gets a reason in words. When the agent sends a refund again that was already made, Guard treats it as a new request and asks the owner.

## Questions that the agent asks by itself {#chat}

Some questions are about the shop's own rules, for example a refund after a late cancellation. Here the agent asks the owner in the normal chat. The owner answers `approve b-1` or `deny b-1`, and the message explains these words in the owner's language.

## Monthly fees {#fees}

A larger amount off a fee is also a question in the normal chat, with an answer such as `approve q-1` or `deny q-1`. If the fee changed after the question, the answer does not count, and the agent asks again.

## For an agent that you wrote {#own-agent}

Your agent gets HTTP 202 while a refund waits. It sends the refund with a `receipt`, and it sends the same call again every few minutes until it succeeds. [Bring your own agent](/agents/agent-templates/#own-agent) has the details.

## Stop everything {#stop}

**Stop** in the panel pauses the shop, and nothing new goes out. On your own server, `geometer stop` with the name of the shop does the same. See [the commands for every day](/agents/deploy-on-your-server/#daily).

:::note[Tested so far]
We tested approvals with the real Guard program and test services. No real owner has used them yet.
:::
