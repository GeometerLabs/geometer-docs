---
title: "Quickstart"
description: "Start Commerce on your own computer, connect an AI assistant, and run the 15 built-in tests."
---

:::caution[You cannot download Commerce now]
This page is for version 0.1.0, which we withdrew on 2 January 2027. [The install page](/commerce/install/) says more.
:::

In a few minutes you have Commerce running on your own computer. You set your first rules in the browser, make a test sale and open its record. The test sale does not touch your real store or your stock. All of this is free and needs no licence.

## 1. Install and start

[Install Geometer Commerce](/commerce/install/) first. On macOS or Linux it is one line:

```bash
curl -fsSL https://commerce.geometer.dev/install.sh | sh
```

Then start it:

```bash
geometer-commerce start
```

Your browser opens with a sign-in link that works once. A set-up in five steps follows: **Welcome**, **Terms**, **Choose**, **Connect** and **Finish**. In the last step you run a test sale and get a signed record of it. [Connect your store and set rules](/commerce/setup-wizard/) explains each step.

A rule that you change counts at once. Each change is written to `config.json` and to the signed record.

<details>
<summary>In technical terms</summary>

`geometer-commerce start` makes a local workspace and starts two addresses. The Storefront Bridge listens on `127.0.0.1:8080`, and the Admin Console on `127.0.0.1:8081/console`. The one-time sign-in link is cleared from the browser history when your session starts. All amounts use exact decimals.

</details>

## 2. Connect Claude, Cursor or VS Code

Let an AI assistant shop in your test store. The first command shows the change and writes nothing:

```bash
geometer-commerce connect --dry-run claude
```

The second one makes the change, and keeps the old file as a `.bak` copy. Write `cursor` or `vscode` in place of `claude` for another program, or `print` to copy the settings yourself.

```bash
geometer-commerce connect claude
```

Restart the assistant, and ask it to find a shirt in your store. The assistant gets the shop front only. It never gets the address or the token of your admin page.

## 3. Run the 15 built-in tests {#3-run-all-15-built-in-crash-tests}

The tests do what goes wrong in a real store. Two people buy the last item, somebody combines coupons, an AI fills its cart with all your stock, or the message about a payment gets lost.

```bash
geometer-commerce simulate
```

## 4. Show your products to AI, and go live {#4-export-live-product-feeds--deploy}

This command writes your products to a file that AI shopping services read (an ACP product feed). It takes them from the store that you connected.

```bash
geometer-commerce feed --format jsonl.gz --out acp-feed.jsonl.gz
```

For real sales, Commerce runs on your own server and needs a [licence](/commerce/install/#licence). Install it on the server in the same way, and copy your workspace folder `.geometer-commerce` to it. The folder holds your keys, so copy it over SSH. Then start it there:

```bash
geometer-commerce licence install ./commerce-licence.gl1
geometer-commerce serve
```

The shop front listens on port 8080 and your admin page on port 8081. Both answer only on the server itself. Point your web server, with HTTPS, at port 8080 and at no other port. To open the admin page from your own computer, run this there:

```bash
ssh -L 8081:127.0.0.1:8081 you@your-server
```

Then open `http://127.0.0.1:8081/console` in your browser, and sign in with the token from the file `operator-token` in the workspace folder.

<details>
<summary>In technical terms</summary>

- Port 8080 answers `/.well-known/ucp`, `/ucp/v1/*`, `/acp/v1/*`, `/mcp`, `/feeds/*`, `/webhooks/*` and `/healthz`. Every other address gives a 404, also `/admin/*` and `/console`.
- The admin address refuses to start on anything but the server itself. `--admin-addr` changes its port.
- With Caddy as the web server, the whole setting is `commerce.yourstore.example { reverse_proxy 127.0.0.1:8080 }`.
- `geometer-commerce kill` stops every AI checkout from the command line, and `geometer-commerce kill --mode disarmed` allows them again.

</details>
