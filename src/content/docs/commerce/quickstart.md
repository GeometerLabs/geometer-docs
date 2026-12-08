---
title: "Quickstart"
description: "Start Geometer commerce in one command, open the Simple Mode Console, connect Claude/Cursor/VS Code, and run all 15 deterministic AI shopper crash tests."
---

Go from zero to a running AI storefront sidecar, guided browser console, bounded MCP connection, and offline-verified receipt in a few minutes.

## 1. Start in one command

Run `geometer-commerce start` to set up a local workspace, launch the Storefront Bridge (`127.0.0.1:8080`) and Admin Console (`127.0.0.1:8081/console`), and open your browser with a one-time sign-in link (cleared from browser history as soon as your session starts):

```bash
geometer-commerce start
```

The Console opens a **5-step Setup Wizard** in **Simple mode** by default: **Welcome**, **Terms** (clearly marked as draft terms pending legal review while in draft, and saved as a signed record), **Choose**, **Connect**, and **Finish**. In the Finish step, the **First Test Sale** runs in an isolated sandbox without touching your real store records or stock, and produces a signed receipt you can verify offline. Every rule edit uses exact decimal math, saves cleanly to `config.json`, applies right away in the Guard, and writes a signed record.

To build standalone cross-platform release binaries (`geometer-commerce`, `commerce-verify`, `commerce-lint`, `commerce-verify.wasm`, `LICENSE-TERMS.txt`, and `SHA256SUMS`) offline:

```bash
make release
```

## 2. Connect Claude, Cursor, or VS Code

Connect a local AI tool to your bounded shopping storefront (with `--dry-run` preview and automatic `.bak` backups) — admin ports and operator tokens are never written into MCP configs:

```bash
geometer-commerce connect claude --dry-run
geometer-commerce connect claude    # or: cursor | vscode | print
```

## 3. Run all 15 built-in crash tests

Test last-unit races, coupon stacking, inventory hoarding bursts, lost payment webhooks, and spending-cap checks before going live:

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
