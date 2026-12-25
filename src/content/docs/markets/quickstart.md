---
title: "Quickstart"
description: "Run a practice script with no broker account and no real money, see an order refused, and check the signed record."
---

In about ten minutes you install Geometer Markets, start a practice script, see the guard refuse an order, stop everything with one switch, and check the signed record. You need no broker account, and no real money moves.

The guard is the Order Guard. It is the small program that stands between your script and your broker.

## 0. Install {#0-install}

[Install Geometer Markets](/markets/install/) first. On macOS or Linux it is one line:

```bash
curl -fsSL https://markets.geometer.dev/install.sh | sh
```

## 0b. Or start with one command {#0b-guided-start-one-command}

This is the fastest way to start on your own computer. It makes a folder for simulated orders, starts the guard and opens a page in your browser that walks you through the set-up.

```bash
geometer-markets start
```

The page has five steps.

1. **Welcome.**
2. **Terms.** Your acceptance is saved as a signed record. The terms never stop you from making a position smaller, cancelling an order or using the stop switch.
3. **Choose.** Set your limits in a simple or a technical editor. It starts from the same fixed numbers for everybody, and you review and confirm them yourself.
4. **Connect.** Sign in to your broker for the day, make keys for your scripts and check your fixed address.
5. **Finish.** One click runs a first check with simulated orders. One order goes ahead, and one is blocked because it breaks a limit. No real broker account or order is touched. Then you see your signed record and can download a one-page A4 PDF report.

<details>
<summary>In technical terms</summary>

- `geometer-markets start` sets up a paper workspace with generic fixed default limits, starts the Order Guard on `http://127.0.0.1:7878` and opens the local **Admin Console** on `http://127.0.0.1:7879/admin`.
- It signs your browser in with a one-time link, which is cleared from browser history right away. A manual login code is still printed in your terminal for `--no-open` or SSH sessions.
- The `address proxy` listens on port `7881`, separate from the Admin Console on `7879`.
- You can also build a standalone Python wheel locally with `make wheel`.

</details>

To connect Claude Desktop, Cursor, VS Code or Codex in one step, run the lines below. The AI tool gets a key with as few rights as possible, for simulated or live orders, and never an admin key. Your old settings file is kept as a `.bak` copy.

```bash
geometer-markets connect claude --dry-run
geometer-markets connect claude     # or: cursor | vscode | codex | print
```

The steps below do the same thing by hand, one piece at a time.

## 1. Check that it is installed {#1-install-and-check-the-binary}

Run the command below. If you want the Python package or the download file instead of the one-line installer, both are on the [install page](/markets/install/).

```bash
geometer-markets --version
```

## 2. Make a practice folder {#2-create-a-paper-workspace}

This folder holds your limits, your practice script and your records. You make it with `geometer-markets init`.

```bash
mkdir paper-demo && cd paper-demo
geometer-markets init
```

Answer the four questions:

1. Broker: `paper`
2. Limits: review the default limits, change any value you want, and confirm
3. Target: `local`
4. Language: `python`

The program prints a key of the form `gm_paper_...`. Your script uses it to talk to the guard. Copy it and set it in your terminal:

```bash
export GEOMETER_GUARD_KEY="gm_paper_a1b2c3d4_your_generated_secret"
```

Also write down the 64-character `signer_pub_key` that is printed. You use it later to check your record.

## 3. Test the script on past prices {#3-run-a-deterministic-backtest}

The practice script is `bot.py`. This runs it on sample price bars that come with the program, with no internet. The same limit checks and the same `limits.json` apply as in live trading.

```bash
geometer-markets backtest \
  --strategy "python3 bot.py" \
  --limits ./limits.json \
  --data ./synthetic_niftybees_5m.jsonl
```

Run the exact same command a second time. Both runs print the identical SHA-256 digest, a long fingerprint of the result. The engine uses exact decimal math and a fixed clock, so nothing changes between runs.

## 4. Start the guard for simulated orders {#4-start-the-local-order-guard-in-paper-mode}

Open one terminal window and start the guard. It listens only on your own machine, on `127.0.0.1:7878`, and sends orders to a simulated market on your computer.

```bash
geometer-markets guard --data-dir .
```

Check that it is running:

```bash
curl -s http://127.0.0.1:7878/healthz
# {"status":"ok"}
```

## 5. Run the script and see an order refused {#5-run-the-paper-bot-and-watch-a-limit-check}

In a second terminal, with `GEOMETER_GUARD_KEY` set, run the script with simulated orders (`paper`):

```bash
geometer-markets paper --strategy "python3 bot.py" --guard http://127.0.0.1:7878
```

Each time the script `bot.py` says how many shares it wants to hold, that becomes an order. The order goes to the guard at `http://127.0.0.1:7878/v1/orders`.

Now use `curl` to send an order that is too large on purpose. It is worth ₹2,60,000, and the default limit for one order, `max_order_value_inr`, is `50000`:

```bash
curl -s -X POST http://127.0.0.1:7878/v1/orders \
  -H "Authorization: Bearer $GEOMETER_GUARD_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "client_order_id": "demo_refusal_0001",
    "account_id": "default",
    "strategy_id": "example-bot",
    "instrument": "NSE:NIFTYBEES",
    "side": "buy",
    "order_type": "limit",
    "product": "delivery",
    "quantity": "1000",
    "price": "260.00"
  }'
```

The guard refuses it before it reaches the market. The answer names the rule that was broken and gives the decision a number, `decision_id`:

```json
{
  "refused": {
    "code": "order_notional_cap",
    "message": "Order value 260000 INR exceeds per-order limit 50000 INR.",
    "limit": "order_notional_cap",
    "decision_id": "dec_019b8c7d6e5f4a3b2c1d0e9f8a7b6c5d"
  }
}
```

Approved and refused orders are both written to your signed record.

## 6. Try the stop switch {#6-test-the-human-stop-switch}

The stop switch holds back new risk at once. Turn it on from your terminal:

```bash
geometer-markets kill --data-dir . --scope account --target default --mode no_new_risk --reason "quickstart drill"
```

Any new order sent with `$GEOMETER_GUARD_KEY` that would open a new position is now refused with `stop_switch_active`. You can still cancel orders and make positions smaller.

A script key can never clear this switch. Only you, at the terminal, can turn it back off:

```bash
geometer-markets kill --data-dir . --scope account --target default --mode normal --reason "drill complete"
```

<details>
<summary>In technical terms</summary>

The command talks over the privileged local Unix socket `guard-admin.sock`, never over the HTTP key that a script uses.

</details>

## 7. Make the report and check the record {#7-generate-the-report-and-verify-the-record-offline}

A checkpoint is a signature over everything written so far. The guard also writes one by itself at the close of each day, on every stop switch change and when it shuts down cleanly. Write one now, make the report and check the record. All of it works without internet.

```bash
geometer-markets record checkpoint --data-dir . --account default --mode paper
geometer-markets report --data-dir . --account default --mode paper
geometer-markets verify ./records/default/paper --expect-key <your-64-hex-signer-pub-key>
```

`geometer-markets verify` exits `0` after it has checked that no line is missing, every entry matches its fingerprint and every checkpoint signature is correct.

Now change one byte in `records/default/paper/segments/*.jsonl` and run `verify` again. It exits `1` and names the exact line number (sequence number) that failed.

## Where to go next {#where-to-go-next}

- Set every rule in [Set order limits](/markets/limits/).
- Set up your own fixed IPv6 address in Mumbai in [Get a fixed address](/markets/static-address/).
- Connect a live Indian broker in [Connect your broker](/markets/brokers/).
- Write your own strategy in [Write a strategy in Python](/markets/strategies/).
