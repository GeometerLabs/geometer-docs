---
title: "Keep one for me"
description: "A customer sends a photo, the owner says which item it is, and the shop keeps it until the pickup."
---

A customer needs a spare part and sends a photo of the old one. The owner says which item it is, and the shop keeps one until the customer comes. The customer pays at the counter.

## Set it up {#setup}

In the panel, press **Add a helper** and choose **Keep one for me**. [Set up a helper](/agents/set-up-a-shop/) shows the three screens. A shop with this helper has no delivery and no monthly plans.

## How it goes {#flow}

1. The customer sends a photo or a model number, and chooses a pickup time.
2. The owner gets a card with the photo. They answer with `pick o-3` and the name of the item, or with `deny o-3`.
3. When the owner says yes, the customer reads that the item is kept for them, and the price from the list.
4. At the pickup, the owner writes `collected o-3` or presses the button on their page.

If nobody comes by the end of the pickup time, the item is free again, and the owner gets a message. When two customers ask for the last one, only one of them gets it.

## The monthly report {#report}

The report shows how many items were collected, how many were not, and how many people asked.

## Who decides {#holds}

The owner decides which item the photo shows. The AI does not guess it.
