---
title: "What Geometer Markets does not do"
description: "It is a tool, and not a broker or an adviser. See also what the Order Guard cannot stop."
---

Geometer Markets is a tool that runs on your own computer or server. It keeps to your limits, uses your address, runs your code and records what you did. This page says what it does not do, so that you know where your own responsibility starts.

## 1. It is a tool, not a broker or an adviser {#1-tools-only-boundary-sebi-ra-and-ia-scope}

Geometer Markets sells software. It is **not** a SEBI-registered Research Analyst (RA), Investment Adviser (IA), stock broker, sub-broker or portfolio manager.

- **It does not tell you what to trade.** Nothing in the program, the command line, the website, the documentation, the evening reports or the MCP tools tells you what security to buy, sell or hold, or when to enter or leave a market. No strategies are sold.
- **The examples are open code.** Every bundled example is full source code (Apache-2.0) that you read, edit and run yourself. They use only general index ETFs, index derivatives or made-up symbols, never individual company stocks. There is no ranked strategy gallery or leaderboard.
- **No performance claims.** Geometer Markets publishes zero historical yield figures, win rates, curves from tests on past prices or P&L showcases on its website, documentation or repository. Your private evening report shows only your own trades, to you, on your machine.
- **No position sizes made for you.** During `geometer-markets init`, the wizard shows the same fixed default numbers to everybody. You have to review and confirm them before it writes `limits.json`. The software never works out position sizes or loss budgets from your money.
- **The AI tools give no trade guidance.** The MCP server (`geometer-markets mcp`) helps only with set-up, `limits.json` fields, guard operations and orders that you state yourself. It refuses questions asking for stock picks, option strikes, trade direction, choice of strategy or position size, in English, Hindi and Malayalam.
- **No market data is passed on.** Geometer Markets does not sell or bundle real past prices of named securities. The examples come only with made-up price series. Real tests use past prices exported from your own broker account or local files that you provide.
- **No pooled money and no orders placed for you.** Geometer never holds your broker credentials, never places or decides an order for you, and never hosts your strategies.
- **No partnerships with sellers of trade picks.** Geometer Markets runs no affiliate programs, sponsorships or editorial work with unregistered finfluencers or trade-pick sellers.

## 2. What the guard cannot stop {#2-operational-limits-of-the-order-guard}

A guard that claims to stop more than it can gives a false sense of security. These four limits apply to every installation that you run yourself.

### Orders placed outside the guard are seen and counted, not blocked {#outside-orders-are-flagged-and-counted-not-blocked}

The guard cannot stop or block an order that you place in your broker's web or mobile app, that another script places with your raw broker API credentials, or that a GTT or scheduled trigger at the broker creates outside the guard.

What the guard does about it:

- While Indian markets are open, it reads your broker's order book every **5 seconds**.
- An order with no matching guard record and `G` tag is written at once as an `outside_order` entry in your signed record.
- Outside orders, and the positions and P&L that come from them, are **counted against your limits in `limits.json`** (daily loss, position size, option worst-case loss, daily trade count). So scripts behind the guard cannot pile more risk on top of your own trades.
- You can set the guard to turn on your account stop switch by itself when an outside order appears.
- Every outside order has its own section in your evening report.

### Orders inside your limits go through {#valid-orders-inside-your-limits-pass-through}

The guard checks rules that can be measured: order rate, size, value, price range, allowed symbols, products and segments, options worst-case budget, margin estimate, daily loss limit, trade count limit, pause after losing trades and charges share. It does not judge where the market will go or whether a strategy is good. If your script sends an order that meets every rule in `limits.json`, the guard lets it through.

### Someone who controls your computer controls the guard {#a-compromised-host-breaks-local-enforcement}

Suppose an attacker gets root access, or access as the service user, to the laptop or cloud server that runs `geometer-markets guard`. They can stop the guard, read its memory (including today's unlocked broker token), change the program files or delete files.

Protecting that computer is the owner's responsibility. Some measures reduce the damage, but do not remove it:

- secrets are stored encrypted
- script keys are kept apart from broker credentials and cannot gain more rights over HTTP
- the self-hosted Google Cloud set-up disables public SSH in favour of IAP
- evening reports kept off the server, and OpenTimestamps time stamps, show it if past days were deleted or rolled back

### Broker, exchange and network failures {#broker-exchange-and-network-outages}

The guard cannot prevent a broker's API from failing, an exchange trading halt or a lost network connection. It cannot force a broker that does not answer to close an open position.

When a broker stops answering in the middle of an order, the guard blocks new positions (`outcome_unknown`) until it has found the order's state by its tag. This stops the same exposure from being opened twice. During a failure you can always close positions by hand in your broker's official web or mobile app.

## 3. A plan that ends never stops you from reducing risk {#3-licensing-never-blocks-risk-reduction}

This applies to paid live plans and the add-on modules (`gauntlet`, `monitor`, `scenarios`, `tca`). See [Four extra checks, and the console](/markets/modules/).

- A plan never ends during the day while Indian markets are open (before `15:30 IST` or the venue close).
- Even after it has ended, or while the renewal server is down, the guard **never** blocks orders that reduce risk (`reduce_only`), cancellations, the stop switch (`geometer-markets kill`), writing the signed record, offline `geometer-markets verify`, `paper` mode or `backtest` mode.
