---
title: "Verify receipts offline"
description: "Check ContextReceipts, SnapshotManifests, ErasureReceipts, and receipt hash chains completely offline using the standalone Apache-2.0 memory-verify CLI and WebAssembly verifier."
---

Every `recall`, `get_memory_blocks`, snapshot export, and `forget` call in Geometer Memory emits a cryptographically signed attestation following the `geometer-memory-attest/1` schema. Any auditor, security team, or downstream system can verify those files offline without running the Geometer Memory server or talking to any network service.

## Standalone Apache-2.0 verifier (`memory-verify`)

`memory-verify` is a standalone, Apache-2.0 licensed Rust CLI and WebAssembly library that imports zero network, database, or storage dependencies.

Every attestation is signed using:

- **Canonical serialization:** RFC 8785 JSON Canonicalization Scheme (JCS) over the exact `payload` object.
- **Domain-separated preimage:** `b"geometer-memory-attest/1\0" || jcs(payload)` — preventing cross-protocol signature replay.
- **Signature algorithm:** `Ed25519` verified against the tenant's published 64-character hex public key (`--pubkey`).

## CLI usage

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

## What each attestation checks

### `ContextReceipt` (`kind = "context_receipt"`)

Returned by `POST /v1/recall`, `POST /v1/blocks`, and MCP `get_memory_blocks` / `recall_facts`. `memory-verify receipt` checks:

- `schema_version == "geometer-memory-attest/1"` and strict schema conformance (unknown fields rejected).
- `Ed25519` signature over the domain-separated JCS payload and match against `--pubkey` when supplied.
- Presence and format of `memory_snapshot_id`, `taxonomy_snapshot_id`, `as_of`, `recorded_as_of`, `planes`, `min_authority`, `query_digest`, active `privacy_mode` (plus `privacy_note` and `sealed_attestation_digest` when applicable — see [Privacy modes](/memory/privacy-modes/)), and every `facts[]` entry (`fact_id`, `fact_digest`, `plane`, `authority_tier`, validity window, `episode_sha256s`, and `ppr_hop_path`).
- Authority invariant: every returned authoritative fact satisfies `authority_tier >= min_authority` and belongs to an allowed plane, kept strictly separate from `unverified_proposals`.

### `SnapshotManifest` (`kind = "snapshot_manifest"`)

Captures the state of a memory snapshot at a point in time. `memory-verify manifest` checks:

- `Ed25519` signature and pinned public key match.
- `fact_count == active_fact_digests.len()`.
- Deterministic Merkle root recomputation over `taxonomy_snapshot_id` + sorted `active_fact_digests`, confirming the computed root matches `memory_snapshot_id`.

### `ErasureReceipt` (`kind = "erasure_receipt"`)

Returned by `POST /v1/forget` and `geometer-memory forget` (see [Verifiable right to erasure](/memory/erasure/)). `memory-verify erasure` checks:

- `Ed25519` signature and pinned public key match.
- Valid keyed `HMAC-SHA256` `subject_digest_hmac` and non-empty `request_ref`.
- `compaction_completed == true`.
- All four zero-recall probe counters equal zero: `probe_sql_hits == 0`, `probe_bm25_hits == 0`, `probe_vector_hits == 0`, and `probe_ppr_hits == 0`.

### Receipt hash chains (`chain`)

Each receipt in a tenant's audit stream links to the previous receipt via `prev_receipt_hash` (the SHA-256 digest of the preceding canonical envelope). `memory-verify chain` checks every individual receipt in sequence and verifies unbroken hash-chain linkage across the entire array — detecting deleted, reordered, or edited entries.

## WebAssembly offline verification

For browser audit consoles and edge runtimes, `memory-verify` compiles to WebAssembly via `wasm-bindgen` and exposes four pure functions returning a JSON-serialized `VerificationResult`:

- `verify_receipt_wasm(json, expected_pubkey_hex?)` — auto-detects and verifies any attestation or receipt chain.
- `verify_chain_wasm(json, expected_pubkey_hex?)` — verifies a JSON array of chained receipts.
- `verify_manifest_wasm(json, expected_pubkey_hex?)` — verifies a `SnapshotManifest` including Merkle root recomputation.
- `verify_erasure_wasm(json, expected_pubkey_hex?)` — verifies an `ErasureReceipt` including 4-path zero-recall probes.

```ts
import init, { verify_receipt_wasm } from "memory-verify-wasm";

await init();
const report = JSON.parse(
  verify_receipt_wasm(receiptJsonString, expectedPubkeyHex),
);

if (report.status !== "proved_for_model") {
  throw new Error(`Verification failed: ${report.failures.join("; ")}`);
}
```

## Verification status vocabulary and exit codes

Every CLI and WebAssembly call returns a structured `VerificationResult` containing `status`, `kind`, `receipt_id`, `checked_claims`, `failures`, and explicit `untested_boundaries` (for example, noting that offline verification checks cryptographic signatures and structural invariants but does not inspect upstream ERP accuracy or cold offline backups).

| Status | CLI exit code | Meaning |
| --- | --- | --- |
| `proved_for_model` | `0` | All signatures, digests, Merkle roots, probe invariants, and schema rules verified cleanly. |
| `counterexample` | `1` | Verification failed with concrete evidence (bad signature, tampered digest, broken chain, or non-zero erasure probe). |
| `refused` | `2` | Input refused (unsupported schema version, unknown kind, or empty chain). |
| `error` | `3` | Malformed JSON or file read error. |
| `finding` / `bounded_non_finding` / `unknown` | `4` | Non-terminal or insufficient-evidence audit outcome. |
