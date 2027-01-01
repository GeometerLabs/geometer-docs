---
title: "Open work, and moving a shop"
description: "See what needs a person, give a shop to another Operator with the owner’s agreement, and download its files."
---

Some work needs a person, and the panel shows it in plain sentences. A shop can also move to another Operator, or leave with all its files.

## What needs you {#todo}

The page **Today** shows what needs you, in all the shops that you look after. For example:

- A deposit came in, but the booking is not confirmed.
- A refund waits for the owner, or nobody knows yet if it went through.
- The owner has not answered a question for 12 hours.

Each line is one sentence:

```text
A deposit of ₹200 came in for booking b-3. The booking is not confirmed.
```

Next to it you find the button that fits, for example **Check the payment again** or **Ask the owner again**. These buttons only look again or ask again. They stay inside the same limits, and they never send a refund twice.

The helper does it within a minute or two. The list changes after the next update of the record, which can take a quarter of an hour. Each list says from which time it is.

## Move a shop to another Operator {#move}

The owner must agree from their own phone.

1. Open the page of the shop and press **Move this place…**. Write the sign-in name of the new person and the reason.
2. The panel shows a code one time. It is valid for 72 hours.
3. Ask the owner to send `move CODE` from their own phone to the WhatsApp number of the shop.
4. After the message, the new person looks after the shop. This can take a quarter of an hour.

The new person can then see and change the shop, and their name is on the monthly report. The WhatsApp number, the payment account and the calendar stay with the shop. The keys do not move, so the new person enters them again.

The move works between two people on the same server. To move to another server, download the files and set the shop up there again.

## Take the files of a shop with you {#export}

```sh
geometer export glow-salon --out ./glow-salon-export
node bundle/export/check.ts ./glow-salon-export
```

The page of the shop has the same download. You get plain files that open without Geometer:

- the settings and the limits, with their history
- the record
- the reports and the certificates
- a list of all files and a README

No key is in it, and the phone numbers of customers are short codes. The download also works when the shop is stopped or the plan has ended.

The second command checks the files. It finds a missing, added or changed file, and it checks each signed paper.

:::note[If you need the real phone numbers]
They are only in the database of the shop, and the nightly backup holds a copy of it. `geometer restore` puts that copy back.
:::
