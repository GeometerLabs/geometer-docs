---
title: "Set order limits"
description: "Write your limits once. The Order Guard compares every order with them before it reaches your broker."
---

The Order Guard is a small program on your own computer or server. Your script sends its orders to the guard, and not to the broker. The guard holds the broker session, so a script never sees your broker keys. The script gets a key that works only on your own machine.

You write your limits in one file, `limits.json`. A script or an AI agent cannot change it.

The guard listens only on `127.0.0.1:7878`, and refuses to start on an address that is open to a network. When it runs on a cloud server, you reach it through a private, signed-in connection from your computer. See [Connect your computer](/markets/static-address/#connect-from-your-laptop-via-iap--ssh-tunnel).

## What the guard checks before every order {#pre-trade-checks-before-every-order}

The guard checks every new order and every change to an order. When it refuses one, it tells your script why, and writes the refusal into your signed record. For example, with a limit of ₹50,000 on one order, an order of ₹2,60,000 is refused.

| Check | Refusal code | What it does |
| --- | --- | --- |
| **Stop switch** | `stop_switch_active` | A switch for everything, one account, one strategy or one symbol. Modes: `no_new_risk`, `cancel_all`, `close_positions`, `halted`. |
| **A limit is missing** | `limits_unconfigured` | If any required limit is missing, empty or badly written, all new risk is refused from the start. |
| **Orders a second** | `order_rate` | Stays under the exchange's ceiling of 10 orders a second for each account and exchange segment. By default `8` a second, then a short wait, then refusal. |
| **Order size and value** | `order_notional_cap`, `position_size_cap`, `open_orders` | Limits the quantity of one order, its value in INR, and how many orders may be open at once. |
| **Price too far from the market** | `price_band` | Refuses a limit price outside your percentage or rupee range around the last traded price. By default it also refuses market orders that have no price protection. |
| **Allowed lists** | `symbol_not_allowed`, `product_not_allowed`, `segment_not_allowed` | Only the symbols (such as `NSE:NIFTYBEES`), products (`intraday`, `delivery`, `carry`) and segments (`NSE_EQ`, `NSE_FO`, `BSE_EQ`, `BSE_FO`) that you list. |
| **Daily brakes** | `daily_loss_limit`, `daily_trade_count`, `losing_streak_cooloff` | Stops new risk for the day when you reach your loss limit or trade limit. Pauses for a while after several losing trades in a row. Orders that make a position smaller still go through. |
| **Options worst-case loss** | `option_worst_case` | Refuses positions whose loss has no upper end (naked short options) unless you allow them. It sets aside each order's worst possible loss against `max_option_worst_case_inr`. |
| **Margin check** | `insufficient_margin` | Asks the broker for its margin estimate before sending the order. |
| **Outcome not known** | `outcome_unknown` | If the broker stops answering in the middle of an order, no new positions open until the guard has found out what happened, by the order's tag (`G...`). |
| **Same order twice** | `idempotency_conflict`, `order_in_flight` | The same `client_order_id` with the same details gets the saved answer, and no second order is sent. With different details it fails with `409 Conflict`. |
| **Charges share** | `charges_share` | Works out brokerage, STT, exchange fees, SEBI fee, stamp duty, GST and the break-even price from the dated rate card. If you set `max_charges_share_pct`, it refuses orders whose charges are above it. |

<details>
<summary>In technical terms</summary>

Every order submission (`POST`) and modification (`PUT`) runs through the same pre-trade gate. Each refusal produces a stable `code`, a plain-English `message`, the triggering `limit`, and a `decision_id` recorded in your hash chain.

</details>

## Write your limits in `limits.json` {#configuring-limitsjson}

This file is your rulebook. `geometer-markets init` writes the first version to `~/.geometer-markets/limits.json`. This is a complete example:

```json
{
  "schema": 1,
  "version": "my-limits-1",
  "account_id": "default",
  "max_order_qty": "100",
  "max_order_value_inr": "50000",
  "max_open_orders": 10,
  "max_orders_per_second": 8,
  "price_band_pct": "0.5",
  "price_band_min_inr": "2",
  "reject_unprotected_market": true,
  "max_daily_loss_inr": "5000",
  "max_daily_trades": 20,
  "losing_streak_limit": 5,
  "losing_streak_cooloff_minutes": 30,
  "allowed_symbols": ["NSE:NIFTYBEES"],
  "allowed_products": ["delivery", "intraday"],
  "allowed_segments": ["NSE_EQ", "NSE_FO"],
  "allow_naked_short_options": false,
  "max_option_worst_case_inr": "10000",
  "max_charges_share_pct": "2"
}
```

Write money, quantities and percentages as text in quotes, as exact decimal numbers. The guard does not start with a file that has a field it does not know, a `null` or a floating-point number.

Optional fields include `post_loss_pause_minutes`, `post_loss_min_inr` and `max_charges_share_pct`.

You can change a limit in two ways:

- **On the guard's own page.** The new limit works at once. The change itself is written into your signed record. See [the console](/markets/modules/#embedded-local-guard-console-1270017879admin).
- **In the file.** Change `limits.json`, and then stop and start the guard. It reads the file only when it starts.

Every decision in the record names the version of the limits that it used.

<details>
<summary>In technical terms</summary>

Each version of the limits has a SHA-256 `limits_hash` and a `limits_version`, which the guard writes onto every decision. A change on the console also adds a signed `limits_change` entry to the chain. A change in the file shows as a new `limits_version` and `limits_hash` from the next decision on.

</details>

## Two ways to connect your script {#two-ways-to-connect-your-bot}

If your script already uses Kite Connect (`kiteconnect`), take the first way. For a new script, take the second.

### 1. You use Kite Connect: change the address and the key {#1-kite-connect-drop-in-kite}

Point `root` at the guard, and use the key of the guard in place of your broker's access token. The rest of your script stays.

```python
import os
from kiteconnect import KiteConnect

kite = KiteConnect(
    api_key="local",
    access_token=os.environ["GEOMETER_GUARD_KEY"],
    root="http://127.0.0.1:7878",
)
# The guard keeps the Kite Connect addresses under /kite.
kite._routes = {name: "/kite" + path for name, path in kite._routes.items()}

order_id = kite.place_order(
    variety=kite.VARIETY_REGULAR,
    exchange=kite.EXCHANGE_NSE,
    tradingsymbol="NIFTYBEES",
    transaction_type=kite.TRANSACTION_TYPE_BUY,
    quantity=10,
    product=kite.PRODUCT_MIS,
    order_type=kite.ORDER_TYPE_LIMIT,
    price=250.00,
)
```

`GEOMETER_GUARD_KEY` holds the key that `geometer-markets init` showed you. To make another key, use `geometer-markets key create`.

Orders, portfolio and margin requests use the same JSON shapes as Kite Connect v3 (`/kite/...`), and every guard check applies to them. Requests that only read data (quotes, instruments, past candles) are passed straight on, and need no registered fixed address.

### 2. Any language: the Geometer Order API {#2-geometer-order-api-v1}

This is one set of web addresses under `/v1/` that works for new scripts in any language, for AI agents and across brokers.

```bash
curl http://127.0.0.1:7878/v1/orders \
  -H "Authorization: Bearer $GEOMETER_GUARD_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "client_order_id": "first-order-0001",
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

The `strategy_id` must be one that the key allows. The first key allows `example-bot`. A body may be at most 64 KiB, and prices and quantities are exact decimal strings.

| Method and path | Permission | Purpose |
| --- | --- | --- |
| `POST /v1/orders` | `orders:write` | Place an order (`client_order_id`, `account_id`, `strategy_id`, `instrument`, `side`, `order_type`, `product`, `quantity`, optional `price`, `trigger_price`, `validity`, `reduce_only`, `reason`). |
| `PUT /v1/orders/{id}` | `orders:write` | Change an open order that belongs to this key's strategy. All the checks run again on the changed order. |
| `DELETE /v1/orders/{id}` | `orders:write` | Cancel an open order that belongs to this key's strategy. Allowed even under `no_new_risk` and `cancel_all`. |
| `GET /v1/orders` and `GET /v1/orders/{id}` | `orders:read` | See the orders of an allowed account. You can filter by `strategy_id`, `status` and `outside_only`. |
| `GET /v1/positions`, `/v1/holdings`, `/v1/funds` | `portfolio:read` | Read positions matched with the broker, T+1 holdings, and broker margin plus the worst-case amount set aside. |
| `POST /v1/charges/preview` | `charges:read` | See the charges of an order and its break-even price, with nothing sent to the broker. It needs the [fee tables](/markets/install/#fee-tables). |
| `GET /v1/limits` | `limits:read` | Read the active `limits.json`, `limits_version`, `limits_hash` and today's counters. |
| `GET /v1/stop` and `POST /v1/stop` | `limits:read`, `stop:engage` | See the stop switches, or turn on `no_new_risk` or `cancel_all` for one strategy. It cannot turn trading back on. |
| `GET /v1/record/head` | `record:read` | Read the latest line number of the record, `head_hash`, the last checkpoint number and `signer_pub_key`. |

Every refusal has the same shape:

```json
{
  "refused": {
    "code": "price_band",
    "message": "limit price 265 is 15 from reference price 250, outside the band of 2",
    "limit": "order.price_band",
    "decision_id": "dec_019b8c7d6e5f4a3b2c1d0e9f8a7b6c5d"
  }
}
```

## What your script can do, and what only you can do {#local-keys-vs-human-control-plane}

Your script has a key that lets it trade inside your limits. Changing the limits and turning trading back on is only for you, on your own machine.

A script key **can never**:

- turn a stop switch back off or make it weaker
- turn on `close_positions` or `halted`
- edit `limits.json`
- create or revoke keys
- change another strategy's order or an order that you placed by hand
- change the fixed address settings
- read your broker keys

<details>
<summary>In technical terms: the script keys</summary>

Privilege separation is enforced at the transport layer. Keys are `gm_live_<key_id>_<secret>` or `gm_paper_<key_id>_<secret>`. Each key is:

- Separated by mode: `gm_paper_` cannot touch live accounts, and `gm_live_` cannot touch paper accounts.
- Limited to explicit `allowed_accounts`, `allowed_strategies` and explicit permissions (`orders:write`, `orders:read`, `portfolio:read`, `charges:read`, `limits:read`, `stop:engage`, `record:read`).
- Stored in SQLite only as salted SHA-256 hashes and verified in constant time.

</details>

Your own controls are the commands in your terminal and the console, a page at `http://127.0.0.1:7879/admin`. It opens with `geometer-markets start`, or with `geometer-markets guard --admin-ui`. The console shows how much of each limit is used. It has the stop switches and three helpers:

- **A limits editor.** Change daily loss limits, order limits and price ranges, inside hard upper bounds. Saving writes `limits.json` in one step and adds a signed `limits_change` entry to the record.
- **A checklist before your first live order.** It takes you through the practice with simulated orders, the fixed address check (`address check`), your starting limits and a live test of the stop switch.
- **Help when a broker stops answering** (`OUTCOME_UNKNOWN`). New positions stay locked while you check the order's `G...` tag in your broker's order book. Then the lock is lifted.

See [Four extra checks, and the console](/markets/modules/) for the full console.

<details>
<summary>In technical terms: your controls</summary>

- The controls are `guard-admin.sock` and `127.0.0.1:7879/admin`.
- Local CLI commands (`geometer-markets kill`, `key`, `login`, `address`) connect over a `0600` Unix domain socket inside a `0700` runtime directory, verified via OS peer credentials (`SO_PEERCRED` on Linux, `LOCAL_PEERCRED` on macOS).
- The console is served from the same program, makes no external network requests, and sits behind local sign-in for a person.

</details>

## The stop switch {#the-stop-switch-geometer-markets-kill}

One command (`geometer-markets kill`) stops trading. You choose what it covers: everything (`global`), one `account`, one `strategy` or one `symbol`. You also choose how hard it stops:

| Mode | New positions | Orders that make a position smaller | Orders still open |
| --- | --- | --- | --- |
| `no_new_risk` | Refused | Allowed | Left open |
| `cancel_all` | Refused | Allowed | Cancelled at once |
| `close_positions` | Refused | Sent to close positions | Cancelled, then positions closed |
| `halted` | Refused | Refused | All traffic stopped |

Turn it on, or back off, from your terminal. Only you can turn it back off:

```bash
# Halt new risk across one account
geometer-markets kill --scope account --target default --mode no_new_risk --reason "volatility check"

# Cancel all working orders for a single strategy
geometer-markets kill --scope strategy --account default --target crossover --mode cancel_all --reason "bug detected"

# Re-arm back to normal (human control plane only)
geometer-markets kill --scope account --target default --mode normal --reason "verified"
```

## Orders that did not go through the guard {#outside-orders}

The guard cannot block an order that you place in your broker's web or mobile app, or that another program sends with your raw broker API key. It can see such orders afterwards.

While markets are open, it reads the broker's order book every 5 seconds. It writes each order it does not know into the record as an `outside_order`, counts it against your daily limits and lists it in your evening report. With the option `--outside-order-action` of the `guard` command, it can turn on your stop switch too. See [What Geometer Markets does not do](/markets/what-it-does-not-do/).
