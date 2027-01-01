---
title: "Quickstart"
description: "Send one simulated order, see a larger one refused, try the stop switch and check the signed record."
---

In about ten minutes you install Geometer Markets, send one simulated order, see the guard refuse a larger one, stop everything with one switch, and check the signed record. You need no broker account, and no real money moves.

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

- `geometer-markets start` makes the folder `~/.geometer-markets` with the same starting limits for everybody, starts the Order Guard on `http://127.0.0.1:7878` and opens the local **Guard Console** on `http://127.0.0.1:7879/admin`.
- It signs your browser in with a one-time link, which is cleared from browser history right away. A sign-in code is also printed in your terminal, for `--no-open` or a connection over SSH.

</details>

To connect Claude Desktop, Cursor, VS Code or Codex in one step, run the lines below. The AI tool gets a key with as few rights as possible, for simulated or live orders, and never an admin key. The first line only shows what would change. Your old settings file is kept as a `.bak` copy.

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

This command asks four questions and writes the folder `~/.geometer-markets`. The folder holds your limits, your keys and your records.

```bash
geometer-markets init
```

1. Broker: `paper`
2. Limits: read the starting limits, then confirm or edit them
3. Where the guard runs: `local`
4. Language of the starter script: `python`

The program prints a key of the form `gm_paper_...`. Your script uses it to talk to the guard. Copy it now, because it is printed only once, and set it in your terminal:

```bash
export GEOMETER_GUARD_KEY="gm_paper_a1b2c3d4_your_generated_secret"
```

Also keep the signing public key, which has 64 characters. You use it later to check your record.

If you used `geometer-markets start` before, the folder is already there. Then keep the guard running, go on with step 4, and make a key with `geometer-markets key create --name my-script`.

## 3. Start the guard {#4-start-the-local-order-guard-in-paper-mode}

Open one terminal window and start the guard. It listens only on your own machine, on `127.0.0.1:7878`, and sends orders to a simulated market on your computer.

```bash
geometer-markets guard
```

Check in a second terminal that it is running:

```bash
curl -s http://127.0.0.1:7878/healthz
# {"status":"ok"}
```

## 4. Send an order, then one that is too large {#5-run-the-paper-bot-and-watch-a-limit-check}

In the second terminal, with `GEOMETER_GUARD_KEY` set, send a simulated order for 10 units of an index fund:

```bash
curl -s -X POST http://127.0.0.1:7878/v1/orders \
  -H "Authorization: Bearer $GEOMETER_GUARD_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "client_order_id": "demo-order-0001",
    "account_id": "default",
    "strategy_id": "example-bot",
    "instrument": "NSE:NIFTYBEES",
    "side": "buy",
    "order_type": "limit",
    "product": "delivery",
    "quantity": "10",
    "price": "250.00"
  }'
```

The order goes ahead, and the answer says `"status":"COMPLETE"`. If you send it again with the same `client_order_id`, you get the same answer and no second order.

Now send an order for 1,000 units. The starting limits allow 100 units in one order.

```bash
curl -s -X POST http://127.0.0.1:7878/v1/orders \
  -H "Authorization: Bearer $GEOMETER_GUARD_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "client_order_id": "demo-order-0002",
    "account_id": "default",
    "strategy_id": "example-bot",
    "instrument": "NSE:NIFTYBEES",
    "side": "buy",
    "order_type": "limit",
    "product": "delivery",
    "quantity": "1000",
    "price": "250.00"
  }'
```

The guard refuses it before it reaches the market. The answer names the limit and gives the decision a number, `decision_id`:

```json
{
  "refused": {
    "code": "position_size_cap",
    "message": "order quantity 1000 is above the cap 100",
    "limit": "order.max_quantity",
    "decision_id": "dec_823aca642ef4a191908a18a78f2b75b6"
  }
}
```

Both orders are now in your signed record.

## 5. Try the stop switch {#6-test-the-human-stop-switch}

The stop switch holds back new risk at once. Turn it on from your terminal:

```bash
geometer-markets kill --scope account --target default --mode no_new_risk --reason "quickstart drill"
```

Any new order that would open a position is now refused with `stop_switch_active`. You can still cancel orders and make positions smaller.

A script key can never clear this switch. Only you, at the terminal, can turn it back off:

```bash
geometer-markets kill --scope account --target default --mode normal --reason "drill complete"
```

<details>
<summary>In technical terms</summary>

The command talks over the privileged local Unix socket `guard-admin.sock`, never over the HTTP key that a script uses.

</details>

## 6. Make the report and check the record {#7-generate-the-report-and-verify-the-record-offline}

The report shows the day: the orders, the charges, every refusal and every use of the stop switch. The second command checks the signed record. Both work without internet.

```bash
geometer-markets report
geometer-markets verify --expect-key <your-64-character-public-key> ~/.geometer-markets/records/default/paper
```

`verify` prints `PASS` and ends with `0` after it has checked that no line is missing, every entry matches its fingerprint and every signature is correct. Add `--pdf ./reports/` to `report` to get a page that you can print.

The guard signs the record when you change a limit or a stop switch, and when you stop it. If you sent an order after the last signature, `verify` stops with `UNCHECKPOINTED_TAIL`. Stop the guard with Ctrl+C and check again.

Now copy the record folder, change one number in the copy and check the copy. `verify` ends with `1` and names the exact line (`seq`) that was changed.

## 7. Test a strategy on past prices {#3-run-a-deterministic-backtest}

This runs a small example strategy on sample prices, with your own limits. The examples, the sample prices and the fee tables of the exchanges are in a public folder on GitHub, so get that first:

```bash
git clone --depth 1 https://github.com/GeometerLabs/geometer-packs ~/geometer-packs
cd ~/geometer-packs/packs/markets
```

Then run the test. It needs Python 3.11 or newer:

```bash
geometer-markets backtest \
  --strategy "python3 examples/python/01_ma_crossover.py" \
  --data examples/data/synthetic_niftybees_5m.jsonl \
  --limits ~/.geometer-markets/limits.json
```

Run the same command a second time. Both runs print the same `digest`, a long fingerprint of the result. The engine uses exact decimal numbers and a fixed clock, so nothing changes between runs.

## Where to go next {#where-to-go-next}

- Set every rule in [Set order limits](/markets/limits/).
- Set up your own fixed IPv6 address in Mumbai in [Get a fixed address](/markets/static-address/).
- Connect a live Indian broker in [Connect your broker](/markets/brokers/).
- Write your own strategy in [Write a strategy in Python](/markets/strategies/).
