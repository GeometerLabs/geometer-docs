---
title: "Choose who can read the data"
description: "Three privacy modes. You choose one for each workspace, and it never changes to a weaker one on its own."
---

Who should not be able to read what Memory keeps? For some teams it is anybody outside the company. For others it is also their own database team, or the cloud company. So Memory has three privacy modes.

You choose one when you make a workspace, and it stays the same from then on. It never changes to a weaker mode on its own, and every signed record names it.

<details>
<summary>In technical terms</summary>

The modes are `standard-vpc`, `trust-vault` and `trust-sealed`, built on Geometer Trust. Every tenant or memory namespace declares one immutable `privacy_mode` when it is created. The value is written into every signed `ContextReceipt` and `ErasureReceipt`.

</details>

## The three modes {#three-non-mixing-privacy-modes}

- **Standard VPC** (`standard-vpc`) runs on your own servers, and each person’s data has its own key. Your own database administrators can still read it.
- **Trust Vault** (`trust-vault`) locks personal notes on the person’s own device. Your servers, your administrators, the cloud company and Geometer cannot read them. The server also cannot search inside them.
- **Trust Sealed** (`trust-sealed`) runs the whole program inside a sealed server that the cloud company cannot look into. Full search and checks still work.

<details>
<summary>The three modes in technical detail</summary>

| Mode | Config & receipt value | Key holder | Who cannot read plaintext | Server-side search & Guard capabilities |
| --- | --- | --- | --- | --- |
| **Standard VPC** | `standard-vpc` | Client's own VPC KMS / master key wrapping per-subject `K_subject` | Geometer, other tenants (`FORCE ROW LEVEL SECURITY`), unauthorized branches, and everyone after `forget` destroys `K_subject`. *(Client root infra and DBAs can unwrap.)* | Full ETC, BM25, Lorentz/dense vectors, Rust PPR, plaintext Write Guard, and 5-view Visualiser. |
| **Trust Vault** | `trust-vault` | **End-user's device only** (`@geometer/trust/vault` passkey WebAuthn PRF or Argon2id passphrase + recovery code) | Client's database, client's servers and admins, cloud provider, and Geometer. | Server stores `gtv1.` AES-256-GCM ciphertexts + `gts1.` keyed HMAC blind indexes; enforces bitemporal windows, quotas, ACLs, and signed receipts on ciphertexts. Client SDK decrypts, screens, and ranks locally on-device. *(No server-side plaintext BM25 or PPR across `gtv1.` values.)* |
| **Trust Sealed** | `trust-sealed` | **Hardware-attested Confidential VM only** (AMD SEV-SNP or Intel TDX enclave key bound inside the chip attestation report) | Host OS root, cloud provider, PostgreSQL DBA, disk snapshot reader, and Geometer. | `geometer-memory` runs inside a stateless, read-only-rootfs, no-shell confidential VM behind `trust-gateway` EHBP transport. Disk rows and LSM/Lance segments stay encrypted under enclave-sealed keys while **full ETC, BM25, Lorentz vectors, Rust PPR, and Write Guards run inside enclave RAM**. |

</details>

## A mode never gets weaker by mistake {#mode-downgrade-refusal-and-separation-invariants}

A wrong setting or a faulty program cannot move a protected workspace back to plain text. Memory refuses, and says why. To change the mode, you make a new workspace and the owner signs off.

<details>
<summary>In technical terms</summary>

Strict mode separation prevents configuration drift, client bugs, or compromised proxies from silently dropping a protected workspace back to plaintext:

| Refusal code | When it fires | Behavior |
| --- | --- | --- |
| `vault_ciphertext_required` | A caller attempts to write a plaintext or non-`gtv1.` payload into a `trust-vault` namespace. | The server deterministically rejects the write before storage or indexing; no plaintext ever enters SQL, logs, or receipts. |
| `privacy_mode_immutable` | An API or admin call attempts to change a namespace's `privacy_mode` (such as switching `trust-vault` or `trust-sealed` down to `standard-vpc`). | Deterministically refused. Moving workloads between privacy postures requires creating a new namespace with explicit owner sign-off. |
| `sealed_attestation_failed` | A `trust-sealed` client SDK, browser Visualiser, or MCP transport cannot verify the enclave's hardware attestation report via `trust-verify`, receives a missing report, or measures an unapproved binary digest. | Fails closed immediately. Clients never retry over plain HTTP and never fall back to `standard-vpc`. |

</details>

## Trust Vault: locked on the person’s own device {#trust-vault-gtv1-records-and-gts1-blind-indexes}

The phone or browser locks each note before it leaves the device. The server keeps only the locked text. It can still find an exact item by a coded label, without reading it.

<details>
<summary>In technical terms</summary>

`trust-vault` reuses `@geometer/trust/vault` (see [Geometer Trust Vault](https://docs.geometer.dev/trust/vault/)) so personal memories are encrypted on the user's phone or browser before leaving the device:

- **Context-bound `gtv1.` ciphertexts:** Every value is encrypted on-device with `AES-256-GCM` into the `gtv1.<base64url>` record format, cryptographically bound to `(app, tenant, subject_id, fact_id, predicate)`. Moving a ciphertext to another row, field, user, or tenant causes decryption to fail.
- **Keyed `gts1.` blind-index tokens:** For exact-match server lookup without revealing plaintext, the client derives keyed `HMAC-SHA-256` tokens in the 27-character `gts1.<base64url>` format for `entity_blind_id` and `predicate_blind_id`. The server filters by blind index, enforces bitemporal validity windows, checks ACLs and quotas, and signs receipts solely over ciphertext digests.
- **On-device Write Guard and ranking:** After fetching matching `gtv1.` rows, the client SDK decrypts them locally, re-checks exact field values (preventing blind-index transplanting by a hostile database writer), runs Write Guard poison screening, and ranks personal facts on-device.

</details>

### What Trust Vault cannot do {#honest-boundaries-of-trust-vault}

- The server cannot search inside the locked text.
- Someone who reads the database can see which rows share a label, how many rows there are and when they were written.
- If a person loses both their passkey or passphrase and their recovery code, neither your team nor Geometer can get their records back.

<details>
<summary>In technical terms</summary>

- **No server-side plaintext search:** The server cannot run plaintext BM25 tokenization, dense embeddings, or multi-hop PPR text walks over `gtv1.` values. Every `trust-vault` receipt explicitly records this boundary in `privacy_note`.
- **Blind-index equality metadata:** `gts1.` tokens are deterministic fingerprints per key. A database reader can observe which rows share the same `entity_blind_id` or `predicate_blind_id`, along with row counts and timestamps.
- **Lost user keys:** If an end-user loses both their passkey/passphrase and their recovery code, neither your team nor Geometer can recover their `gtv1.` records.

</details>

## Trust Sealed: a server that the cloud company cannot look into {#trust-sealed-ehbp-and-sev-snp--tdx-hardware-attestation}

Use this mode when you need full search and checks on the server, and the people who run the machine must not read the data. Before your program sends anything, it checks that the sealed server is the real one. If that check fails, nothing is sent.

This mode needs a [licence](/memory/install/#licence) and a server with a special processor. Write to hello@geometer.dev, and we set it up with you.

<details>
<summary>In technical terms</summary>

When an organization needs **both** full server-side multi-hop Rust PPR, BM25, ETC rule inheritance, and plaintext Write Guards **and** no plaintext visibility for host root, DBAs, and cloud operators, deploy in `trust-sealed` mode (built on [Geometer Trust Sealed AI](https://docs.geometer.dev/trust/sealed-ai/) transport and verification primitives):

1. **Isolated enclave runtime:** `geometer-memory` runs inside a stateless, read-only-rootfs, no-shell AMD SEV-SNP or Intel TDX confidential VM behind `trust-gateway` using Encrypted HTTP Body Protocol (EHBP) transport.
2. **Pre-flight hardware attestation (`trust-verify`):** Before sending any write, recall query, or Visualiser request, the client SDK fetches the enclave's live attestation evidence and verifies:
   - The hardware chip certificate chain (AMD or Intel root of trust).
   - The VM launch measurement (`sev_snp_measurement` or `tdx_mrtd`) against the published Sigstore/Rekor signed release digest.
   - Enclave security policy flags (debug mode and migration disabled).
   - Ephemeral session key binding inside the signed hardware report.
3. **Fail-closed encrypted channel:** If any check fails, the client aborts with `sealed_attestation_failed`. Once verified, requests and responses travel end-to-end encrypted via EHBP directly into enclave RAM.
4. **Encrypted persistence:** PostgreSQL/SQLite rows and Rust LSM/Lance segments written to disk remain encrypted under enclave-sealed keys so disk snapshots and DBA queries never expose plaintext.

</details>

### What you still have to trust in Trust Sealed {#honest-boundaries-of-trust-sealed}

Inside the sealed server the data is readable while a question is worked on. So you trust the chip maker (AMD or Intel) and the signed program that runs there. Your own app also sees the text before it locks it.

<details>
<summary>In technical terms</summary>

- **Hardware and release trust base:** Plaintext exists inside enclave RAM during query evaluation. You trust the CPU silicon vendor (AMD or Intel) and the published, signed `geometer-memory` release image whose measurement your client verifies.
- **Client application code:** Just as in `trust-vault`, the client application that encrypts requests before sending them over EHBP can see plaintext on the client side before sealing.

</details>

## What you see on screen in each mode {#visualiser-behavior-per-mode}

The Visualiser is the screen where you look into the memory. In Trust Vault mode your operators see only counts, dates and settings, and no notes.

The embedded Memory Visualiser adapts to the active `privacy_mode`:

| Mode | What the Visualiser displays | Transport & access rule |
| --- | --- | --- |
| `standard-vpc` | Full 5-view Visualiser: Spine & ACL Explorer, Multi-Hop PPR Path Tracer, 4-Plane Bitemporal Time-Scrubber, Quarantine Diff Workbench, and View-As-Principal simulator. | Served privately inside your VPC to authorized OIDC operators. |
| `trust-vault` | **Structural metadata only** on the server console: blind-index counts, timestamps, quotas, ACL structure, and erasure status, never plaintext payloads. | User-side plaintext inspection happens solely on the end-user's unlocked device. |
| `trust-sealed` | Full 5-view Visualiser for authorized operators. | Payloads travel over the attested EHBP encrypted channel directly to the operator's browser only after client-side `trust-verify` attestation passes; unattested connections receive nothing. |

## What the signed record says about the mode {#signed-receipt-fields}

Every record of an answer or a deletion names the mode and says what the server could read. An auditor can check that later without a network.

<details>
<summary>In technical terms</summary>

Every `ContextReceipt` (and `ErasureReceipt`) stamps the active protection boundary inside its signed RFC 8785 canonical payload so auditors can verify offline which mode governed each recall:

- **`privacy_mode`:** Always present verbatim (`"standard-vpc"`, `"trust-vault"`, or `"trust-sealed"`).
- **`privacy_note`:** Explicit scope disclosure stating what the server inspected versus what remained client-encrypted or enclave-sealed. For `trust-vault`, receipts record `"client-encrypted (gtv1); server verified structure, authority, window and receipt chain only; plaintext not inspected on server"`.
- **`sealed_attestation_digest`:** Present in `trust-sealed` receipts, binding the verified hardware attestation measurement digest (`sev_snp_measurement` or `tdx_mrtd` combined with the ephemeral session key binding).

</details>

### Example: a Trust Vault record {#example-trust-vault-receipt-fields}

```json
{
  "privacy_mode": "trust-vault",
  "privacy_note": "client-encrypted (gtv1); server verified structure, authority, window and receipt chain only; plaintext not inspected on server"
}
```

### Example: a Trust Sealed record {#example-trust-sealed-receipt-fields}

```json
{
  "privacy_mode": "trust-sealed",
  "privacy_note": "hardware-attested confidential vm (sev-snp); full server-side guards and recall ran inside measured enclave ram",
  "sealed_attestation_digest": "sha256:8c4a...e912"
}
```

Use `memory-verify` together with `trust-verify` to check both the `Ed25519` memory audit chain and the hardware enclave evidence completely offline (see [Check a signed record](/memory/verify/) and [Delete a person’s data](/memory/erasure/)).
