---
title: "Four extra checks, and the console"
description: "Try a strategy on hard market days, watch a live one, and see what each order really cost."
---

The free part of Geometer Markets already tests, limits and records your orders. Four extra checks look harder.

- **Stress Gauntlet** asks whether a strategy only fits the past.
- **Drift Monitor** compares live trading with the same strategy on simulated orders.
- **Portfolio Shock Lab** shows what a hard day would do to your options.
- **Execution and Fee Audit** compares the fees that your broker took with the fees that should apply.

You can try all four with sample data before you pay. This page also describes the console, a page on your own computer where you see your limits and these checks.

## Nothing more to install {#single-binary-zero-per-module-docker}

All four checks and the console are already inside the program that you installed. You add or remove a check on your monthly plan, then run `geometer-markets licence renew`. You do not need to reinstall anything or change your server.

Add `--demo` to any paid check to see it on sample data first.

<details>
<summary>In technical terms</summary>

There are no per-module Docker containers, sidecar processes, extra images, or plugin downloads. Every capability (`core`, `guard`, `gauntlet`, `monitor`, `scenarios`, `tca`, and the local Guard Console) ships inside the same `geometer-markets` binary. `--demo` uses bundled synthetic data and shows the exact CLI output, JSON format and Guard Console views. Refreshing your signed lease needs no container rebuild.

</details>

| Module ID | Plan and price a month | Main commands | What you get |
| --- | --- | --- | --- |
| `core` | Free forever (₹0 / $0) | `backtest`, `paper`, `builder`, `report --pdf`, `verify`, `init`, `kill` | The strategy framework, simulated orders with `core/paperfill`, the Blank-Canvas Rule & Exit-Target Builder (`builder --demo`), the guard for simulated orders, the signed record, the daily A4 PDF report, offline checking and `--demo` looks at all 4 add-ons. |
| `guard` | Paid base: Personal ₹199/mo ($3/mo, 1 account) or Pro ₹599/mo ($9/mo, up to 5 accounts) | `guard`, `run`, `address`, `report`, `login`, `mcp` | The live guard, fixed IPv6 address set-up, the signed daily report (HTML, JSON and PDF), a licence refresh each morning when you sign in, and the Guard Console. |
| `gauntlet` | Add-on: ₹99/mo ($2/mo) | `gauntlet`, `backtest --gauntlet` | Stress Gauntlet: walk-forward splits, CPCV overfitting checks, transaction-cost stress, market-regime splits and LORD FDR holdout accounting. |
| `monitor` | Add-on: ₹99/mo ($2/mo) | `monitor` | Drift Monitor: compares live with simulated trading, watches for rising trading costs and switches to `no_new_risk` by itself. |
| `scenarios` | Add-on: ₹149/mo ($2/mo) | `scenarios` | Portfolio Shock Lab: reprices options (Black-76) under changes in price, volatility and time, replays past stressful periods, ranks what loses most and marks legs that could not be priced. |
| `tca` | Add-on: ₹99/mo ($2/mo) | `tca`, `report` | Execution and Fee Audit: the price difference from arrival price, and a check of fees against your broker's contract note, also inside the signed daily report. |

### What it costs {#accessible-modular-pricing-summary}

| Option | A month (INR / USD) | Notes |
| --- | --- | --- |
| **Free Core** | ₹0 / $0 forever | Unlimited tests on past prices, simulated trading with `paperfill`, your own fixed IPv6 set-up and `address proxy`, the Blank-Canvas Rule & Exit-Target Builder, the coding assistant instruction file (`init --skill`), the guard for simulated orders, daily A4 PDF reports (`report --pdf`), the signed record and offline `verify`, plus `--demo` looks at every add-on. |
| **Order Guard, Personal** | ₹199/mo · $3/mo | 1 live broker account and 1 hosted fixed IPv6 address in Mumbai (or your own). |
| **Order Guard, Pro** | ₹599/mo · $9/mo | Up to 5 live broker accounts and the hosted fixed address in Mumbai. Add-ons cover every account on the Pro plan. |
| **Single add-ons** | ₹99–₹149/mo · $2/mo each | `gauntlet` ₹99/mo ($2/mo), `monitor` ₹99/mo ($2/mo), `scenarios` ₹149/mo ($2/mo), `tca` ₹99/mo ($2/mo). |
| **All four add-ons together** | ₹299/mo · $5/mo | Saves about 33% compared with ₹446/mo ($8/mo) bought one by one. |
| **Hosted fixed IPv6 address alone** | ₹99/mo · $2/mo | Included with Personal and Pro. Can be bought alone for Free Core at home without a cloud server. |

Usual monthly totals:

- One person trading live with the guard: ₹199/mo ($3/mo).
- One person with all four add-ons: ₹498/mo ($8/mo).
- Pro with 5 accounts and all four add-ons: ₹898/mo ($14/mo).

Pay monthly or once, with no forced autopay. Paying by the year saves 2 months (about 17% off).

## See what your plan includes {#inspect-compiled-modules-and-licence-status}

This command lists all six parts inside your program and whether your plan includes each one:

```bash
geometer-markets modules
```

The states are `allowed`, `grace_warning`, `active_until_close`, `locked_not_entitled` and `locked_expired`. If you run a paid check that your plan does not include, the program shows its state and the renewal command (`geometer-markets licence renew`), and reminds you that `--demo` works at once.

<details>
<summary>In technical terms</summary>

Guard HTTP routes for locked modules respond with structured `HTTP 402 Payment Required` JSON naming the module, state, and `?demo=1` preview option.

</details>

## Use each check {#how-to-use-each-module}

Every check works only on your own data, your own code and your own records. In line with the [tools-only boundary](/markets/what-it-does-not-do/), none of them produces trade picks, market views or position sizes.

### 1. Stress Gauntlet (`gauntlet`) {#1-stress-gauntlet-gauntlet}

A strategy can look good on past prices only because it was tuned to them. Run this before you move a strategy to simulated or live orders. It also shows how much higher trading costs would hurt.

```bash
# Preview Stress Gauntlet offline on bundled synthetic data
geometer-markets gauntlet --demo

# Run Stress Gauntlet on your own JSON input file
geometer-markets gauntlet --input ./strategy_runs.json

# Run a deterministic backtest with the Stress Gauntlet suite attached
geometer-markets backtest \
  --strategy "python3 bot.py" \
  --limits ./limits.json \
  --data ./bars.jsonl \
  --gauntlet
```

What it checks:

- **Walk-forward:** it tests on later periods that the strategy was not fitted on, with gaps between the periods so that data does not leak across.
- **CPCV overfitting check:** it tries many splits and variants and estimates how likely it is that the result is only fitted to the past.
- **Higher costs:** it runs your fills again with more slippage and higher fees.
- **Different market moods:** it splits results by volatile, calm and trending periods, so that dependence on one kind of market stands out.
- **Repeated testing:** it keeps count of how many tests you have run, so that the luck of trying many times stays visible.

<details>
<summary>In technical terms</summary>

- **Walk-forward validation:** splits historical series into sequential in-sample and out-of-sample windows with purging and embargo gaps so boundary bars do not leak across folds.
- **CPCV overfitting checks:** runs Combinatorially Purged Cross-Validation across multiple parameter or variant trials to quantify probability of backtest overfitting and deflated Sharpe diagnostics.
- **Cost stress:** re-evaluates your fills under escalated slippage and fee multipliers.
- **Regime splits:** slices outcomes across volatility and trend regimes.
- **LORD FDR holdout tracking:** maintains sequential False Discovery Rate accounting across repeated strategy tests.

</details>

### 2. Drift Monitor (`monitor`) {#2-drift-monitor-monitor}

It runs the same strategy on simulated orders next to your live one. When live trading moves further away than you allow, it stops new risk for that strategy.

```bash
# Preview Drift Monitor offline on bundled synthetic parity data
geometer-markets monitor --demo

# Evaluate drift from your own live-vs-paper snapshot input
geometer-markets monitor --input ./parity_snapshot.json
```

- **Live against simulated:** it compares fills, how often orders fill and the results.
- **Costs:** it watches live slippage and charges against what you expect, to see early that the market or broker is giving worse prices.
- **The stop:** when your limit is crossed, it turns on `no_new_risk` for that strategy and writes a signed `stop_switch` entry. Cancelling and making positions smaller still work. Only you can turn it back to `normal` (`geometer-markets kill`).

<details>
<summary>In technical terms</summary>

The monitor applies sequential e-process and CUSUM drift tests comparing live fills, fill rates and realized outcomes against the parallel paper engine running the exact same strategy code.

</details>

### 3. Portfolio Shock Lab (`scenarios`) {#3-portfolio-shock-lab-scenarios}

What would a hard day do to your shares, futures and index options? Give it your current or planned positions.

```bash
# Preview Portfolio Shock Lab offline on a bundled synthetic portfolio
geometer-markets scenarios --demo

# Reprice your own portfolio across spot/vol/time shocks and historical stress episodes
geometer-markets scenarios --portfolio ./portfolio.json --episodes
```

- **Options:** it prices each option again under many changes of price, expected volatility and time left, together with your shares and futures.
- **Past stressful periods (`--episodes`):** it replays earlier Indian market shocks (price gaps, volatility spikes and expiry-week squeezes) on your positions.
- **What hurts most:** it shows which instruments and option legs cause most of the worst loss.
- **No hidden gaps:** if a position lacks a price, strike, expiry or volatility input, it is marked as not priced. It is not dropped, and no value is invented.

<details>
<summary>In technical terms</summary>

Black-76 option repricing across multi-dimensional spot, implied-volatility and time-to-expiry shock grids, alongside linear equity and futures legs, using exact decimal inputs and deterministic pricing math.

</details>

### 4. Execution and Fee Audit (`tca`) {#4-execution--fee-audit-tca}

It shows what each order really cost: how far the fill price was from the price when you decided, and whether the fees on your broker's contract note match.

```bash
# Preview Execution & Fee Audit offline on synthetic fills and contract notes
geometer-markets tca --demo

# Reconcile your signed record fills against broker contract notes
geometer-markets tca --records ./records_export.json --notes ./contract_notes.json
```

- **Price difference (arrival-price implementation shortfall):** it splits the cost between the decision and the fill into spread, timing and market impact.
- **Fee check:** it compares each fee from the dated India rate card (brokerage, STT, exchange transaction fee, SEBI turnover fee, stamp duty and GST) with your broker's contract note (JSON), and marks differences to the paisa, by order and fee.
- **In your daily report:** when `tca` is on, `geometer-markets report` adds the day's summary and fee table to your evening report, as HTML, JSON and PDF. See [Check a trading record](/markets/verify/).

## The console on your own computer {#embedded-local-guard-console-1270017879admin}

The Guard Console is a page in your browser where you see your limits, stop switches and these checks. It is there while `geometer-markets guard` is running:

```text
http://127.0.0.1:7879/admin
```

It sends nothing to the internet. If your guard runs on a Mumbai server, open the private connection first (`geometer-markets connect`) and then visit the same address in your browser. See [Get a fixed address](/markets/static-address/).

On it you can:

- **Change limits and watch how much is used** (Live Risk Budget Editor). Daily loss, order limits and price ranges, inside hard upper bounds. Every save writes `limits.json` and adds a signed `limits_change` entry.
- **Go through the first live checklist** (Calm First-Live Safety Checklist) before you switch from `paper` to `run`: simulated trading checked, fixed address checked (`address check`), starting limits confirmed and stop switch tested.
- **Get help when a broker stops answering** (Guided Timeout Recovery, `OUTCOME_UNKNOWN`). New positions stay locked while you check the order's `G...` tag in your broker's order book.
- **Build a strategy with parts** (the Blank-Canvas Multi-Leg Rule & Exit-Target Builder): your own legs, loss limits and exits that only close positions (`geometer-markets builder --demo`). Percentage exits are blocked where the loss has no upper end.
- **Download the daily report** as a PDF, with HTML and JSON: itemised charges, fee differences and your full 64-hex Ed25519 check status.
- **Use the stop switches** for `global`, `account`, `strategy` and `symbol`.
- **See the Portfolio Shock Lab** as an interactive coloured grid of price and volatility shocks, with past periods, the biggest loss causes and marks for legs not priced.
- **See the latest Stress Gauntlet, Drift Monitor and fee audit results** on one screen.
- **See each module's licence state,** days until renewal and a `--demo` switch.

<details>
<summary>In technical terms</summary>

- **Zero external network requests:** every HTML view, stylesheet and script is compiled into the `geometer-markets` binary. Opening `/admin` makes zero requests to external CDNs, font hosts or analytics endpoints, and never transmits positions, P&L or order data off your host.
- **Loopback-only privilege boundary:** served only on `127.0.0.1`, separated from script keys, and protected by local human-session authentication.

</details>

## When a plan ends {#per-module-billing-and-safety-first-enforcement}

The licence check happens on your own machine. A plan that ends never stops you from making a position smaller, cancelling orders, using the stop switch or checking your records. The add-ons do not make you depend on Geometer's servers while they run.

### What the licence file says {#signed-ed25519-gl1-lease-with-modules-claim}

Your subscription gives you a signed monthly licence file. It says which parts you pay for. The program checks it on your machine, without internet.

```bash
geometer-markets licence renew
```

Your morning broker sign-in (`geometer-markets login`) also refreshes it in the background. If the renewal server cannot be reached, the program uses the file that it already has. Renewal sends only licence details. No order history, positions, symbols, strategies or broker tokens leave your machine.

<details>
<summary>In technical terms</summary>

An Ed25519-signed `gl1` monthly lease contains your plan tier, hashed broker account identifiers, validity timestamps, and an explicit `modules` claim listing every enabled capability (for example, `["guard", "gauntlet", "scenarios"]`). The binary verifies the signature and claims **completely offline** on startup and before module execution. Adding, removing or renewing a module takes effect locally as soon as you run `geometer-markets licence renew`.

</details>

### A plan belongs to your broker account, not your computer {#broker-account-binding}

So you can move between a laptop and a Mumbai server.

- **Personal plan:** `1` live broker account.
- **Pro plan:** up to `5` live broker accounts.
- `core` (tests on past prices, simulated orders, the guard for simulated orders, signed records, offline `verify`) stays free forever and needs no live broker account.

The licence holds only a hash of the broker account number, and nothing about your computer's hardware.

### Reminders before a plan ends {#renewal-warnings-and-post-market-close-expiry-1530-ist}

- **Early warnings:** the program, the Guard Console and the daily report remind you **7 days**, **3 days** and **1 day** before the plan ends. After that there are 7 more days (`grace_warning`).
- **Never during market hours:** if those extra days end while markets are open (before `15:30 IST` on NSE and BSE, or the venue close), your parts stay on (`active_until_close`) until the close. They lock only after the close.

### What always keeps working {#safety-first-invariant}

An ended plan, a removed add-on or a renewal server that is down **never** stops you from protecting or closing positions.

- Orders that make a position smaller (`reduce_only`) are always allowed.
- Cancelling orders (`DELETE /v1/orders/{id}`) is always allowed.
- The stop switch (`geometer-markets kill`) always works, in every scope and mode.
- Writing the signed record and checking it offline with `geometer-markets verify` always work.
- Simulated orders (`paper`), tests on past prices (`backtest`) and `--demo` looks always work.

## Next steps {#next-steps}

- Install the program and make a practice folder in [Install Geometer Markets](/markets/install/).
- Set your limits and stop switches in [Set order limits](/markets/limits/).
- Read the full limits of what the product does in [What Geometer Markets does not do](/markets/what-it-does-not-do/).
