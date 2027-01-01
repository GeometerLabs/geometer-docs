For support teams that decide about refunds and store credits. The agent compares each request with your written policy and with what was already paid back. Clear cases go ahead. Unusual cases need approval. Cases that the policy does not allow are blocked.

## Start with last month {#replay}

You can first run the refunds of last month through your own rules. The program only reads a file and moves no money. It then counts what your rules would have stopped.

```sh
refund-desk replay --settings settings.json --payouts last-month.csv --html replay.html
```

On the example file it prints:

```text
10 past refunds and credits, 16,195 INR paid out.

Your rules would have stopped or held 6 of them, 10,197 INR.
  Paid twice, or more than the order had left                      2   2,498 INR
  Got both a refund and a store credit                             1   800 INR
  Paid after the return window                                     1   1,200 INR
  Paid for a reason or plan your policy does not cover             2   5,699 INR
  Would wait for your OK (above the auto limit or an exception)    1   3,000 INR
  Would close on its own                                           3   2,998 INR
```

The result is only as good as the file. A payment that is missing there cannot be counted.

## Two ways to run it {#modes}

| Way | What it does |
| --- | --- |
| **Review only**, the start | It reads each request and writes down what the policy says. It pays nothing. |
| **With payments** | It pays what the policy allows, through Guard. Larger and unusual refunds wait for a person. |

## Limits that it cannot pass {#limits}

- It uses the policy that was valid on the day of the request.
- One request gets a refund or a store credit, never both.
- It never pays back more than the customer paid.
- When an answer from the payment service is lost, it waits until somebody has checked what happened. It does not pay again.
- An approval counts for one exact request. The person who asks cannot approve.

## Set it up {#set-up}

You need your policy with its dates and limits, and the address of your billing system. [Connect Guard to the tools you have](/agents/integrations/) shows how the two come together.

## Tested so far {#tested}

We tested it with a test service in place of a billing system. We have not tried it with a real Stripe or Razorpay account yet. Try it on your own test system before you let it pay.
