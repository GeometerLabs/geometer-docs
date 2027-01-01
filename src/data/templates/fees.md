Each month the agent sends every parent a reminder with a way to pay, in the parent's language. It stops when the payment record shows that the fee is paid. It never takes somebody's word for it.

The same template also keeps [a credit book for a shop](/agents/credit-book/).

## What it does {#does}

- **Reminds.** The reminder says whose fee it is, for which month, how much, and when it is due. You choose the days and the hour.
- **Takes the payment.** The money goes to the centre's own UPI ID, and the owner marks what arrived. With a Razorpay account, the payment is marked by itself.
- **Answers "I already paid".** It looks at the payment record again. If nothing is there, it says so and tells the owner.
- **Takes a part of the fee**, if you allow that. The next link is for the rest.
- **Shows the parent a private page** with the fees of their own children. The link comes with the reminder.
- **Reports.** The owner gets a short report on the first day of each month.

## What needs the owner {#owner}

- a refund above your limit
- a larger amount off a fee than you allow
- a payment by UPI, which the owner marks as received

## Limits that it cannot pass {#limits}

- It sends no reminder after the payment record shows the fee as paid, and none when it cannot read the record.
- It sends at most the number of reminders that you set for one month.
- A payment link is for the amount that is still owed, and nothing else.
- A refund is never larger than the payment, and there is one refund for one payment.
- After a parent writes STOP, it sends nothing more.

## The settings {#settings}

| Setting | What you choose |
| --- | --- |
| Classes and fees | Up to 16 classes, each with a monthly fee |
| Students | Up to 300 students, each with the number and the language of a parent. You can paste a list |
| The due day | The day of the month, the days before a late fee, and the late fee |
| Joining in the middle of a month | The full fee, a part of it, or nothing until the next month |
| Reminders | The days, the hour, and the most in one month |
| Part payments | If a parent can pay a part, and the smallest part |
| Amounts off and refunds | How much the agent may decide alone |
| Payment | The UPI ID of the centre, or its Razorpay account |

A centre can also switch on **classes**: a timetable, the link for an online class, attendance, and a short note to the parent when a child is missing.

## Set it up {#set-up}

In the panel, choose **Monthly fees** and answer three screens. [Set up a helper](/agents/set-up-a-shop/) shows them. On your own server you can also use the command line:

```sh
geometer shop add bright-tuition --template fees --upi-id brighttuition@oksbi --payee "Bright Tuition"
```

Then [check it before it goes live](/agents/check-before-live/).

## Tested so far {#tested}

We tested it with test services in place of WhatsApp and Razorpay. No real centre uses it yet. A native speaker has not read the Hindi, Malayalam and Kannada messages yet.
