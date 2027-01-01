---
title: "Check a signed record"
description: "Check on your own computer, without a network, that a record of what your AI knew was not changed."
---

Memory writes a signed record each time your AI reads from it, and each time it deletes a person’s data. An auditor, a customer or your own security team can check such a file on their own computer. They need no access to your server, and no network.

A passed check says who signed the file and that nobody changed it. It does not say that the content is right.

<details>
<summary>In technical terms</summary>

Every `recall`, `get_memory_blocks`, snapshot export and `forget` writes an attestation in the `geometer-memory-attest/1` format.

</details>

## The program that does the check (`memory-verify`) {#standalone-apache-20-verifier-memory-verify}

`memory-verify` is a small separate program that does the check. It is open source (Apache-2.0) and needs no network, database or storage. You give it the record and your public key.

<details>
<summary>In technical terms</summary>

`memory-verify` is a standalone, Apache-2.0 licensed Rust CLI and WebAssembly library that imports no network, database, or storage dependencies.

Every attestation is signed using:

- **Canonical serialization:** RFC 8785 JSON Canonicalization Scheme (JCS) over the exact `payload` object.
- **Domain-separated preimage:** `b"geometer-memory-attest/1\0" || jcs(payload)`, which prevents cross-protocol signature replay.
- **Signature algorithm:** `Ed25519` verified against the tenant's published 64-character hex public key (`--pubkey`).

</details>

## The commands {#cli-usage}

There is one command for each kind of record, and `auto` works out the kind by itself.

`memory-verify` provides five subcommands. Pass a JSON file path or `-` to read from stdin, add `--pubkey <64-hex>` to pin the expected signer key, and add `--json` for machine-readable output:

```bash
# 1. Verify a signed ContextReceipt
memory-verify receipt --pubkey "$TENANT_PUBKEY_HEX" --json ./rcpt_ctx_0001.json

# 2. Verify a SnapshotManifest and recompute its Merkle root
memory-verify manifest --pubkey "$TENANT_PUBKEY_HEX" --json ./snapshot_manifest.json

# 3. Verify an ErasureReceipt (signature, 0/0/0/0 probes, compaction_completed)
memory-verify erasure --pubkey "$TENANT_PUBKEY_HEX" --json ./rcpt_erase_0001.json

# 4. Verify a JSON array of chained receipts and every prev_receipt_hash link
memory-verify chain --pubkey "$TENANT_PUBKEY_HEX" --json ./receipt_chain.json

# 5. Auto-detect attestation kind (or receipt chain) and verify
memory-verify auto --pubkey "$TENANT_PUBKEY_HEX" ./attestation.json
```

## What the check looks at {#what-each-attestation-checks}

The program calls a signed record a receipt or an attestation. For each kind it checks the signature, and then the things that belong to that kind.

### A record of what the AI was given: `ContextReceipt` (`kind = "context_receipt"`) {#contextreceipt-kind--context_receipt}

It shows which facts Memory gave the AI, as of which date. The check confirms that each official fact had at least the rank that was asked for.

<details>
<summary>In technical terms</summary>

Returned by `POST /v1/recall`, `POST /v1/blocks`, and MCP `get_memory_blocks` / `recall_facts`. `memory-verify receipt` checks:

- `schema_version == "geometer-memory-attest/1"` and strict schema conformance (unknown fields rejected).
- `Ed25519` signature over the domain-separated JCS payload and match against `--pubkey` when supplied.
- Presence and format of `memory_snapshot_id`, `taxonomy_snapshot_id`, `as_of`, `recorded_as_of`, `planes`, `min_authority`, `query_digest`, active `privacy_mode` (plus `privacy_note` and `sealed_attestation_digest` when applicable; see [Choose who can read the data](/memory/privacy-modes/)), and every `facts[]` entry (`fact_id`, `fact_digest`, `plane`, `authority_tier`, validity window, `episode_sha256s`, and `ppr_hop_path`).
- Authority invariant: every returned authoritative fact satisfies `authority_tier >= min_authority` and belongs to an allowed plane, kept separate from `unverified_proposals`.

</details>

### A record of the memory at one time: `SnapshotManifest` (`kind = "snapshot_manifest"`) {#snapshotmanifest-kind--snapshot_manifest}

It lists the fingerprints of the facts at one moment. The check works them out again and compares.

<details>
<summary>In technical terms</summary>

Captures the state of a memory snapshot at a point in time. `memory-verify manifest` checks:

- `Ed25519` signature and pinned public key match.
- `fact_count == active_fact_digests.len()`.
- Deterministic Merkle root recomputation over `taxonomy_snapshot_id` + sorted `active_fact_digests`, confirming the computed root matches `memory_snapshot_id`.

</details>

### A record of a deletion: `ErasureReceipt` (`kind = "erasure_receipt"`) {#erasurereceipt-kind--erasure_receipt}

The check confirms that the deletion finished, and that four test searches found nothing of that person.

<details>
<summary>In technical terms</summary>

Returned by `POST /v1/forget` and `geometer-memory forget` (see [Delete a person’s data](/memory/erasure/)). `memory-verify erasure` checks:

- `Ed25519` signature and pinned public key match.
- Valid keyed `HMAC-SHA256` `subject_digest_hmac` and non-empty `request_ref`.
- `compaction_completed == true`.
- All four zero-recall probe counters equal 0: `probe_sql_hits == 0`, `probe_bm25_hits == 0`, `probe_vector_hits == 0`, and `probe_ppr_hits == 0`.

</details>

### A chain of records (`chain`) {#receipt-hash-chains-chain}

Each record carries a fingerprint of the one before it. If somebody removes, moves or edits one, the check fails.

<details>
<summary>In technical terms</summary>

Each receipt in a tenant's audit stream links to the previous receipt via `prev_receipt_hash` (the SHA-256 digest of the preceding canonical envelope). `memory-verify chain` checks every individual receipt in sequence and verifies unbroken hash-chain linkage across the entire array. This detects deleted, reordered, or edited entries.

</details>

## Check inside a browser {#webassembly-offline-verification}

The same check also runs in a web page, as WebAssembly. An audit screen can use it without sending the file anywhere else. There is no ready package for this. A developer builds it from the [public source code](https://github.com/GeometerLabs/geometer-memory/tree/main/crates/memory-verify), with the Cargo feature `wasm`.

Each of its functions returns a `VerificationResult` as JSON:

- `verify_receipt_wasm(json, expected_pubkey_hex?)`: auto-detects and verifies any attestation or receipt chain.
- `verify_chain_wasm(json, expected_pubkey_hex?)`: verifies a JSON array of chained receipts.
- `verify_manifest_wasm(json, expected_pubkey_hex?)`: verifies a `SnapshotManifest` including Merkle root recomputation.
- `verify_erasure_wasm(json, expected_pubkey_hex?)`: verifies an `ErasureReceipt` including 4-path zero-recall probes.

```ts
import init, { verify_receipt_wasm } from "./memory_verify.js"; // the file that you built

await init();
const report = JSON.parse(
  verify_receipt_wasm(receiptJsonString, expectedPubkeyHex),
);

if (report.status !== "proved_for_model") {
  throw new Error(`Verification failed: ${report.failures.join("; ")}`);
}
```

## What the answer means {#verification-status-vocabulary-and-exit-codes}

The check answers with a status word and a number (the exit code). `0` means that the check passed, and `1` means that it found something wrong. The answer also lists what it did not test, such as whether your ERP data was right, or old offline backups.

<details>
<summary>In technical terms</summary>

Every CLI and WebAssembly call returns a structured `VerificationResult` containing `status`, `kind`, `receipt_id`, `checked_claims`, `failures`, and explicit `untested_boundaries` (for example, noting that offline verification checks cryptographic signatures and structural invariants but does not inspect upstream ERP accuracy or cold offline backups).

</details>

| Status | CLI exit code | Meaning |
| --- | --- | --- |
| `proved_for_model` | `0` | All signatures, digests, Merkle roots, probe rules and schema rules passed the check. |
| `counterexample` | `1` | Verification failed with concrete evidence (bad signature, tampered digest, broken chain, or non-zero erasure probe). |
| `refused` | `2` | Input refused (unsupported schema version, unknown kind, or empty chain). |
| `error` | `3` | Malformed JSON or file read error. |
| `finding` / `bounded_non_finding` / `unknown` | `4` | Non-terminal or insufficient-evidence audit outcome. |
