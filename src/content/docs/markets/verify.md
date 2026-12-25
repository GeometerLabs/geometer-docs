---
title: "Check a trading record"
description: "Every order and every change of a limit is written down and signed. Anyone you choose can check that record."
---

Every order, every answer from the broker, every fill with its fees and every change of a limit is written down on your own machine. The entries are chained together, so a changed or missing line shows up. You, your accountant or somebody who reviews your trading can check the record without trusting Geometer.

The format is `geometer-markets-attest/1`, an append-only hash chain. "Append-only" means that lines are only added at the end.

## A separate record for each account and kind of trading {#one-chain-per-account-and-mode}

Live trading, simulated orders and tests on past prices each get their own record, for each account. So a simulated order can never be slipped into your live record. The record sits in a folder like this:

```text
records/default/live/
├── manifest.json                 # chain header: version, chain_id, account_id, mode, signer_pub_key
├── segments/
│   ├── 2026-04-06.jsonl          # UTC-date-partitioned canonical JSON lines (strict contiguous seq)
│   └── 2026-04-07.jsonl
├── checkpoints.jsonl             # Ed25519-signed checkpoints (daily close, stop switch, limits edit)
└── anchors/
    ├── checkpoint-1.ots          # OpenTimestamps proof for checkpoint_seq 1
    └── checkpoint-2.ots
```

<details>
<summary>In technical terms</summary>

Each `(account_id, mode)` pair (`live`, `paper` or `backtest`) has its own directory under `<data_dir>/records/<account_id>/<mode>/`. The `chain_id` is a domain-separated SHA-256 digest of `account_id` and `mode`, committed into every entry hash.

</details>

### What goes into the record {#what-gets-recorded-9-entry-kinds}

There are nine kinds of entry.

| Kind | What it captures |
| --- | --- |
| `decision` | Every check before an order (`approved` or `refused`), `decision_id`, `limits_version`, `limits_hash`, `refusal_codes`, the order's details and the charges worked out in advance. |
| `order` | Every step at the broker (`sent`, `modified`, `cancelled`, `broker_ack`, `broker_rejected`, `outcome_unknown`, `reconciled`), the guard's tag and the exact address it left from, `source_ip`. |
| `fill` | Every fill (guard order or outside order) with itemised charges (`brokerage`, `stt`, `exchange_txn`, `sebi_fee`, `stamp_duty`, `gst`, `total`), `rate_card_version` and `net_value`. |
| `cash_flow` | Money moving in the account that is not a trade (`deposit`, `withdrawal`, `dividend`, `interest`, `other_charge`, `settlement`). |
| `stop_switch` | Every time a stop is turned on, raised or turned off by a person, with `scope`, `target`, `prev_mode`, `new_mode`, `actor` and `reason`. |
| `limits_change` | Every activation or edit of `limits.json` with `new_limits_version`, `new_limits_hash`, `actor` and `changed_fields`. |
| `session_event` | Broker sign-ins and sign-outs (`login`, `logout_daily`, `logout_manual`, `expired`, `login_failed`). |
| `address_change` | Set-up or change of the fixed address, the week it happened in (IST), whether an override was used, and the result of the broker test. |
| `outside_order` | Orders found in the broker's order book that did not go through the guard, and what was done (`flagged`, `counted_in_limits`, `tripped_stop_switch`). |

Your secrets (broker API secrets, access tokens, local guard keys and private signing keys) never go into any entry.

<details>
<summary>In technical terms</summary>

Every entry uses strict canonical JSON (sorted keys, zero whitespace, exact base-10 decimal strings, no floating-point numbers, no `null`, unknown fields rejected) and is `fsync`ed to disk before an order is dispatched to the broker.

</details>

## The guard signs the record {#ed25519-signed-checkpoints}

From time to time the guard signs everything written so far. This is a checkpoint. A later change to a signed line shows up when the record is checked.

The signing key is made on your computer when you run `geometer-markets init`, and is stored encrypted. Its public half (`signer_pub_key`, 64 characters) is printed at set-up and on every evening report. Keep a copy, so that you can check a record against it later.

The guard writes a checkpoint into `checkpoints.jsonl`:

- by itself at the close of each day (`16:05 IST`), also on quiet days with no entries
- right after every `stop_switch`, `limits_change`, `address_change` or `key_rotation`
- when it shuts down cleanly
- when you ask, with `geometer-markets record checkpoint`

<details>
<summary>In technical terms</summary>

Each checkpoint links to the previous checkpoint's hash, commits to `from_seq`, `to_seq`, `entry_count` and `head_hash`, and is verified with strict RFC 8032 non-malleable Ed25519 checks. A signed key rotation (`reason: "key_rotation"` carrying `next_signer_pub_key`) lets you change signing keys while the chain stays unbroken.

</details>

## Outside time stamps (OpenTimestamps) {#opentimestamps-ots-anchoring}

A public time-stamping service, OpenTimestamps, can record when a checkpoint existed. This gives a date that does not come from your own computer. It is on by default in **`live`** mode (`record.ots_anchor: true`) and off by default in `paper` and `backtest`.

- **Only a fingerprint is sent.** The 32-byte `checkpoint_hash` goes to the public calendar servers. No order details, symbols, P&L figures, account IDs or IP addresses leave your machine.
- **It does not hold up trading.** It runs in the background, so a calendar server that is down does not get in the way.
- `verify` says how far each time stamp has come:
  - `ANCHORED_VERIFIED`: the `.ots` proof leads cleanly from `checkpoint_hash` to a checked Bitcoin block header (`--check-bitcoin` or `--bitcoin-headers`).
  - `ANCHORED_UNVERIFIED_HEADERS`: the `.ots` proof matches a Bitcoin block height and merkle root in its structure, checked fully offline without Bitcoin headers.
  - `PENDING`: the calendar has recorded it and is waiting for a Bitcoin block.

If you turn this off (`record.ots_anchor: false`), the evening report and `verify` both say `anchored: false`.

## Check a record yourself {#verify-offline-with-geometer-markets-verify}

One command (`geometer-markets verify`) checks a record folder, or a packed copy of it (`.tar.gz`) that somebody sent you. It needs no internet.

```bash
# Verify a local record directory offline
geometer-markets verify ./records/default/live

# Pin the full 64-hex Ed25519 public key from your setup or evening report
geometer-markets verify ./audit-bundle.tar.gz \
  --expect-key <64-hex-signer-pub-key>

# Verify an anchored checkpoint against a known sequence and head hash
geometer-markets verify ./audit-bundle.tar.gz \
  --expect-key <64-hex-signer-pub-key> \
  --expect-anchor 42:<64-hex-head-hash> \
  --require-anchored
```

Give `--expect-key` the public key from your set-up or evening report. Then the check also shows that the record was signed with your key.

The command ends with `0` when the record checks out, `1` when something was changed or is broken (it names the exact line, `seq`, or `checkpoint_seq` and a code), and `2` for a wrong command, a file problem or a format it does not support.

- **`--allow-uncheckpointed-tail`:** by default, `verify` fails (`exit 1`) if there are entries after the last signed checkpoint, or if `checkpoints.jsonl` is empty. This stops somebody from just removing the signatures. Use this option during the day, to look at entries written before the `16:05 IST` checkpoint. It prints the exact range that is not yet signed.
- **`--expect-initial-key` / `--expect-active-key` / `--expect-key`:** needs the full 256-bit (64-hex) public key. Shortened key IDs are rejected.

<details>
<summary>In technical terms</summary>

Bundles are stream-verified directly in memory with zero disk extraction, path allowlists, and decompression limits against archive bombs.

</details>

## Check it without Geometer's program {#independent-public-verifier-geo-verify--packsmarketscoreattest}

The checking program is also published as open source (Apache-2.0). A tax adviser, a colleague or an outside auditor can build it from source and check your packed record, without relying on Geometer's program or servers.

It is `geo-verify`, with the `markets` profile, at [GeometerLabs/geometer-core (`crates/geo-verify`)](https://github.com/GeometerLabs/geometer-core/tree/main/crates/geo-verify). The Go package for the record format, which needs no other libraries, is at [GeometerLabs/geometer-packs (`packs/markets/core/attest`)](https://github.com/GeometerLabs/geometer-packs/tree/main/packs/markets/core/attest).

## The report for the day, to read or print {#the-daily-report-and-pure-go-printable-a4-pdf}

After the market closes, `geometer-markets report` puts the day into plain English: a web page (HTML), a JSON file and a PDF that you can print on A4. It can also email it to you through your own email (SMTP) settings.

```bash
# Export HTML, JSON, and a pure-Go printable A4 PDF daily report offline
geometer-markets report --date 2026-12-05 --pdf --out ./reports/
```

You can also download the same PDF in one click from the Guard Console (`http://127.0.0.1:7879/admin`). The `geometer-markets` program makes the PDF itself, so you need no other software, also on a server with no screen. Its layout is meant for your chartered accountant (CA) and your tax files.

The report shows:

- the trades of the day and the net P&L (what you made or lost) after itemised government charges, with the exact `rate_card_version`
- how much of each limit you used, limit edits, and every refused order with its reason
- orders found in the broker's order book that did not go through the guard
- the fixed address that orders left from
- the full 64-hex `signer_pub_key`, the latest checkpoint number and whether the record checks out
- with the Execution and Fee Audit (`tca`) add-on, the price difference from the moment of the decision (arrival price) and a comparison with your broker's contract note, in every format of the report (see [Four extra checks, and the console](/markets/modules/))

It is ready for the year-end accounting bundle.
