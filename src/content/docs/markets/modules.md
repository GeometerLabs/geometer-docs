---
title: "Four extra checks, and the console"
description: "Try a strategy on hard market days, see when live trading moves away from your tests, and check your broker's fees."
---

The free part of Geometer Markets already tests, limits and records your orders. Four extra checks look harder.

- **Stress Gauntlet** asks whether a strategy only fits the past.
- **Drift Monitor** compares your live results with your tests, and tells you when to stop.
- **Portfolio Shock Lab** shows what a hard day would do to your options.
- **Execution and Fee Audit** compares the fees that your broker took with the fees that should apply.

You can try all four with sample data before you pay. This page also describes the console, a page on your own computer where you see your limits and these checks.

## Nothing more to install {#single-binary-zero-per-module-docker}

All four checks and the console are already inside the program that you installed. When you add a check to your monthly plan, we send you a new licence file. You do not need to install the program again or change your server.

Add `--demo` to any check to see it on sample data first.

<details>
<summary>In technical terms</summary>

There are no extra containers, images or plugin downloads. Every part has a short name in the program and in the licence file:

| Name | Commands |
| --- | --- |
| `core` | `init`, `backtest`, `paper`, `builder`, `report`, `verify`, `kill` |
| `guard` | `guard`, `address`, `login`, `mcp` for live orders |
| `gauntlet` | `gauntlet`, `backtest --gauntlet` |
| `monitor` | `monitor` |
| `scenarios` | `scenarios` |
| `tca` | `tca` |

`--demo` uses invented data that is built into the program.

</details>

### What it costs {#accessible-modular-pricing-summary}

| Plan | A month (INR / USD) | What you get |
| --- | --- | --- |
| **Free Core** | ₹0 / $0 | Tests on past prices, simulated orders, the guard for simulated orders, the signed record, the daily report and a look at every extra check with sample data. |
| **Order Guard, Personal** | ₹199 / $3 | Live orders on one broker account, and one fixed address in Mumbai that we host. You can also use your own. |
| **Order Guard, Pro** | ₹599 / $9 | Live orders on up to five broker accounts, and the hosted address. Extra checks cover every account of the plan. |
| **One extra check** | ₹99 or ₹149 / $2 | Stress Gauntlet, Drift Monitor and Execution and Fee Audit cost ₹99 each. Portfolio Shock Lab costs ₹149. |
| **All four extra checks** | ₹299 / $5 | One by one they cost ₹446 ($8). |
| **Hosted address alone** | ₹99 / $2 | For Free Core on a home computer, without a cloud server. |

Usual monthly totals:

- One person who trades live with the guard pays ₹199 ($3).
- One person with all four extra checks pays ₹498 ($8).
- Five accounts on Pro with all four extra checks cost ₹898 ($14).

You can pay monthly or once, with no forced autopay. If you pay by the year, you save two months.

## See what your plan includes {#inspect-compiled-modules-and-licence-status}

This command lists all six parts of the program and whether your plan includes each one:

```bash
geometer-markets modules
```

The status of a part is `free`, `active`, `grace` or `locked`. If you run a check that your plan does not include, the program tells you so. It also reminds you that `--demo` works at once.

<details>
<summary>In technical terms</summary>

Add `--json` for the exact state: `allowed`, `grace_warning`, `active_until_close`, `locked_not_entitled` or `locked_expired`. The console answers a request for a locked part with `HTTP 402 Payment Required` and JSON that names the part, its state and the `?demo=1` option.

</details>

## Use each check {#how-to-use-each-module}

Every check works only on your own data and your own code. None of them gives trade ideas, market views or position sizes. See [What Geometer Markets does not do](/markets/what-it-does-not-do/).

### 1. Stress Gauntlet (`gauntlet`) {#1-stress-gauntlet-gauntlet}

A strategy can look good on past prices only because somebody tuned it to them. Run this check before you move a strategy to simulated or live orders.

```bash
# Look at it with sample data
geometer-markets gauntlet --demo

# Add the check to a test on past prices
geometer-markets backtest \
  --strategy "python3 bot.py" \
  --limits ~/.geometer-markets/limits.json \
  --data ./bars.jsonl \
  --gauntlet
```

What it checks:

- **Later periods:** it tests on later periods that the strategy has not seen.
- **Luck:** it tries many splits of the data, and estimates how likely it is that the result only fits the past.
- **Higher costs:** it counts the results again with higher fees and worse prices.
- **Different markets:** it splits the results into volatile, calm and trending periods. You see when a strategy needs one kind of market.
- **Number of tries:** with many tries, one good result can be luck. Tell the `gauntlet` command with `--trials` how many versions you have tested.

<details>
<summary>In technical terms: your own results as input</summary>

`geometer-markets gauntlet --input ./strategy_runs.json` reads the returns of a strategy from a JSON file, for example one number for each trading day:

```json
{
  "strategy": { "name": "crossover" },
  "returns": [0.0042, -0.0017, 0.0008, 0.0031]
}
```

Use at least a few months of returns. With `trades` or `trade_pnls` in place of `returns`, it works from single trades. The optional field `perturbed_returns` holds the returns of other versions of the strategy.

The checks are walk-forward validation with purging and embargo gaps, combinatorially purged cross-validation (CPCV) with the probability of backtest overfitting, the deflated Sharpe ratio, cost stress, and splits by market regime. The exact fields are in the open source package [`packs/markets/core/gauntlet`](https://github.com/GeometerLabs/geometer-packs/tree/main/packs/markets/core/gauntlet).

</details>

### 2. Drift Monitor (`monitor`) {#2-drift-monitor-monitor}

A strategy can behave well in a test and worse with real orders. This check compares your live results with your tests. When they are too far apart, it tells you to stop new positions.

```bash
# Look at it with sample data
geometer-markets monitor --demo

# Compare your own results
geometer-markets monitor --input ./parity_snapshot.json
```

- **Results:** it compares the daily results, the largest loss and the up-and-down movement with the values in your tests.
- **Costs:** it compares the prices and fees of your fills with the ones that you expected.
- **The advice:** when a limit is crossed, the answer says `no_new_risk_advised: YES`. You then turn on the stop switch yourself:

```bash
geometer-markets kill --scope strategy --account default --target crossover \
  --mode no_new_risk --reason "live results are worse than the test"
```

Cancelling and making positions smaller still work after that.

<details>
<summary>In technical terms: the input file</summary>

The file holds daily returns. `oos` and `baseline` are returns from your tests, with at least 120 days each. `live` holds the returns since you went live.

```json
{
  "strategy_id": "crossover",
  "mode": "live",
  "oos": [0.0012, -0.0031],
  "baseline": [0.0009, 0.0024],
  "live": [-0.0018, 0.0006]
}
```

The optional field `fills` holds single fills for the cost check. The monitor applies CUSUM and sequential e-process tests. The exact fields are in the open source package [`packs/markets/core/monitor`](https://github.com/GeometerLabs/geometer-packs/tree/main/packs/markets/core/monitor).

</details>

### 3. Portfolio Shock Lab (`scenarios`) {#3-portfolio-shock-lab-scenarios}

What would a hard day do to your shares, futures and index options? Write your positions in a file, and the check shows you.

```bash
# Look at it with sample data
geometer-markets scenarios --demo

# Check your own positions, also on five typical hard days
geometer-markets scenarios --portfolio ./portfolio.json --episodes
```

This `portfolio.json` has one future that you bought and one call option that you sold:

```json
[
  {
    "symbol": "INDEX-FUT",
    "underlying": "INDEX",
    "currency": "INR",
    "kind": "future",
    "qty": 1,
    "lot_size": 10,
    "entry_price": 24000,
    "spot": 24000
  },
  {
    "symbol": "INDEX-24000-CE",
    "underlying": "INDEX",
    "currency": "INR",
    "kind": "option_call",
    "qty": -1,
    "lot_size": 10,
    "entry_price": 310,
    "spot": 24000,
    "strike": 24000,
    "expiry_days": 14,
    "implied_vol": 0.14
  }
]
```

The value of `kind` is `equity`, `future`, `option_call` or `option_put`. A minus sign in `qty` means that you sold.

- **Many changes at once:** it values each position again for many changes of price and volatility. `--time-days` adds days that pass.
- **Hard days (`--episodes`):** a sharp fall, a sudden drop, a rally in which volatility falls, a slow fall over five days, and a fall just before expiry.
- **What hurts most:** it shows which positions cause most of the worst loss.
- **No hidden gaps:** if a position lacks a price, a strike, an expiry or a volatility, the answer says that it could not be valued. The check does not invent a number.

<details>
<summary>In technical terms</summary>

Options are valued again with Black-76, and shares and futures in a straight line, over a grid of spot and implied-volatility shocks. The result leaves out trading costs, margin and the effect of large orders on the price.

</details>

### 4. Execution and Fee Audit (`tca`) {#4-execution--fee-audit-tca}

It shows what each order really cost: how far the price was from the price at the moment you decided, and whether the fees on your broker's contract note are right.

```bash
# Look at it with sample data
geometer-markets tca --demo

# Compare your own orders with the contract notes of your broker
geometer-markets tca --records ./records_export.json --notes ./contract_notes.json
```

- **Price difference:** it splits the cost between your decision and the fill into parts, such as the spread and the time that passed.
- **Fee check:** it compares each fee with the dated fee table: brokerage, STT, exchange fee, SEBI fee, stamp duty and GST. It lists every difference, to the paisa, by order and by fee.

<details>
<summary>In technical terms: the two input files</summary>

Both files are JSON. `contract_notes.json` is a list of contract notes with their orders and charges. `records_export.json` is a list of your orders with their fills, the quotes at the decision and at arrival, and the expected charges. Developers make this file with the function `Assemble` of the open source Go package [`packs/markets/core/tca`](https://github.com/GeometerLabs/geometer-packs/tree/main/packs/markets/core/tca), where you also find the exact fields. If you want help with your broker's contract notes, write to hello@geometer.dev.

</details>

## The console on your own computer {#embedded-local-guard-console-1270017879admin}

The console is a page in your browser where you see your limits, your stop switches and these checks. It opens when you start the guard like this:

```bash
geometer-markets start
```

With the plain `guard` command, add `--admin-ui`. The program shows a code in the terminal, and you type it on this page:

```text
http://127.0.0.1:7879/admin
```

The page sends nothing to the internet. If your guard runs on a cloud server, start it there with `--admin-ui`, and open a second private connection for the page on your own computer:

```bash
geometer-markets connect --provider gcp --project my-trading-project \
  --local-port 7879 --remote-port 7879
```

On the page you can:

- **Change limits and watch how much is used.** Every save writes `limits.json` and adds a signed entry to your record.
- **Go through a checklist before your first live order:** simulated orders tried, fixed address checked, starting limits confirmed and stop switch tested.
- **Sign in to your broker** in the morning, and make keys for scripts and AI agents.
- **Get help when a broker stops answering.** New positions stay locked while you look for the order in your broker's order book.
- **Build a strategy from parts:** your own positions, loss limits and exits.
- **Download the daily report** as a PDF.
- **Use the stop switches** for everything, for one account, one strategy or one symbol.
- **Run the four extra checks,** also with sample data.
- **See your plan** and the days that are left.

<details>
<summary>In technical terms</summary>

- **No external requests:** every page, style and script is built into the `geometer-markets` program. Opening `/admin` loads nothing from other servers.
- **Only on your machine:** the page is served on `127.0.0.1`, apart from the script keys, and needs a sign-in with the code from the terminal.

</details>

## When a plan ends {#per-module-billing-and-safety-first-enforcement}

The program checks the licence on your own machine. A plan that ends never stops you from making a position smaller, cancelling orders, using the stop switch or checking your records.

### The licence file {#signed-ed25519-gl1-lease-with-modules-claim}

Your plan comes as a signed file. It says which parts you pay for and until which day. The program checks it without internet. When you pay for the next period or change your plan, we send you a new file. Install it like this:

```bash
geometer-markets licence install --file ./markets-licence.gl1
geometer-markets licence status
```

No orders, positions, symbols, strategies or broker keys leave your machine for this.

<details>
<summary>In technical terms</summary>

The file is a `gl1` lease, signed with Ed25519. It contains your plan, hashed broker account identifiers, the validity dates and a `modules` list, for example `["guard", "gauntlet", "scenarios"]`. The program verifies the signature and the list offline, when it starts and before a paid part runs.

</details>

### A plan belongs to your broker account, not your computer {#broker-account-binding}

So you can move between a laptop and a server in Mumbai.

- **Personal:** one live broker account.
- **Pro:** up to five live broker accounts.
- **Free Core** needs no live broker account.

The licence holds only a fingerprint of the broker account number, and nothing about your computer.

### Reminders before a plan ends {#renewal-warnings-and-post-market-close-expiry-1530-ist}

- **Early reminders:** the program and the console remind you **7 days**, **3 days** and **1 day** before the plan ends. After that there are 7 more days.
- **Never during market hours:** if those extra days end while markets are open, your parts stay on until the close (`15:30 IST` on NSE and BSE).

### What always keeps working {#safety-first-invariant}

These things work without a plan, and also after a plan has ended:

- orders that make a position smaller (`reduce_only`)
- cancelling orders
- the stop switch (`geometer-markets kill`), in every scope and mode
- writing the signed record, and checking it with `geometer-markets verify`
- simulated orders, tests on past prices and every `--demo`

## Next steps {#next-steps}

- Install the program and make a practice folder in [Install Geometer Markets](/markets/install/).
- Set your limits and stop switches in [Set order limits](/markets/limits/).
- Read what the product does not do in [What Geometer Markets does not do](/markets/what-it-does-not-do/).
