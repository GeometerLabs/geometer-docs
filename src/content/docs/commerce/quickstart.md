---
title: "Quickstart"
description: "Start Geometer commerce in one command, open the Simple Mode Console, connect Claude/Cursor/VS Code, and run all 15 deterministic AI shopper crash tests."
---

Go from zero to a running AI storefront sidecar, guided browser console, bounded MCP connection, and offline-verified receipt in a few minutes.

## 1. Start in one command

Run `geometer-commerce start` to auto-initialize a safe local workspace, launch the Storefront Bridge (`127.0.0.1:8080`) + embedded Admin Console (`127.0.0.1:8081/console`), and open your browser already signed in via a single-use 60-second `#launch=` fragment handshake (wiped immediately from browser history and exchanged for an `HttpOnly; SameSite=Strict` session cookie + CSRF token; `?token=` query strings are strictly rejected with `400 Bad Request`):

```bash
geometer-commerce start
```

The Console walks through a **5-step Setup Wizard** (**Welcome**, **Terms** recorded in the Ed25519 ledger via `RecordPolicyChange`, **Choose**, **Connect**, and **Finish** with a live First Simulated AI Sale + Signed Receipt) in **Simple mode** by default. Every edit is converted with exact base-10 decimal math into integer minor units and basis points, saved atomically to `config.json`, hot-reloaded into the Guard, and signed in the audit ledger.

To build standalone cross-platform release binaries (`geometer-commerce`, `commerce-verify`, `commerce-lint`, `commerce-verify.wasm`, `LICENSE-TERMS.txt`, and `SHA256SUMS`) offline:

```bash
make release
```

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
