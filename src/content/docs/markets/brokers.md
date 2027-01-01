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
| **Noren** | Yes | `/v1/...` | Depends on member broker gateway (confirm with `address check`) | An order system used by several brokers (such as Shoonya and Flattrade), set with `NOREN_BASE_URL`. It has no login page in the browser, so write to hello@geometer.dev before you plan to use it. |
| **Fyers** | Yes | `/v1/...` | **IPv4 only** | `api.fyers.in` and `api-t1.fyers.in` publish no `AAAA` record. `address create` sets up a fixed IPv4 address by itself. |
| **Groww** | Yes | `/v1/...` | IPv6 endpoint (confirm with `address check`) | Uses the standard `/v1/...` Geometer Order API. |

After you paste your fixed address into your broker's developer console, always run `geometer-markets address check --probe --broker <name>`. It tests with the broker itself that your address is accepted, before you trade live. See [Get a fixed address](/markets/static-address/).

## Sign in to your broker each morning {#daily-login-geometer-markets-login}

Indian exchange rules end every API trading session daily. So the account holder signs in again each trading morning, with one command (`geometer-markets login`).

Before the first time, save the API key and the secret of your broker app. The program asks for both in the terminal, and does not show what you type:

```bash
geometer-markets login --save-credentials zerodha
```

### On your own computer {#standard-localhost-callback}

Enter `http://127.0.0.1:7880/callback` once as the redirect address of your app, in your broker's developer console. Then run this each morning:

```bash
geometer-markets login --port 7880 zerodha
```

The program prints the address of your broker's official login page. Open it in your browser and sign in there. Your browser then comes back to your own computer, and the guard has the permission for the day.

<details>
<summary>In technical terms</summary>

The CLI:

1. Starts a temporary listener bound only to `127.0.0.1:7880/callback`, with a 128-bit random OAuth `state` nonce.
2. Prints your broker's official login URL and waits three minutes for the redirect.
3. Exchanges the one-time authorization token locally using your stored `api_secret`, closes the listener, and appends a `session_event(login)` entry to your signed record.

</details>

### On a server with no screen {#manual-paste-back-headless-servers-or-strict-redirect-urls}

Use this if the guard runs on a server in Mumbai, or if your broker does not accept a `127.0.0.1` return address.

```bash
geometer-markets login zerodha
```

The program prints the login link. Open it in any browser, sign in, and copy the full address of the page that you land on. Paste it into the terminal. The token in it is never written to shell logs or record files.

## Where your broker keys are kept {#encrypted-secret-storage}

Your broker keys, the day's access token and the key that signs your record are kept in one encrypted file on your own machine (`vault.enc`). They are never written as plain text into settings files, the database, logs, reports or the signed record.

The file is opened with a second file, `vault.key`, that only your own user can read. The guard does not start if somebody else can read one of the two. If you prefer a passphrase, set it when you make the folder, with `geometer-markets init --passphrase <your passphrase>`.

<details>
<summary>In technical terms</summary>

The secrets are the broker `api_key`, `api_secret` and daily `access_token`, and the Ed25519 signing private key. `vault.enc` (`0600`, inside a `0700` directory) is encrypted with **AES-256-GCM** and a fresh 96-bit nonce per write. The master key is the 32 random bytes in `vault.key`, or is derived from your passphrase with **Argon2id**. Later commands take the passphrase from `--passphrase` or from `GEOMETER_VAULT_PASSPHRASE`.

</details>

## The guard signs you out every afternoon {#mandatory-daily-logout-1600-ist}

The NSE and BSE regular market closes at `15:30 IST`. At **`16:00 IST`** the guard ends every live broker session by itself. You cannot turn this off in live mode.

1. It tells the broker to end the session, where the broker supports this (such as `DELETE /session/token` on Kite).
2. It erases the day's `access_token` from memory and from the locked storage.
3. It writes `session_event(logout_daily)` into your signed record.
4. It marks the account `logged_out`. Any further order is refused with HTTP `503` (`code: "session_expired"`).

You can also sign out at any time:

```bash
geometer-markets logout --broker zerodha
```

## Sign in before the market opens {#pre-market-morning-reminders}

The pre-open starts at `09:00 IST` and the market opens at `09:15 IST`. Put a reminder for your sign-in into your calendar. Until you have signed in, every live order is refused with `session_expired`.

If a broker ends your session early during the day, the guard refuses new orders with the same code. Sign in again and go on.

## Start live trading {#start-live}

Do this when your script works with simulated orders, and begin with small limits. The guard starts for live orders only when it has a [fixed address](/markets/static-address/) and a sign-in for the day. Live orders also need a [monthly plan](/markets/install/#licence).

```bash
geometer-markets guard --mode live --broker zerodha
```

The guard keeps running in this terminal. In a second one, make a key for live orders and give it to your script:

```bash
geometer-markets key create --name my-script --mode live --strategy my-strategy
```

## How orders are matched with your record {#order-tags-and-outside-order-tracking}

Every order from the guard carries a short tag that starts with `G`, within the broker's limit of 20 characters. This lets your record and the broker's order book be matched exactly. The names of your strategies stay in your own record and are not sent to the broker.

An order in the broker's book that the guard did not place is marked as an **outside order**. It counts against your limits in `limits.json` and is listed in your evening report.

## How many broker accounts each plan allows {#account-limits-by-plan}

- **Free:** simulated orders and tests on past prices (`0` live broker accounts).
- **Personal:** `1` live broker account.
- **Pro:** up to `5` live broker accounts (for family accounts or several brokers), with a `limits.json` for each account and year-end exports.
