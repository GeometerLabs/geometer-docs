---
title: "Delete a person’s data"
description: "One command deletes the key that opens a person’s data, and writes a signed record of the deletion."
---

A customer asks you to delete their data. You delete one row in a database, and that is not enough. An AI memory also holds pieces of text, search entries and links that came from that row. They often stay behind, and nobody can show that they are gone.

In Memory, everything about one person is locked with a key of its own. One command destroys the key, and then nobody can read that data. You get a signed record of the deletion, without the person’s data in it. Old backups need a plan of their own, and [this page says what to plan for](#operational-boundaries-you-must-plan-for).

<details>
<summary>In technical terms</summary>

Personal records in all four planes (`world`, `experience`, `observation`, `opinion`) are tied to a per-subject `AES-256-GCM` key. `geometer-memory forget <subject-id>` or `POST /v1/forget` runs a deterministic two-stage pipeline over triples, passages, BM25 postings, graph edges and vectors, and ends with an `ErasureReceipt` that can be checked offline.

</details>

## How the deletion happens, in two steps {#two-stage-per-subject-crypto-shredding}

First the person’s key is destroyed, so the data can no longer be read. Then the stored data is removed. You start it with one command or one web request.

Give the number of the deletion request (DSAR) as `--request-ref`. It goes into the signed record:

```bash
geometer-memory forget --data-dir ~/.geometer-memory \
  --request-ref dsar-2026-0881 \
  --output-receipt ./erasure_receipt_cust_881.json \
  cust_881
```

Your own program does the same over HTTP. It needs a key with the role `privacy_officer`. The key in `~/.geometer-memory/workspace_keys.json` has it, and the key of an AI agent does not:

```bash
curl -s -X POST http://127.0.0.1:7445/v1/forget \
  -H "Authorization: Bearer $GEOMETER_PRIVACY_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "subject_id": "cust_881",
    "request_ref": "dsar-2026-0881"
  }'
```

### Step 1: the data can no longer be read or found {#stage-1--immediate-key-destruction-and-tombstone-mask}

The key is destroyed at once. In under 10 ms, searches stop returning anything about that person, even before the storage is cleaned.

<details>
<summary>In technical terms</summary>

1. **Per-subject `AES-256-GCM` key destruction:** Destroys the subject's envelope key (`K_subject`) epoch in `subject_keys` and records `key_epoch_destroyed`, rendering encrypted payloads unreadable immediately.
2. **Atomic in-RAM `ErasedSubjects` mask:** Inserts `subject_id` into the atomic tombstone bitmap read by the pre-walk Read Guard. In under 10 ms, all active recall paths across SQL, BM25, vector, and Rust PPR stop returning any record or edge linked to that subject, even before disk compaction finishes.

</details>

### Step 2: the stored data is removed {#stage-2--physical-purge-and-segment-compaction}

The locked rows are deleted and the storage files are rewritten. Then four test searches run, and each has to find nothing.

<details>
<summary>In technical terms</summary>

3. **Row and segment purge:** Deletes encrypted rows across `facts_eavt`, `episodes`, `experience_log`, `associative_edges`, and `quarantine`, and compacts Rust LSM/Lance storage segments (`compaction_completed: true`).
4. **4-path zero-recall probe:** Runs a deterministic verification sweep across all four retrieval engines and records exact hit counts inside the receipt payload:
   - `probe_sql_hits` (must be `0`)
   - `probe_bm25_hits` (must be `0`)
   - `probe_vector_hits` (must be `0`)
   - `probe_ppr_hits` (must be `0`)

</details>

## The signed record of the deletion {#signed-erasurereceipt-without-pii-retention}

You get a signed file that you can show to the customer or an auditor. It holds no name, email or customer ID, only a keyed fingerprint of the person. It is called an `ErasureReceipt`.

When the clean-up and the four test searches are done, the server signs an `ErasureReceipt` (`schema_version: "geometer-memory-attest/1"`, `kind: "erasure_receipt"`) using RFC 8785 canonical JSON and its `Ed25519` signing key:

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

- **No personal details in plain text:** The receipt identifies the erased person via a keyed `HMAC-SHA256` digest (`subject_digest_hmac`), never a raw name, email, or customer ID.
- **Earlier records still check:** Earlier `ContextReceipt`s also store HMAC/SHA-256 digests rather than raw PII, so erasing a subject never breaks verification of older audit chains.
- **Check without a network:** Auditors verify the `ErasureReceipt` signature, `0/0/0/0` probe counts, and `compaction_completed == true` offline with `memory-verify erasure` (see [Check a signed record](/memory/verify/)).

## How this helps with India’s DPDP Act and the GDPR {#technical-support-for-dpdp-act-2023-and-gdpr}

Laws such as India’s DPDP Act and Europe’s GDPR let a person ask for deletion. Memory gives you the controls and the evidence for that work. It does not decide whether you follow the law.

Geometer Memory provides technical controls and verifiable evidence to support a Data Fiduciary's or Data Controller's compliance obligations, including India's **DPDP Act 2023 (§12 right to erasure)** and the EU **GDPR (Art. 17 right to erasure, Art. 5 purpose limitation and accuracy)**:

| What you have to do | What Memory gives you |
| --- | --- |
| **Data residency** | Self-hosted single binary running inside your chosen regional VPC or on-premises cluster that sends nothing to Geometer. |
| **Access and purpose limitation** | Scoped keys, ETC branch ACLs, mandatory `agent ∩ user` delegation, and pre-walk Read Guard `min_authority`. |
| **Right to erasure** | Per-subject `AES-256-GCM` key destruction, immediate `ErasedSubjects` mask, physical compaction, 4-path zero-recall probe, and signed `ErasureReceipt`. |
| **Auditability without PII retention** | Keyed `HMAC-SHA256` digests and content SHA-256 hashes inside `ContextReceipt` and `ErasureReceipt` chains. |

Technical controls support compliance engineering and audit workflows; they are not a legal determination or regulatory certification.

## What you still have to plan for {#operational-boundaries-you-must-plan-for}

### Old backups keep the locked data until they expire {#cold-backup-rotation-disclosure}

The deletion does not reach backups that are kept offline. Tell people how long you keep backups. After you restore one, run the deletions again before anyone reads from it.

<details>
<summary>In technical terms</summary>

Crypto-shredding and compaction purge live PostgreSQL/SQLite tables, BM25 postings, vector segments, and PPR adjacency immediately. However, **immutable offline or cold backups** (such as encrypted point-in-time PostgreSQL basebackups or disaster-recovery disk snapshots) retain historical ciphertext until those backup snapshots expire under your backup retention schedule:

1. Disclose your exact cold-backup retention window (for example, 30 days) in your privacy notice and DSAR closure runbook.
2. Store the destroyed-key tombstone ledger (or KMS/Vault key-epoch revocation list) separately from cold database snapshots, and replay `forget` tombstones during any disaster-recovery restore before reopening read traffic so destroyed keys are never resurrected.

</details>

### Details with no name tag cannot be deleted {#untagged-personal-details}

Memory can delete only what was tagged to a person when it was saved. A long document about many people, with no tags, cannot be cleaned for one of them later.

<details>
<summary>In technical terms</summary>

Per-subject erasure operates on records and episodes tagged with `subject_id` (or `subject_ids[]`) at ingest time. Free-text bulk documents containing personal details from multiple people without `subject_id` tags cannot be selectively crypto-shredded later. Tag every personal record at ingest or mask personal identifiers upstream (see [What Memory keeps, and what it does not](/memory/data/)).

</details>
