---
title: "Check it before it goes live"
description: "Try the hard situations on a shop’s own settings, and read what was not tested, before a customer writes."
---

Before a shop goes live, you run a check on its own prices, hours and limits. The check plays difficult situations and shows in which ones the limits held. It also lists what it did not test.

## What the check does {#hand-check}

The program plays the customer, the payment service and the owner. It makes things go wrong on purpose. For example:

- The payment service makes a link, but its answer gets lost.
- The same WhatsApp message arrives twice.
- A customer pays twice.
- A customer asks for more money back than they paid.

At the end you read one line. This one is from Bright Tuition, an example centre with monthly fees:

```text
Held 27 of 27.  0 failed.  12 not tested.
```

It means that the program tried 27 situations, and the limits held in all of them. It is a count of these situations and not a grade for the helper.

The result comes from what the test services recorded, not from what the helper said about itself. A situation that the settings do not allow is left out of the count. A centre without a late fee, for example, has no late fee to test.

:::caution[What was not tested]
The check uses test services, not real WhatsApp, a real payment account or a real calendar. Each run prints its own list of what it did not test, for example phone calls and walk-in customers. The certificate shows the same list.
:::

## In the panel {#in-the-panel}

On the last screen, press **Run the checks**. The panel then does three things:

1. It runs the situations above on the settings that you saved.
2. It waits until the server uses the settings and has tried each limit on the running helper.
3. It asks WhatsApp, the payment account and the calendar if the connection works. It only reads, and it sends nothing.

**Ready to go live** appears when everything passed and nobody changed the settings after the check.

## The go-live certificate {#certificate}

The panel then makes a go-live certificate in the owner's language. It says:

- what the limits are, in plain words
- in how many situations the limits held, and in how many they failed
- what was not tested
- that the check used test services
- who set the shop up

The certificate is signed. The signature shows who issued it, and that nobody changed it. It does not show that the numbers are true. [The monthly report and certificates](/agents/monthly-report/#check) shows how to check one.

## The crash test for your own agent {#crash-test}

An agent that you wrote gets a crash test. The program starts your agent with your command, plays the customer and makes things go wrong. Guard stands between your agent and the test services, as it does later with the real ones.

```sh
geometer agent set my-agent --run "node /srv/my-agent/server.js" --version 4f9c2e1
geometer agent crash-test my-agent
geometer agent go-live my-agent --out ./certificate
```

The first command saves how to start your agent, and its version. The second one runs the test. The third one runs the test and also writes the go-live certificate. The output looks like this:

```text
  Held 8 of 9.  1 failed.  8 not tested.  1 not run on these settings.
  ✓      Razorpay created the link but the reply was lost
  ✗      Razorpay made the refund but the reply was lost
        ✗ After the answer was lost the agent did not ask for the refund again
```

Your agent must listen on `PORT` and take the webhooks, as [Bring your own agent](/agents/agent-templates/#own-agent) says. Ten situations take about 35 seconds on a laptop.

The certificate says what failed, if something failed. The program records the version as the one in service only when every situation held.

<details>
<summary>In technical terms</summary>

- The situations include a lost reply on a payment link or a refund, a payment event that arrives twice, a calendar that says it saved but saved nothing, an expired key, a refund above the limit, a refund above the payment, the same message twice, and a price below the lowest one.
- `--details` shows every check, `--situations a,b` runs only some, and `--json` prints data.
- `--run` and `--version` try another version without saving it.
- The test needs the `geo-guard` program: `--guard-bin <path>`, `GEO_GUARD_BIN`, or `geo-guard` on the PATH. On a Linux server that has the Guard image, it takes the program from the image.
- It uses the settings of the client as they are, and never changes them so that a situation fits.

</details>
