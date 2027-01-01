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
├── checkpoints.jsonl             # Ed25519-signed checkpoints (guard stopped, stop switch, limits edit)
└── anchors/                      # place for time stamps from outside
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

- when you stop it
- right after you use a stop switch
- right after you change a limit on the guard's own page
- right after you change your fixed address

So stop the guard after each trading day, and start it again before the next one. Every day then ends with a signature.

<details>
<summary>In technical terms</summary>

Each checkpoint links to the previous checkpoint's hash, commits to `from_seq`, `to_seq`, `entry_count` and `head_hash`, and is verified with strict RFC 8032 non-malleable Ed25519 checks. The format also has a signed key rotation (`reason: "key_rotation"` carrying `next_signer_pub_key`), so that a chain stays unbroken when its key changes.

</details>

## Outside time stamps (OpenTimestamps) {#opentimestamps-ots-anchoring}

OpenTimestamps is a public service that shows when a file existed. Such a proof gives a date that does not come from your own computer. The record has a place for these proofs, the folder `anchors`, and `verify` checks the proofs that it finds there.

The guard does not ask this service by itself. A normal record has no such proof, and `verify` then says `anchored: false`. The signatures do not depend on it.

There is a simple way to fix a date without the service. Send the evening report to somebody else, for example to your accountant. It holds the fingerprint of your record on that day.

## Check a record yourself {#verify-offline-with-geometer-markets-verify}

One command (`geometer-markets verify`) checks a record folder. It needs no internet.

```bash
geometer-markets verify --expect-key <64-hex-signer-pub-key> ~/.geometer-markets/records/default/live
```

Give `--expect-key` the public key from your set-up or evening report. Then the check also shows that the record was signed with your key.

To send the record to somebody else, pack it into one file. The first part of this line keeps extra files of a Mac out of it:

```bash
COPYFILE_DISABLE=1 tar -czf record.tar.gz \
  -C ~/.geometer-markets/records/default/live \
  manifest.json checkpoints.jsonl segments
```

The other person checks the packed file in the same way:

```bash
geometer-markets verify --expect-key <64-hex-signer-pub-key> ./record.tar.gz
```

If you wrote down the number of a checkpoint and its `head_hash` on an earlier day, add `--expect-anchor <number>:<head_hash>`. The check then also shows that the older part of the record is still the same.

The command ends with `0` when the record checks out, `1` when something was changed or is broken (it names the exact line, `seq`, or `checkpoint_seq` and a code), and `2` for a wrong command, a file problem or a format it does not support.

- **`--allow-uncheckpointed-tail`:** by default, `verify` fails (`exit 1`) if there are entries after the last signed checkpoint, or if `checkpoints.jsonl` is empty. This stops somebody from just removing the signatures. Use this option while the guard is running, to look at entries that are not signed yet.
- **`--expect-initial-key` / `--expect-active-key` / `--expect-key`:** needs the full 256-bit (64-hex) public key. Shortened key IDs are rejected.

<details>
<summary>In technical terms</summary>

Bundles are stream-verified directly in memory with zero disk extraction, path allowlists, and decompression limits against archive bombs.

</details>

## Check it without Geometer's program {#independent-public-verifier-geo-verify--packsmarketscoreattest}

The download also holds a second, smaller program, `geometer-markets-verify`. It only checks records. It needs no settings, no licence and no internet, so a tax adviser, a colleague or an outside auditor can use it on its own:

```bash
geometer-markets-verify --expect-key <64-hex-signer-pub-key> ./record.tar.gz
```

The code that checks the entries and the signatures is open source (Apache-2.0). It is a Go package that needs no other libraries, at [GeometerLabs/geometer-packs (`packs/markets/core/attest`)](https://github.com/GeometerLabs/geometer-packs/tree/main/packs/markets/core/attest). A developer can build a checker from it, without relying on Geometer's programs or servers.

## The report for the day, to read or print {#the-daily-report-and-pure-go-printable-a4-pdf}

After the market closes, `geometer-markets report` puts the day into plain English. It prints it in your terminal, and writes a web page (HTML), a JSON file or a PDF for A4 when you ask for them. Stop the guard first, so that the whole day is signed.

```bash
geometer-markets report --date 2026-12-05 \
  --html day.html --json day.json --pdf ./reports/
```

Without other options it reads your record of simulated orders. For live trading, add `--record-dir ~/.geometer-markets/records/default/live`. With the `--smtp-…` options it also sends the page to you through your own email account.

You can also download the same PDF in one click from the Guard Console (`http://127.0.0.1:7879/admin`). The `geometer-markets` program makes the PDF itself, so you need no other software, also on a server with no screen. Its layout is meant for your chartered accountant (CA) and your tax files.

The report shows:

- the trades of the day and the net P&L (what you made or lost) after itemised government charges, with the exact `rate_card_version`
- how much of each limit you used, limit edits, and every refused order with its reason
- orders found in the broker's order book that did not go through the guard
- the fixed address that orders left from
- the full 64-hex `signer_pub_key`, the latest checkpoint number and whether the record checks out

To compare the fees with your broker's contract note, use the [Execution and Fee Audit](/markets/modules/#4-execution--fee-audit-tca).

