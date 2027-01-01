---
title: "Get a fixed address"
description: "Indian brokers accept orders from a script only from an address that you registered with them. Get one, and keep it."
---

From 1 April 2026, an Indian broker accepts orders from a script only from an internet address that you registered with that broker. You may change this address **once in a calendar week**. A home connection often gets a new address, so most people need a fixed one.

Geometer Markets sets up such an address in your own cloud account or on your own Linux server. It sends every order from that address, and sends nothing when the address is missing. It also stops you from changing the address twice in one week.

If you do not want a server of your own, the paid plans include an address in Mumbai that Geometer hosts. See [what each plan costs](/markets/modules/#accessible-modular-pricing-summary).

## What happens if the address is missing {#direct-socket-binding-fail-closed-no-local-proxy}

The order is not sent. The guard never switches to some other address by itself. Every order in your record also shows which address it left from. Requests that only read data, such as quotes and past candles, need no registered address.

<details>
<summary>In technical terms</summary>

When self-hosted, the Order Guard does **not** run a local proxy daemon such as Squid. Instead, each broker account uses a dedicated HTTP transport whose dialer sets `LocalAddr` directly to your configured static IP:

- IPv6 static addresses dial only over `tcp6`.
- IPv4 static addresses dial only over `tcp4`.
- **Fail-closed:** if the configured static IP is missing from the host's network interfaces or cannot bind, order requests fail immediately with `egress_bind_failed`. The guard never falls back silently to an ephemeral interface address.
- **Recorded on every order:** every `order` entry in your signed hash chain stores the exact `source_ip` bound on the socket.
- Read-only market data routes (quotes, instruments, historical candles) do not require static IP registration at brokers.

</details>

## Choice 1: make a server in Mumbai on Google Cloud {#option-1-provision-a-mumbai-vm-on-google-cloud}

One command sets up a small server for trading in your own Google Cloud project, in Mumbai (`asia-south1`). You need the `gcloud` command installed and signed in to your project.

```bash
geometer-markets address create --gcp --project my-trading-project
```

When it finishes, it prints your new fixed IPv6 address. You paste that address into the fixed address field in your broker's developer console yourself. Geometer never asks for your broker password. Add `--dry-run` to read every step first, without making anything.

The address is reserved for you. If you build the server again, it stays the same, so you do not use up your one change of the week.

<details>
<summary>In technical terms</summary>

What `address create --gcp` sets up in **your own** Google Cloud project:

1. A dual-stack VPC subnet in `asia-south1` with external IPv6 enabled.
2. A **reserved static external IPv6 address**, kept independent of the VM lifecycle.
3. A minimal compute VM sized for the Order Guard, with the name `geometer-markets-guard`.
4. Firewall rules allowing **zero public ingress** to the guard port (`7878`). SSH management and loopback tunneling are allowed only through Google Cloud Identity-Aware Proxy (IAP).
5. A hardened `systemd` service for the guard, under a dedicated non-root user. It starts when you have put the program on the server.

</details>

### Put the guard on the new server {#guard-on-the-server}

The server has no open door to the internet, so you copy the program to it from your own computer. Download the archive for Linux, x86_64, from the [install page](/markets/install/#manual) and unpack it. Get the [fee tables](/markets/install/#fee-tables) too. Then copy both:

```bash
gcloud compute scp --recurse --tunnel-through-iap \
  --project my-trading-project --zone asia-south1-a \
  geometer-markets-0.1.0-linux-x86_64/geometer-markets \
  ~/geometer-packs/packs/markets/refdata \
  geometer-markets-guard:
```

Sign in to the server:

```bash
gcloud compute ssh geometer-markets-guard --tunnel-through-iap \
  --project my-trading-project --zone asia-south1-a
```

On the server, install the program, answer the four questions, save your fixed address and start the guard:

```bash
sudo install -m 0755 geometer-markets /usr/local/bin/
sudo cp -r refdata /var/lib/geometer-markets/
sudo chown -R geometer-markets: /var/lib/geometer-markets/refdata
sudo -u geometer-markets geometer-markets init --data-dir /var/lib/geometer-markets
sudo -u geometer-markets geometer-markets address use --data-dir /var/lib/geometer-markets <your fixed address>
sudo -u geometer-markets cp /var/lib/geometer-markets/config.json /etc/geometer-markets/
sudo systemctl enable --now geometer-markets
```

The guard starts with simulated orders. On this server, every later command needs `sudo -u geometer-markets` in front and `--data-dir /var/lib/geometer-markets` as an option. For live orders, set `"mode": "live"` and the name of your broker in `/etc/geometer-markets/config.json`, [sign in to the broker](/markets/brokers/#daily-login-geometer-markets-login) and run `sudo systemctl restart geometer-markets`.

## Choice 2: use a Linux server that you already have {#option-2-use-an-existing-linux-server}

If your server already has a fixed IPv6 or IPv4 address, tell the guard to use it:

```bash
geometer-markets address use --verify-local 2400:1a00:b010::42
```

The command first checks that the address really is on this server. Then it saves the address and writes an `address_change` entry into your signed record. Stop the guard before you run it, so that the entry can be written.

## Choice 3: send only your orders through the address {#option-3-domain-locked-local-https-connect-tunnel-address-proxy}

Use this if your script (Python, Node or `curl`) already talks to a broker's own library. A small forwarder on your machine (`address proxy`) sends your order requests (`place`, `modify`, `cancel`) out from your registered address. Quotes, past candles and live price streams (WebSockets) can stay direct.

```bash
# See the address that it uses and the brokers that it may reach
geometer-markets address proxy --dry-run --ip 2400:1a00:b010::42

# Start the forwarder on your own machine
geometer-markets address proxy \
  --listen 127.0.0.1:7881 \
  --ip 2400:1a00:b010::42

# Send only the orders through it
HTTPS_PROXY=http://127.0.0.1:7881 python3 place_order.py
```

The forwarder only connects to broker addresses on its list, and it cannot read what passes through it. The list comes with the [fee tables](/markets/install/#fee-tables). To add another broker, name its server with `--allow-host`.

<details>
<summary>In technical terms</summary>

This is a built-in pure-Go HTTPS `CONNECT` tunnel.

- **Strict allowlist:** only `CONNECT` tunnels to port `443` on verified broker API hostnames from `refdata/brokers/*.json` (or an explicit `--allow-host`) are permitted. Every other method, host or port fails closed with `403` / `405`.
- **Zero TLS inspection:** the proxy checks only the destination host before relaying encrypted bytes end-to-end. It never decrypts broker tokens, order payloads or replies.

</details>

## Reach your server from your laptop {#connect-from-your-laptop-via-iap--ssh-tunnel}

The guard on your Mumbai server has no door open to the internet. You reach it through a private, signed-in connection:

```bash
geometer-markets connect --provider gcp --project my-trading-project
```

Your script or AI tool then talks to `http://127.0.0.1:7878` as if the guard were on your laptop. Every live order still leaves from your server's fixed IPv6 address. Keep the port number 7878 on your laptop, because the guard refuses requests that come in through another one.

For a server that is not at Google, use SSH: `geometer-markets connect --provider ssh --host <address of the server> --user <your user name>`.

<details>
<summary>In technical terms</summary>

The Order Guard listens only on `127.0.0.1:7878` on your Mumbai VM with no public port open. The command forwards your local `127.0.0.1:7878` to the VM's `127.0.0.1:7878` over IAP SSH.

</details>

## You can change the address once a week {#the-weekly-change-rule-mondaysunday-ist}

Indian exchanges allow at most one change of the fixed address in a calendar week. The week runs from Monday `00:00:00 IST` to Sunday `23:59:59 IST`. The program helps you not to lock yourself out in the middle of a week:

- `geometer-markets address status` shows the address that you use now, and when you set it.
- If you already changed the address this week, `address use` refuses a second change and tells you the rule.
- If you really need one, for instance you fixed a typing mistake before you pasted the earlier address into your broker console, pass `--i-understand-the-broker-may-refuse`. The record then says `override_used: true`.

<details>
<summary>In technical terms</summary>

Every address activation or change is recorded in local SQLite (`address_history`) with its IST timestamp and ISO week (`YYYY-Www`), and appended as an `address_change` entry in your signed chain.

</details>

## Brokers that need the older kind of address (IPv4) {#ipv4-fallback-for-brokers-without-ipv6-such-as-fyers}

Not every Indian broker accepts orders over IPv6. For example, `api.fyers.in` and `api-t1.fyers.in` are IPv4 only, because they publish no IPv6 (`AAAA`) DNS record.

The program knows this for each broker. Name your broker when you make the server:

```bash
geometer-markets address create --gcp --project my-trading-project --broker fyers
```

- It then also reserves a fixed **IPv4** address.
- It says why, and notes that cloud providers charge a recurring fee for fixed IPv4 addresses.
- Orders go out only over `tcp4` from that address.

The broker table in [Connect your broker](/markets/brokers/) shows the IPv6 status of each broker.

## Check your address before you trade live {#verify-your-address-before-live-trading-address-check}

Run `address check` in two steps before you place any real order. The first checks which address the world sees. The second checks that your broker accepts it.

```bash
# Step 1: which address does the world see?
geometer-markets address check

# Step 2: does your broker accept it?
geometer-markets address check --probe --broker zerodha
```

1. **Step 1:** it connects to a service that reports your address and confirms that it is exactly your fixed one.
2. **Step 2:** it shows you a test order and sends it only when you answer yes. The order is for 1 unit of a heavily traded index ETF, at a price below the lowest price allowed for the day, so the exchange should reject it. If the broker rejects the price, your address is accepted. If the broker rejects the address, it is not registered. If a broker ever accepts the test order, the guard cancels it at once and marks this test as not fit to use for that broker.

Step 2 needs the [fee tables](/markets/install/#fee-tables) and your broker sign-in for the day. Its result is written into your signed record.

<details>
<summary>In technical terms</summary>

1. **Stage 1 (egress check):** connects through the exact bound HTTP transport to an IP-echo service, confirms the observed remote IP matches your configured static IP byte-for-byte, and verifies that a mismatched IP family fails closed.
2. **Stage 2 (broker acceptance probe):** submits a 1-unit limit buy on a liquid index ETF at a price below the day's lower circuit band. Because order placement is gated on the static IP before price validation, an unregistered IP produces a broker IP rejection, whereas an accepted IP produces a price-band rejection. The probe outcome is logged in your signed `address_change` entry.

</details>
