---
title: "Write a strategy in Python"
description: "Write it once, in Python or Go. Test it on past prices, then with simulated orders."
---

You write a strategy once. The same code then runs on past prices (`backtest`) and with simulated orders through your own guard (`paper`). Most people write it in Python. Go works too, and so does any language that reads and writes lines of JSON.

To trade live, your own script reads the prices from your broker and sends its orders to the guard. See [Write your own loop](#calling-the-order-guard-directly-from-python).

## Your script says how much it wants to hold {#target-positions-not-raw-orders}

Your strategy does not write orders itself. It looks at the market and says what it wants to hold, for example 100 shares of one fund, or that nothing should change. The program compares this with what you already have, builds the orders and sends them through your limit checks. So a script that loops cannot go around the guard.

- On past prices, the orders pass the same checks and the same `limits.json` as in live trading.
- With simulated orders, every order goes to your running [Order Guard](/markets/limits/) with a local key.

<details>
<summary>In technical terms</summary>

The strategy inspects a market `View` and outputs **desired target positions** (`self.target({...})`) or `self.hold()`. The Go engine reconciles the desired target against current positions and open orders, constructs the resulting orders, and sends them through the risk gate:

- In **`backtest`** mode, orders run against the local simulator, which models T+1 equity delivery settlement, intraday square-off cut-offs, circuit price bands, tick sizes, and dated India charges.
- In **`paper`** mode, the engine reads the prices from a file and sends every order over loopback HTTP (`/v1/orders`) with a scoped local key.
- The command `run` does the same against a live guard. It reads its prices from a file too, so it is not made for daily live trading.

</details>

## A small example in Python {#a-minimal-python-strategy}

This script compares a short moving average with a long one. All our examples use index funds and similar instruments or sample data. They show how the code is written, and are not guidance on what to trade.

```python
from geometer_markets import Hold, Strategy, Target, View, run


class CrossOver(Strategy):
    """Moving-average crossover code example on the NSE:NIFTYBEES index ETF."""

    universe = ["NSE:NIFTYBEES"]
    every = "5m"
    warmup_bars = 50
    product = "delivery"

    fast_period = 20
    slow_period = 50
    target_qty = 100

    def decide(self, view: View) -> Target | Hold:
        symbol = self.universe[0]
        fast = view.sma(symbol, self.fast_period)
        slow = view.sma(symbol, self.slow_period)
        if fast is None or slow is None:
            return self.hold(reason="waiting for moving-average warmup bars")

        qty = self.target_qty if fast > slow else 0
        return self.target(
            {symbol: qty},
            reason=f"sma{self.fast_period} {fast:.2f} vs sma{self.slow_period} {slow:.2f}",
        )


if __name__ == "__main__":
    raise SystemExit(run(CrossOver))
```

You need the [Python package](/markets/install/#wheel) for the import, and the [fee tables](/markets/install/#fee-tables) for a test on past prices. Save the script as `crossover.py` and test it without internet:

```bash
geometer-markets backtest --strategy "python3 crossover.py" \
  --limits ~/.geometer-markets/limits.json --data ./bars.jsonl
```

The price file `bars.jsonl` has one line for each price bar:

```json
{"seq":1,"ts":"2026-04-06T03:45:00Z","bar":{"instrument":"NSE:NIFTYBEES","interval":"5m","open":"250.00","high":"252.65","low":"249.50","close":"252.20","volume":"14534"}}
```

Then run the same file with simulated orders. The guard must be running, and `GEOMETER_GUARD_KEY` must be set, as in the [Quickstart](/markets/quickstart/):

```bash
geometer-markets paper --strategy "python3 crossover.py" --data ./bars.jsonl
```

## Make simulated orders behave more like real ones {#realistic-corepaperfill-simulation-flags}

A real market rounds prices, limits how far they may move and fills a little off your price. Three settings of the guard copy this for simulated orders:

```bash
geometer-markets guard --paper-tick 0.05 --paper-band-pct 5 --paper-slippage-bps 3
```

- **`--paper-tick`:** rounds simulated fills to your instrument's smallest price step (for example `0.05`).
- **`--paper-band-pct`:** checks prices against a band around the current price (for example `5` for a 5% band).
- **`--paper-slippage-bps`:** moves each fill a little against you, in basis points, that is hundredths of a percent (for example `3`), on top of the dated brokerage and government charges.

<details>
<summary>In technical terms</summary>

In paper mode, the guard fills orders with the deterministic `core/paperfill` simulator.

</details>

## Build a strategy without writing code {#blank-canvas-multi-leg-rule--exit-target-builder}

The builder lets you set up a strategy with several parts ("legs"), in options or shares, by filling in rules. It is called the **Blank-Canvas Multi-Leg Rule & Exit-Target Builder**. It is in the free plan, from the command line and from the Guard Console at `http://127.0.0.1:7879/admin`.

```bash
# Preview the Blank-Canvas Multi-Leg Rule & Exit-Target Builder on synthetic data
geometer-markets builder --demo
```

- **It starts empty.** You write your own legs, entry conditions, maximum loss and exit rules. Geometer Markets never ships ready-made trade picks, ranked templates or market views.
- **Exits only close what you hold.** They are sent as `reduce_only`, so an exit can never turn into a new position by accident.
- **No percentage exit without a loss limit.** Where the loss has no upper end, such as an unhedged short option leg, the builder blocks percentage (`%`) exit targets until a maximum loss is defined.

## What your script can see and set {#the-view-and-strategy-api}

In Python (`geometer_markets.strategy`), the strategy gets a `view` of the market and of your account. All prices, quantities and balances are Python `Decimal` values, never IEEE-754 floating-point numbers, so that a test on past prices gives the same result to the last paisa every time.

### What `view` tells you {#view-properties-and-methods}

| Member | Type | Description |
| --- | --- | --- |
| `view.now` | `str` | The engine's time in UTC RFC 3339, to the nanosecond. |
| `view.now_utc` / `view.now_ist` | `datetime` | The engine's clock in UTC or in fixed `IST` (`UTC+05:30`, needs no time zone data from the system). |
| `view.equity`, `view.cash`, `view.allocation` | `Decimal` | This strategy's equity, available cash and budget. |
| `view.open_orders` | `int` | How many orders of this strategy are still working. |
| `view.position(symbol)` / `view.positions` | `Decimal` / `dict` | What you hold now, with sign, for one symbol or for all in `universe`. |
| `view.bars(symbol, n=None)` | `tuple[Bar, ...]` | Recent price bars (`open`, `high`, `low`, `close`, `volume` as `Decimal`). |
| `view.last(symbol)` | `Decimal \| None` | The latest price for `symbol`. |
| `view.sma(symbol, n)` / `view.ema(symbol, n)` | `Decimal \| None` | Simple or exponential moving average over `n` bars (`None` until there are enough bars). |
| `view.highest(symbol, n)` / `view.lowest(symbol, n)` | `Decimal \| None` | Highest high or lowest low over `n` bars. |
| `view.pct_change(symbol, n=1)` | `Decimal \| None` | Price change in percent over `n` bars. |
| `view.atr(symbol, n)` | `Decimal \| None` | Average True Range over `n` bars. |

### What you set in your strategy {#strategy-lifecycle-hooks}

- `universe`: the list of instruments that you trade (such as `["NSE:NIFTYBEES"]`). A target for any other instrument counts as a fault.
- `every`: how often the script decides (`"1m"`, `"5m"`, `"15m"`, `"1d"`, or `"event"` for your own `is_due(ts, view)` logic).
- `product`: the default order product (`"delivery"`, `"intraday"` or `"carry"`).
- `decide(view)`: required. It answers with `self.target({symbol: qty}, reason=...)` or `self.hold(reason=...)`.
- Optional hooks: `on_hello(...)`, `on_bar(bar)`, `on_tick(tick)`, `is_due(ts, view)`.

## How the engine talks to your script {#the-gm-strategy1-local-protocol}

The program starts your script and the two exchange short text messages. If your script is late or sends nonsense, what you hold stays as it is. After **three faults in a row**, the stop switch for that strategy is turned on (`no_new_risk`). You need the details below only if you write a strategy in a language other than Python or Go.

<details>
<summary>In technical terms: the <code>gm-strategy/1</code> protocol</summary>

The Go engine spawns your strategy process and exchanges UTF-8 JSON lines over `stdin` and `stdout` (max 4 MiB per line; `stderr` is captured as diagnostic logs). All numeric fields travel on the wire as canonical base-10 decimal strings.

Message lifecycle:

1. **`hello` then `hello_ack`**: the engine sends mode, `account_id`, `strategy_id`, and `clock_tz` (`Asia/Kolkata`). The strategy replies with its `name`, `universe`, `cadence`, and `warmup_bars`.
2. **`market`**: the engine streams `bar` or `tick` events with monotonic sequence numbers.
3. **`due` then `due_ack`**: used when `cadence` is `"event"`.
4. **`decide` then `targets` (or `error`)**: the engine sends the deterministic `view` snapshot. The strategy replies with signed target quantities or `"hold": true`.
5. **`shutdown`**: clean termination notice at backtest completion or market close.

**Fault handling:** outside a backtest, each `decide` request has a reply deadline (default `2 seconds`). A late, malformed, out-of-universe, or `error` reply holds positions unchanged and increments the strategy's fault counter. **Three consecutive faults automatically trip that strategy's stop switch to `no_new_risk`.**

</details>

## The same test gives the same result {#determinism-and-india-reference-data}

Run the same test on past prices twice and you get the same SHA-256 digest, a fingerprint of the result, for Go and Python strategies alike. The exchange calendars and fee tables are data files that name their exchange sources.

- **You bring the past prices.** Geometer Markets does not sell or pass on real exchange market data. Use price bars exported from your own broker account, or your own JSONL files.

<details>
<summary>In technical terms</summary>

- The simulation kernel uses exact decimals, a double-entry ledger, and explicit event timestamps (never wall-clock time or unseeded randomness).
- NSE and BSE reference tables (2026–2027 trading calendars, holidays, lot sizes, tick rules, expiry series, and dated fee schedules) are versioned data files with cited exchange sources.

</details>

## Four examples to read and run {#bundled-white-box-examples}

Four open examples (Apache-2.0) are in the [public folder](/markets/install/#fee-tables) on GitHub, under `packs/markets/examples`, in both Python and Go. They use only general index instruments (`NSE:NIFTYBEES`, `NFO:NIFTY...`) and sample price data.

1. **Moving-average crossover** (`01_ma_crossover.py`): a small `gm-strategy/1` strategy on `NSE:NIFTYBEES`.
2. **Opening-range breakout** (`02_opening_range_breakout.py`): uses a fixed IST clock (the `09:15–09:30` range) and closes intraday positions before the cut-off.
3. **Short strangle with stop** (`03_short_strangle_with_stop.py`): an index options example that shows the `option_worst_case` refusal on unhedged legs, against hedged wings with a stop on the combined premium.
4. **Guarded AI agent** (`04_mcp_agent_guarded.py`): an AI agent working inside the limits of the local guard (`/v1/*`).

## Write your own loop instead {#calling-the-order-guard-directly-from-python}

For live trading, and when you do not want to use the `Strategy` class, your script talks to the guard itself. It reads the prices from your broker and sends each order with `geometer_markets.guard.GuardClient`:

```python
import os
from geometer_markets.guard import GuardClient, RefusedError

client = GuardClient(
    base_url="http://127.0.0.1:7878",
    api_key=os.environ["GEOMETER_GUARD_KEY"],
)

try:
    order = client.place_order(
        client_order_id="my-order-0001",
        account_id="default",
        strategy_id="example-bot",
        instrument="NSE:NIFTYBEES",
        side="buy",
        order_type="limit",
        product="delivery",
        quantity="10",
        price="250.00",
    )
    print(order["status"], order["order_id"])
except RefusedError as err:
    print(err.code, err.limit, err.message, err.decision_id)
```

`GuardClient` uses only the Python standard library, accepts only addresses on your own machine by default, and turns every refusal from the guard into a `RefusedError` that you can handle.
