A customer writes on WhatsApp, or opens the booking page of the place. The agent offers a free time and holds it while the customer pays the deposit. It says "booked" only when the calendar and the payment record both agree.

## What it does {#does}

- **Books.** It answers in the customer's language, with the real price and a free time. It holds the time for 15 minutes while the customer pays.
- **Takes the deposit.** The money goes to the place's own UPI ID, and the owner marks what arrived. With a Razorpay account, the payment is marked by itself.
- **Reminds.** It writes to the customer before the booking, for example one day and two hours before.
- **Moves and cancels.** A customer can choose another time. A customer who cancels early enough gets the deposit back.
- **Reports.** The owner gets a short report on the first day of each month.

## What needs the owner {#owner}

- a refund above your limit
- a refund after a late cancellation
- a discount that is larger than you allow
- a payment by UPI, which the owner marks as received

The owner answers on WhatsApp, or on their own page.

## Limits that it cannot pass {#limits}

- It never agrees to a price below your price list, unless you allow a discount.
- It never books outside your opening hours, and never two customers for one time.
- It never gives back more than one deposit.
- After a customer writes STOP, it sends nothing more.

## The settings {#settings}

| Setting | What you choose |
| --- | --- |
| The place | Its name, address and opening hours for each day |
| Services | Up to 12 services, each with a price and a length. The price is also the lowest price |
| Deposit | The amount, and how long the time is held |
| Payment | The UPI ID of the place, or its Razorpay account |
| Cancelling | How long before the start a customer can cancel and get the deposit back, and the largest refund that needs no approval |
| Languages | Hindi, English, Malayalam and Kannada |
| Approvals | Who approves besides the owner, and above which amount two people must approve |
| Reminders | How many hours before the start |
| Discounts | Off until you switch them on. See [Discounts the agent may give](/agents/discounts/) |

## Set it up {#set-up}

In the panel, choose **Bookings and deposits** and answer three screens. [Set up a helper](/agents/set-up-a-shop/) shows them. On your own server you can also use the command line:

```sh
geometer shop add glow-salon --template bookings --upi-id glowsalon@okicici --payee "Glow Salon"
```

Then [check it before it goes live](/agents/check-before-live/). For a place that rents out equipment, there is [a guide of its own](/agents/guides/bookings-equipment-rental/).

## Tested so far {#tested}

We tested it with test services in place of WhatsApp, Razorpay and the calendar. No real business uses it yet. A native speaker has not read the Malayalam and Kannada messages yet.
