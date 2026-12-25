---
title: "Quickstart"
description: "Start Commerce on your own computer, connect an AI assistant, and run the 15 built-in tests."
---

In a few minutes you have Commerce running on your own computer. You set your first rules in the browser, make a test sale and open its record. The test sale does not touch your real store or your stock.

## 1. Install and start

[Install Geometer Commerce](/commerce/install/) first. On macOS or Linux it is one line:

```bash
curl -fsSL https://commerce.geometer.dev/install.sh | sh
```

Then start it:

```bash
geometer-commerce start
```

Your browser opens with a sign-in link that works once. A set-up in five steps follows: **Welcome**, **Terms**, **Choose**, **Connect** and **Finish**. In the last step you make the **First Test Sale** and get a signed record of it. [Connect your store and set rules](/commerce/setup-wizard/) explains each step.

A rule that you change counts at once. Each change is written to `config.json` and to the signed record.

<details>
<summary>In technical terms</summary>

`geometer-commerce start` makes a local workspace and starts two addresses. The Storefront Bridge listens on `127.0.0.1:8080`, and the Admin Console on `127.0.0.1:8081/console`. The one-time sign-in link is cleared from the browser history when your session starts. All amounts use exact decimals.

</details>

## 2. Connect Claude, Cursor or VS Code

Let an AI assistant shop in your test store. With `--dry-run` you see the change before it is made, and the old file is kept as a `.bak` copy. The assistant gets the shop front only. It never gets the address or the token of your admin page.

```bash
geometer-commerce connect claude --dry-run
geometer-commerce connect claude    # or: cursor | vscode | print
```

## 3. Run the 15 built-in tests {#3-run-all-15-built-in-crash-tests}

The tests do what goes wrong in a real store. Two people buy the last item, somebody combines coupons, an AI fills its cart with all your stock, or the message about a payment gets lost.

```bash
geometer-commerce simulate
```

## 4. Show your products to AI, and go live {#4-export-live-product-feeds--deploy}

This command writes your products to a file that AI shopping services read (an ACP product feed). It takes them from the store that you connected: `woocommerce`, `shopify`, `medusa`, `resthook` or `memory`.

```bash
geometer-commerce feed --format jsonl.gz --out acp-feed.jsonl.gz
```

When you are ready, put Commerce on your server with Docker. Only the shop front is open to the internet. The console and `/admin/*` stay on the server itself.

```bash
./deploy/deploy.sh my-store "My Store Pvt Ltd"
```
