---
title: "The monthly report and certificates"
description: "What the owner gets on WhatsApp each month, and how anyone can check a signed report."
---

On the first morning of each month, the owner gets the numbers of the last month on WhatsApp. They are in the owner's language and take ten seconds to read.

## What the owner gets {#whatsapp}

The report arrives on the 1st at 9 in the morning. It has five lines and a link to the full page. You do not have to switch it on. After a month without any activity, there is no report.

This example shows a report for bookings. The numbers are made up:

```text
Glow Salon · November 2026 · stand-in services, test money
Bookings made: 42 · Cancelled: 3 · Deposits collected: ₹8,400 · Given back: ₹600
You were asked: 2 · You approved: 1 · You said no: 1
Stopped by your limits: 5 (Prices below your list: 3 · Outside opening hours: 2)
Not checked: phone calls · walk-ins · … Checks were run by hand.
```

The message also says who set the helper up, for example "Set up by: Divya, local Operator", and it has a code to check it. The report for monthly fees shows what came in, what is still open, what went back and how many reminders went out.

The program counts everything from the record. No AI writes the numbers. The report always says what was not tested or not counted. It says **test money** until a real payment account is connected.

## The full page {#page}

The page is at `https://<your domain>/r/<shop>/<32 random letters and digits>/<file>`. Keep this link private, because everybody who has it can read the report of that month. Nobody can guess the address of another shop.

If you change the domain, run `deploy` again for each shop. Links already sent stay on the old address.

## The signed papers {#papers}

| Paper | When | What it says |
| --- | --- | --- |
| Go-live certificate | Before the shop goes live | The limits in plain words, in how many situations they held, and what was not tested |
| Monthly report | Every month | The numbers of the month, and what the go-live check used |
| Monthly record certificate | Every month, for bookings | What the record shows |

For an agent that you wrote, you can make the same report in the panel or with this command:

```sh
geometer agent report my-agent --month 2026-11 --out ./report
```

## How anyone checks a paper {#check}

Each signed paper has a code. Anyone can check it at [agents.geometer.dev/verify](https://agents.geometer.dev/verify/).

You can also check a report file on your own computer, with the public key of the person who signed it:

```sh
node templates/commerce/bookings/scripts/verify-report.ts ./out/report-2026-11.json --trust-key ./report-key.pub.pem
```

The signature shows who issued the paper, and that nobody changed it. It does not show that the numbers are true, and it is not an approval from Geometer.

## The name on the report {#badge}

The report shows the name of the person who set the shop up. When the shop moves to another Operator, the next report shows the new name. The first {{innovator.places}} builders and Operators have a badge next to their name.
