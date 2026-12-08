---
title: "Quickstart"
description: "Start Geometer commerce in one command, open the Simple Mode Console, connect Claude/Cursor/VS Code, and run all 15 deterministic AI shopper crash tests."
---

Go from zero to a running AI storefront sidecar, guided browser console, bounded MCP connection, and offline-verified receipt in a few minutes.

## 1. Start in one command

Run `geometer-commerce start` to auto-initialize a safe local workspace, launch the Storefront Bridge (`127.0.0.1:8080`) + embedded Admin Console (`127.0.0.1:8081/console`), and open the guided setup in your browser:

```bash
geometer-commerce start
```

The Console opens in **Simple mode** by default (switch between Simple and Technical anytime), so you edit spending caps, approval thresholds, stock pool caps, and minimum margins in everyday currency (`₹`/`$`) and percentages (`20%`). Every edit is converted with exact base-10 decimal math into integer minor units and basis points, saved atomically to `config.json`, hot-reloaded into the Guard, and signed in the audit ledger.

## 2. Connect Claude, Cursor, or VS Code

Wire a local AI client to your bounded shopping MCP storefront with automatic `.bak` backups and `--dry-run` preview — admin ports and operator tokens are strictly refused from MCP configs:

```bash
geometer-commerce connect claude --dry-run
geometer-commerce connect claude    # or: cursor | vscode | print
```

## 3. Run all 15 built-in crash tests

Test last-unit races, coupon stacking, inventory hoarding bursts, lost payment webhooks (`OUTCOME_UNKNOWN`), and mandate ceiling checks deterministically before flipping to live:

```bash
geometer-commerce simulate
```

## 4. Export live product feeds & deploy

Generate an ACP product feed directly from your configured store adapter (`woocommerce`, `shopify`, `medusa`, `resthook`, or `memory`):

```bash
geometer-commerce feed --format jsonl.gz --out acp-feed.jsonl.gz
```

When ready for production, deploy the non-root Docker sidecar behind Caddy (which exposes only public agent routes while keeping `:8081/console` and `/admin/*` on loopback):

```bash
./deploy/deploy.sh my-store "My Store Pvt Ltd"
```
