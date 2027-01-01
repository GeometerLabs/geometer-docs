For food shops, bakeries and caterers that take orders for another day. A customer writes what they want, and the agent makes the order: the items, the day, the time and the total. It confirms the order only when the payment record shows the advance.

The same template can also [keep an item for a customer](/agents/keep-one-for-me/) without an advance.

## What it does {#does}

- **Takes the order from one sentence**, for example "2 veg thali tomorrow lunch pickup". It reads the order back with the total.
- **Takes the advance**, all of the amount or a part. The money goes to the shop's own UPI ID, and the owner marks what arrived. With a Razorpay account, the payment is marked by itself.
- **Counts.** It stops at the daily limit of each item and at the number of orders that you take for one day.
- **Makes the list for tomorrow.** Write "tomorrow", and it sends what to prepare, with the notes of each customer. It can also send the list each evening.
- **Takes monthly plans**, for example lunch for a month. The customer can skip a day or pause.

## What needs the owner {#owner}

- an order above the amount that you set
- a refund above your limit, or after a late cancellation
- a payment by UPI, which the owner marks as received

## Limits that it cannot pass {#limits}

- It never agrees to a price below the menu, unless you allow a discount.
- It never takes an order after the closing time for that day.
- It never sells more of an item than you have for the day.
- It never delivers to a place that is not on your list.
- After a customer writes STOP, it sends nothing more.

## The settings {#settings}

| Setting | What you choose |
| --- | --- |
| Menu | Up to 100 items, each with a price and a number for the day |
| Closing time | Until when a customer can order for a day |
| Pickup and delivery | The times, and the places that you deliver to |
| Advance | All of the amount, a part, or none |
| Cancelling | How long before the pickup a customer can cancel and get the advance back |
| Approvals | The order amount and the refund amount that need the owner |
| The list for tomorrow | The hour at which it goes out |
| Discounts | Off until you switch them on. See [Discounts the agent may give](/agents/discounts/) |

## Set it up {#set-up}

In the panel, choose **Advance orders** and answer three screens. [Set up a helper](/agents/set-up-a-shop/) shows them. On your own server you can also use the command line:

```sh
geometer shop add annapurna --template orders --upi-id annapurna@okaxis --payee "Annapurna Tiffins"
```

Then [check it before it goes live](/agents/check-before-live/).

## Tested so far {#tested}

We tested it with test services in place of WhatsApp and Razorpay. No real shop uses it yet. A native speaker has not read the Hindi, Malayalam and Kannada messages yet.
