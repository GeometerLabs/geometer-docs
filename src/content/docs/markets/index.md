---
title: "Geometer Markets"
description: "Set limits on what your trading script may send to your broker, and keep a signed record of every order."
sidebar:
  label: Overview
pages: true
---

A trading script can send a wrong order in less than a second. It loops, or somebody typed two zeros too many. Geometer Markets stands between your script and your broker. It compares every order with the limits that you wrote, and refuses the ones that break them.

<a id="why-self-hosted"></a>It runs on your own computer or on your own cloud server. Your broker keys and your money stay with you and your broker. Geometer never holds them.

## Choose what you need {#one-package-four-parts}

You can use one part without the others.

| You want to | Open this page |
| --- | --- |
| Put limits on a script that you already have | [Set order limits](/markets/limits/). If the script uses Kite Connect, you change the address and the key. |
| Give your broker one fixed address | [Get a fixed address](/markets/static-address/) |
| Write a new strategy and test it | [Write a strategy in Python](/markets/strategies/) |
| Let an AI agent place orders | [Connect an AI agent](/markets/ai-agents/) |
| Look harder at a strategy or at its costs | [Four extra checks, and the console](/markets/modules/) |
| Show somebody what happened | [Check a trading record](/markets/verify/) |

## What happens to an order {#order}

1. Your script or your AI agent sends the order to the guard on your own machine.
2. The guard checks your limits, works out the fees and counts how many orders went out in this second.
3. An order that breaks a limit is refused, and your broker never sees it. The other orders leave from your registered address.
4. If the broker does not answer, new positions wait until you have looked. The order is not sent a second time.
5. The order, the answer and the fees are written to a signed record.

After the market closes, one command gives you a page about the day, to read or to print. One stop switch holds back new risk at once, and orders that make a position smaller still go through.

## What it is not {#tools-only-boundary}

Geometer Markets is a tool that runs your own trading logic under your own limits. It is not a Research Analyst, an Investment Adviser or a broker. It gives no trade ideas, sells no strategies and shows no performance figures. The full list is on [What Geometer Markets does not do](/markets/what-it-does-not-do/).

## Prices {#plans-accessible-pricing-and-offline-resilient-licensing}

Testing is free. You pay when you trade live. You can stop any month, and there is no forced autopay.

| Plan | Monthly | What you get |
| --- | --- | --- |
| **Free Core** (`core`) | ₹0 / $0 | Tests on past prices, simulated orders, the guard for simulated orders, the signed record, the evening page and a look at all four extra checks with sample data. |
| **Order Guard, Personal** (`guard`) | ₹199 / $3 | One live broker account, with a hosted fixed address in Mumbai. |
| **Order Guard, Pro** (`guard`) | ₹599 / $9 | Up to five live broker accounts, each with its own limits and stop switch, and the hosted address. |
| **Stress Gauntlet** (`gauntlet`) | ₹99 / $2 | Tests whether a strategy only fits the past. |
| **Drift Monitor** (`monitor`) | ₹99 / $2 | Compares your live results with your tests, and tells you when to stop. |
| **Portfolio Shock Lab** (`scenarios`) | ₹149 / $2 | Shows what a hard day would do to your options. |
| **Execution and Fee Audit** (`tca`) | ₹99 / $2 | Compares the fees that your broker took with the fees that should apply. |
| **All four extra checks** | ₹299 / $5 | The four checks above, together. |
| **Fixed address alone** | ₹99 / $2 | For Free Core on a home computer. It is part of Personal and Pro. |

With a yearly payment you save two months. A live plan warns you 7, 3 and 1 days before it ends, and there are 7 more days after that. It never ends during market hours. When it has ended, you can still make positions smaller, cancel orders, use the stop switch, test and check your records.

## For your technical team {#technical}

Everything is in one program, `geometer-markets`, with a Python package and a Go module. The console opens on `http://127.0.0.1:7879/admin` when you use `geometer-markets start`. The brokers are Zerodha Kite, Upstox, Dhan, Angel One, Fyers, Groww, Noren, XTS and Composite, with NSE and BSE data built in, and a general connection for other markets.

| Part | Commands | What it does |
| --- | --- | --- |
| **Order Guard** | `guard`, `start`, `login`, `kill`, `mcp` | A local proxy on `127.0.0.1:7878`. It holds the daily broker session, applies `limits.json` and the order rate, gives each script its own local key, and stops new openings when a reply is missing (`OUTCOME_UNKNOWN`). |
| **Fixed address** | `address`, `connect` | Sets up a server in Mumbai with a reserved IPv6 address on your own cloud account, binds the broker connection to that address, keeps to the weekly change rule, and uses IPv4 for brokers without IPv6. |
| **Framework** | `backtest`, `paper`, `builder` | One deterministic Go engine that runs the same strategy code on past prices and on simulated orders (`core/paperfill`), over `gm-strategy/1`. A strategy trades live when it sends its orders to the guard. |
| **Record and report** | `report`, `verify` | A hash chain with Ed25519 checkpoints, an evening report as HTML, JSON or PDF (`report --pdf`), and an offline checker that anyone can run. |
| **Extra checks and console** | `modules`, `gauntlet`, `monitor`, `scenarios`, `tca` | Built into the same program, with no extra containers. |

Licences are signed monthly leases (`gl1`) that name the parts you pay for. They are checked offline and belong to a broker account, not to a computer, so you can move from a laptop to a server. You install a licence file with `geometer-markets licence install`.
