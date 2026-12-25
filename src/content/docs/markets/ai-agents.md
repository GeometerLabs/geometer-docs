---
title: "Connect an AI agent"
description: "The agent trades through the Order Guard. It cannot see your broker keys, change your limits or switch trading back on."
---

An AI agent can make mistakes that a normal script does not make. It repeats itself, buys when it should sell, reads a lot size wrong, or follows an instruction that somebody hid in a text. A limit that you write into its prompt does not stop that. The limit has to be **outside** the agent.

So the agent talks to the [Order Guard](/markets/limits/) and not to your broker. It never sees your broker keys, it cannot change your limits, and it cannot switch trading back on after a stop. The connection is a local MCP (Model Context Protocol) server, `geometer-markets mcp`. MCP is a common way for AI tools to use other programs.

## Let a coding assistant connect your script {#coding-agent-playbook-init---skill-and-skillsmd}

You can ask an AI coding assistant (**Claude Code, Cursor, Codex, Windsurf, Cline or Antigravity**) to connect a script that you already have to Geometer Markets. Give it a short instruction file (a playbook, `skills.md`). Make one with `init --skill`, as below, or point your assistant at `https://markets.geometer.dev/skills.md`.

```bash
# Write a tools-only coding agent playbook into your workspace
geometer-markets init --skill --broker dhan
```

The file tells the assistant to:

- test with simulated orders (`--mode paper`) first
- send order requests through the guard on `127.0.0.1:7878` (or through `address proxy` on `127.0.0.1:7881`), and keep market data direct
- give every order its own `client_order_id`
- never send an order again by itself when the outcome is not known (`OUTCOME_UNKNOWN`)
- leave all limits to you

## Connect your AI tool {#how-the-mcp-server-connects}

One command makes a limited key for simulated orders (or for live, with `--mode live`) and adds the connection to your AI tool's settings. The old settings are kept as a `.bak` copy. This works for Claude Desktop, Cursor, VS Code and Codex.

```bash
geometer-markets connect claude --dry-run
geometer-markets connect claude    # or: cursor | vscode | codex | print
```

You can also do it by hand. Start the guard, make a separate key for your agent, and point your MCP client at `geometer-markets mcp`:

```bash
# Issue a dedicated key for the agent (paper first)
geometer-markets key create \
  --name claude-paper-agent \
  --mode paper \
  --account default \
  --strategy ai-agent \
  --limits ai-tight-limits

# Run the MCP server over stdio talking only to the local Order Guard
GEOMETER_GUARD_KEY="gm_paper_..." geometer-markets mcp --guard http://127.0.0.1:7878
```

Every order from the agent goes through the same checks and into the same signed record as an order from any script.

<details>
<summary>In technical terms</summary>

`geometer-markets key create` talks over `guard-admin.sock`. Every order action from the MCP server goes through the exact same `/v1/*` API, order-rate limiter, margin estimate, worst-case options check, unknown-outcome gate and signed record.

</details>

## What the agent can do {#available-mcp-tools}

The agent gets eight tools. It can look, try an order, place or cancel its own orders and stop its own strategy. It cannot change a limit.

| Tool | Permission | What it does |
| --- | --- | --- |
| `preview_order` | Look only, a trial run | Works out itemised India charges (brokerage, STT, exchange fee, SEBI fee, stamp duty, GST) and runs the limit check, with no order sent to the broker. |
| `place_order` | `orders:write` | Places an order that states `symbol`, `side`, `quantity`, `order_type`, `product` and `client_order_id` (and `price` or `trigger_price` where needed). Answers with the guard's approval or refusal (`code`, `message`, `limit`, `decision_id`). |
| `cancel_order` | `orders:write` | Cancels an open order that belongs to this key's `account_id` and `strategy_id`. It cannot touch your own orders or another strategy's orders. |
| `positions` | `portfolio:read` | Reads the account's net and day positions, matched with the broker. |
| `limits` | `limits:read` | Reads `limits.json`, `limits_version`, `limits_hash` and today's counters. It never changes a limit. |
| `stop` | `stop:engage` | Turns a stop on, and cannot turn it off. Only for `scope: "strategy"`, with mode `no_new_risk` or `cancel_all`. |
| `record_head` | `record:read` | Reads the latest line number of the signed record, `head_hash`, the last checkpoint number and `signer_pub_key`. |
| `ask_product_help` | Help texts | Answers plain technical questions about `limits.json` fields, how orders work, stop switches, fixed IPv6 set-up and checking a record offline. |

## Keep the agent's limits small {#tight-limits-and-engage-only-stop-switch}

Treat an AI agent as somebody you do not trust yet. Give it its own narrow set of limits.

1. **Start with simulated orders (`gm_paper_...`).** Test the whole way through before you ever make a live key.
2. **Short allowed lists.** Put only the instruments that the agent needs into `allowed_symbols`, `allowed_products` and `allowed_segments`.
3. **Low limits for one order and for the day.** Set small values for `max_order_qty`, `max_order_value_inr`, `max_daily_loss_inr` and `max_daily_trades`, and `allow_naked_short_options: false`.
4. **A stop that only goes one way.** The agent can pause its own strategy (`no_new_risk` or `cancel_all`) if it notices something odd, and it **must** give a `reason`.

The agent's `stop` tool refuses:

- turning a stop off or making it weaker (back to `normal`)
- the modes `close_positions` and `halted`
- the scopes `account`, `symbol` and `global`

Only a person at the computer can clear a stop or widen `limits.json`, with `geometer-markets kill` over `guard-admin.sock`.

## The agent gets no trade ideas from Geometer {#tools-only-refusal-policy}

Ask the Geometer tool server what to buy and it refuses. This keeps to the [tools-only boundary](/markets/what-it-does-not-do/). It refuses requests that ask:

- which security to buy or sell
- which option strike or expiry to pick
- how large a position to take for a given amount of money
- which trading approach to choose

A refusal comes with a fixed refusal code and names no direction, security or risk size. Ordinary questions, such as *"How do I set `max_daily_loss_inr` in `limits.json`?"*, are answered through `ask_product_help`.

This filter is tested in English, Hindi (Devanagari and Romanized) and Malayalam (Malayalam script and Romanized).

<details>
<summary>In technical terms</summary>

Every text-bearing input field across all eight tools is screened both individually and concatenated, to stop a request from being split across fields.

</details>
