---
title: "Connect your broker"
description: "Which Indian brokers work, how the daily login goes, and where your broker keys are kept."
---

You use your own account and your own API app at your broker. Geometer Markets connects to the broker directly from your computer or server. Your broker keys and the daily login stay there, and Geometer never sees them.

## Which brokers work {#supported-brokers-and-ipv6-status}

Find your broker in the table. "Drop-in route" means a script written for that broker can point at the guard. "IPv6 status" matters when you set up your fixed address.

| Broker | Orders and account supported | Drop-in route | IPv6 status | Notes |
| --- | --- | --- | --- | --- |
| **Zerodha (Kite Connect)** | Yes (plus Kite Ticker stream and history) | `/kite/...` | IPv6 endpoint (confirm with `address check`) | Register your fixed address in the Kite developer console. Reading market data works from any address. |
| **Upstox** | Yes | Planned | IPv6 endpoint (confirm with `address check`) | Uses the standard `/v1/...` Geometer Order API today. |
| **Dhan (DhanHQ v2)** | Yes | `/v1/...` | IPv6 endpoint (confirm with `address check`) | `api.dhan.co/v2` adapter with `access-token` sign-in and `correlationId` short order tags. |
| **Angel One (SmartAPI)** | Yes | `/v1/...` | IPv6 endpoint (confirm with `address check`) | `apiconnect.angelone.in` SmartAPI REST adapter that matches orders by `ordertag`. |
| **Composite Edge** | Yes | `/v1/...` | IPv6 per Symphony XTS gateway (confirm with `address check`) | Runs on Symphony XTS endpoints. |
| **Symphony XTS** | Yes | `/v1/...` | Depends on member broker gateway (confirm with `address check`) | Set your member broker's XTS base URL. |
| **Noren** | Yes | `/v1/...` | Depends on member broker gateway (confirm with `address check`) | An order system used by several brokers (such as Shoonya and Flattrade), set with `NOREN_BASE_URL`. |
| **Fyers** | Yes | `/v1/...` | **IPv4 only** | `api.fyers.in` and `api-t1.fyers.in` publish no `AAAA` record. `address create` sets up a fixed IPv4 address by itself. |
| **Groww** | Yes | `/v1/...` | IPv6 endpoint (confirm with `address check`) | Uses the standard `/v1/...` Geometer Order API. |

After you paste your fixed address into your broker's developer console, always run `geometer-markets address check --broker <name>`. It tests with the broker itself that your address is accepted, before you trade live. See [Get a fixed address](/markets/static-address/).

## Sign in to your broker each morning {#daily-login-geometer-markets-login}

Indian exchange rules end every API trading session daily. So the account holder signs in again each trading morning, with one command (`geometer-markets login`).

### On your own computer {#standard-localhost-callback}

Run this on your desktop, or on your laptop if it is connected to your server:

```bash
geometer-markets login zerodha
```

Your browser opens your broker's official login page. You sign in there. The guard receives the day's permission and writes the sign-in into your record.

<details>
<summary>In technical terms</summary>

The CLI:

1. Starts a temporary single-request listener bound only to `127.0.0.1:<port>/callback` with a 128-bit random OAuth `state` nonce.
2. Prints and opens your broker's official login URL in your browser.
3. Exchanges the one-time authorization token locally using your stored `api_secret`, closes the temporary listener immediately, and appends a `session_event(login)` entry to your signed record.

</details>

### On a server with no screen {#manual-paste-back-headless-servers-or-strict-redirect-urls}

Use this (`--manual`) if the guard runs on a Mumbai server, or if your broker does not accept a `127.0.0.1` return address.

```bash
geometer-markets login zerodha --manual
```

The program prints the login link. You open it in your browser, sign in, and paste the address (or token) that you land on back into the terminal. The pasted token is never written to shell logs or record files.

Some brokers, such as XTS or Noren set-ups, ask you to type your details. You type them when the terminal asks, and never as part of the command.

## Where your broker keys are kept {#encrypted-secret-storage}

Your broker keys, the day's access token, the key that signs your record and any email password stay locked on your own machine. They are never written as plain text into settings files, the database, logs, reports or the signed record.

- **On a desktop computer** (macOS, Linux desktop, Windows) they are kept in the system's own password store.
- **On a Linux server with no screen** they are kept in an encrypted file that only the guard's own user can read.

<details>
<summary>In technical terms</summary>

The secrets are broker `api_key`, `api_secret`, daily `access_token`, the Ed25519 signing private key, and the optional SMTP password.

- **Desktop:** the native keychain (macOS Keychain, Linux Secret Service, Windows Credential Manager) under service `geometer-markets`.
- **Headless Linux server:** `<data_dir>/secrets.enc` (`0600` file permissions inside a `0700` directory, owned by the `geometer-markets` service user), encrypted with **AES-256-GCM** using a fresh 96-bit nonce per write. The master key is derived from your passphrase with **Argon2id** (or supplied via a `0400` service keyfile / `systemd` encrypted credential for unattended reboots). The guard refuses to start if `secrets.enc` is group- or world-readable.

</details>

## The guard signs you out every afternoon {#mandatory-daily-logout-1600-ist}

The NSE and BSE regular market closes at `15:30 IST`. At **`16:00 IST`** the guard ends every live broker session by itself. You can set this time between `15:35 IST` and `23:59 IST`. You cannot turn it off in live mode.

1. It tells the broker to end the session, where the broker supports this (such as `DELETE /session/token` on Kite).
2. It erases the day's `access_token` from memory and from the locked storage.
3. It writes `session_event(logout_daily)` into your signed record.
4. It marks the account `logged_out`. Any further order is refused with HTTP `503` (`code: "session_expired"`).

You can also sign out at any time with `geometer-markets login <broker> --logout`.

## Morning reminders {#pre-market-morning-reminders}

The guard knows the NSE and BSE trading calendar, so it can remind you to sign in.

- On each trading day, if you have not signed in yet, it sends a reminder at **`08:30 IST`** with the exact `geometer-markets login <broker>` command. That is before the `09:00 IST` pre-open and the `09:15 IST` open.
- If you still have not signed in at **`09:00 IST`**, it sends a second one.
- On weekends and exchange holidays it sends none.

If a broker ends your session early during the day (`401` or a token error), the guard forgets the session at once, writes `session_event(expired)`, refuses new orders (`session_expired`) and alerts you.

## How orders are matched with your record {#order-tags-and-outside-order-tracking}

Every order from the guard carries a short tag that starts with `G`, within the broker's limit of 20 characters. This lets your record and the broker's order book be matched exactly. The names of your strategies stay in your own record and are not sent to the broker.

An order in the broker's book that the guard did not place is marked as an **outside order**. It counts against your limits in `limits.json` and is listed in your evening report.

## How many broker accounts each plan allows {#account-limits-by-plan}

- **Free:** simulated orders and tests on past prices (`0` live broker accounts).
- **Personal:** `1` live broker account.
- **Pro:** up to `5` live broker accounts (for family accounts or several brokers), with a `limits.json` for each account and year-end exports.
