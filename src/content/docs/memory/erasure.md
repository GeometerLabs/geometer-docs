---
title: "Verifiable right to erasure"
description: "Two-stage per-subject AES-256-GCM crypto-shredding, atomic tombstone masking, 4-path zero-recall probes, DPDP and GDPR technical support, cold backup disclosure, and signed ErasureReceipts."
---

Deleting a customer row in a primary SQL database rarely erases what an AI memory layer remembers: derived triples, passage chunks, BM25 postings, graph edges, and vector embeddings often linger across separate indexes with no evidence that they were removed.

Geometer Memory ties personal records across all four epistemic planes (`world`, `experience`, `observation`, `opinion`) to per-subject `AES-256-GCM` encryption keys and runs a deterministic two-stage erasure pipeline (`geometer-memory forget <subject-id>` or `POST /v1/forget`) that ends with an offline-verifiable `ErasureReceipt`.

## Two-stage per-subject crypto-shredding

Triggering erasure requires a `privacy_officer` scoped credential and a `request_ref` (such as your DSAR ticket ID):

```bash
geometer-memory forget cust_881 \
  --request-ref dsar-2026-0881 \
  --out ./erasure_receipt_cust_881.json
```

Or over HTTP:

```bash
curl -s -X POST http://127.0.0.1:7445/v1/forget \
  -H "Authorization: Bearer $GEOMETER_PRIVACY_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "subject_id": "cust_881",
    "request_ref": "dsar-2026-0881"
  }'
```

### Stage 1 — Immediate key destruction and tombstone mask

1. **Per-subject `AES-256-GCM` key destruction:** Destroys the subject's envelope key (`K_subject`) epoch in `subject_keys` and records `key_epoch_destroyed`, rendering encrypted payloads unreadable immediately.
2. **Atomic in-RAM `ErasedSubjects` mask:** Inserts `subject_id` into the atomic tombstone bitmap read by the pre-walk Read Guard. In under 10 ms, all active recall paths across SQL, BM25, vector, and Rust PPR stop returning any record or edge linked to that subject — even before disk compaction finishes.

### Stage 2 — Physical purge and segment compaction

3. **Row and segment purge:** Deletes encrypted rows across `facts_eavt`, `episodes`, `experience_log`, `associative_edges`, and `quarantine`, and compacts Rust LSM/Lance storage segments (`compaction_completed: true`).
4. **4-path zero-recall probe:** Runs a deterministic verification sweep across all four retrieval engines and records exact hit counts inside the receipt payload:
   - `probe_sql_hits` (must be `0`)
   - `probe_bm25_hits` (must be `0`)
   - `probe_vector_hits` (must be `0`)
   - `probe_ppr_hits` (must be `0`)

## Signed `ErasureReceipt` without PII retention

Once compaction and the 4-path probe finish, the server signs an `ErasureReceipt` (`schema_version: "geometer-memory-attest/1"`, `kind: "erasure_receipt"`) using RFC 8785 canonical JSON and its `Ed25519` signing key:

```json
{
  "payload": {
    "schema_version": "geometer-memory-attest/1",
    "kind": "erasure_receipt",
    "receipt_id": "rcpt_erase_019b...",
    "tenant_id": "acme_prod",
    "subject_digest_hmac": "<64-hex-hmac-sha256>",
    "request_ref": "dsar-2026-0881",
    "key_epoch_destroyed": 3,
    "erased_at": 1796641200,
    "probe_sql_hits": 0,
    "probe_bm25_hits": 0,
    "probe_vector_hits": 0,
    "probe_ppr_hits": 0,
    "compaction_completed": true,
    "prev_receipt_hash": "<64-hex-sha256>"
  },
  "signer_public_key_hex": "<64-hex-ed25519-pubkey>",
  "signature_hex": "<128-hex-ed25519-signature>"
}
```

- **Zero plaintext PII in audit logs:** The receipt identifies the erased person via a keyed `HMAC-SHA256` digest (`subject_digest_hmac`), never a raw name, email, or customer ID.
- **Historical receipt chains stay intact:** Earlier `ContextReceipt`s also store HMAC/SHA-256 digests rather than raw PII, so erasing a subject never breaks verification of older audit chains.
- **Offline verification:** Auditors verify the `ErasureReceipt` signature, `0/0/0/0` probe counts, and `compaction_completed == true` offline with `memory-verify erasure` (see [Verify receipts offline](/memory/verify/)).

## Technical support for DPDP Act 2023 and GDPR

Geometer Memory provides technical controls and verifiable evidence to support a Data Fiduciary's or Data Controller's compliance obligations — including India's **DPDP Act 2023 (§12 right to erasure)** and the EU **GDPR (Art. 17 right to erasure, Art. 5 purpose limitation and accuracy)**:

| Obligation | Technical control in Geometer Memory |
| --- | --- |
| **Data residency** | Self-hosted single binary running inside your chosen regional VPC or on-premises cluster with zero egress to Geometer. |
| **Access and purpose limitation** | Scoped keys, ETC branch ACLs, mandatory `agent ∩ user` delegation, and pre-walk Read Guard `min_authority`. |
| **Right to erasure** | Per-subject `AES-256-GCM` key destruction, immediate `ErasedSubjects` mask, physical compaction, 4-path zero-recall probe, and signed `ErasureReceipt`. |
| **Auditability without PII retention** | Keyed `HMAC-SHA256` digests and content SHA-256 hashes inside `ContextReceipt` and `ErasureReceipt` chains. |

Technical controls support compliance engineering and audit workflows; they are not a legal determination or regulatory certification.

## Operational boundaries you must plan for

### Cold backup rotation disclosure

Crypto-shredding and compaction purge live PostgreSQL/SQLite tables, BM25 postings, vector segments, and PPR adjacency immediately. However, **immutable offline or cold backups** (such as encrypted point-in-time PostgreSQL basebackups or disaster-recovery disk snapshots) retain historical ciphertext until those backup snapshots expire under your backup retention schedule:

1. Disclose your exact cold-backup retention window (for example, 30 days) in your privacy notice and DSAR closure runbook.
2. Store the destroyed-key tombstone ledger (or KMS/Vault key-epoch revocation list) separately from cold database snapshots, and replay `forget` tombstones during any disaster-recovery restore before reopening read traffic so destroyed keys are never resurrected.

### Untagged personal details

Per-subject erasure operates on records and episodes tagged with `subject_id` (or `subject_ids[]`) at ingest time. Free-text bulk documents containing personal details from multiple people without `subject_id` tags cannot be selectively crypto-shredded later — tag every personal record at ingest or mask personal identifiers upstream (see [What Memory keeps, and what it does not](/memory/data/)).
