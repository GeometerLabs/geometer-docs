---
title: "Pre-Action Checks and Proposed Writes"
description: "Check active policies, balances, and approvals at action time over HTTP or MCP, sign offline-verifiable ActionReceipts with honest non-CAS warnings, and route agent edits through task-scoped proposed writes."
---

Reading the right policy is only half the job when an AI agent takes a real-world action. Between the second an agent checks a rule and the second its tool executes — for example, issuing a **₹5,000 support credit for Customer #418** — Finance can change the policy, the remaining credit cap can be spent by another ticket, or a manager's approval can be revoked.

**Pre-Action Checks** and **Proposed Changes** close that gap on top of the [Write & Read Guard](/memory/write-guard/) and [GeometerDB](/memory/geometerdb/):

- **Before acting**, the engine returns the authorized facts for that agent and customer alongside explicit preconditions that must still hold when the downstream tool commits, then signs an offline-verifiable **`ActionReceipt`**.
- **When writing back**, the agent does not overwrite official `world` records. It attaches cited proposals to an open task, and the engine re-validates live permissions and snapshots at merge time — sending any `world` change or conflict to the human review inbox.

## Plain-English terms and API mapping

In the embedded Console's Simple mode, non-technical teams see everyday labels mapped directly to the underlying API operations and outcomes:

| Simple mode label | Engine operation or status | What it means |
| --- | --- | --- |
| **Pre-Action Check** | `POST /v1/actions/prepare` · MCP `geometer_prepare_action` | Fetches authorized facts plus the exact policy, balance, and approval preconditions that must still hold when the tool runs. |
| **Action Commit & Receipt** | `POST /v1/actions/commit` · MCP `geometer_commit_action` | Re-checks TTL, ACL revision, preconditions, and downstream conditional-write status, then signs an `ActionReceipt`. |
| **Action Timeline** | `GET /v1/actions/{receipt_id}/explain` | Reconstructs what rule applied, what balance was seen, who approved it, whether anything changed mid-flight, and the linked receipts. |
| **Stopped — policy or balance changed** | `aborted_stale_precondition` | One or more required facts or downstream CAS/ETag checks changed between prepare and commit. |
| **Stopped — approval was revoked** | `aborted_revoked_acl` | Tenant ACL or delegated user authorization changed between prepare and commit. |
| **Completed (target app could not double-check rules)** | `committed_unconditional_warning` | Engine checks passed, but the downstream tool lacked enforced CAS/ETag support. |
| **Pending Agent Proposals** | `POST /v1/tasks` · `propose` · `merge` | Source-cited candidate updates held outside `world` truth until re-validated and approved by a person. |

## Step-by-step Pre-Action Checks (HTTP API)

### 1. Prepare the action (`POST /v1/actions/prepare`)

Call `POST /v1/actions/prepare` before invoking a consequential downstream tool. Pass the delegated customer or employee token in `X-Geometer-Act-As` so the engine applies mandatory `agent ∩ user` scoping:

```http
POST /v1/actions/prepare HTTP/1.1
Authorization: Bearer gm_mem_agent_demo_key
X-Geometer-Act-As: user_token_cust_418
Content-Type: application/json

{
  "action_kind": "billing.issue_credit",
  "target_entity_ids": ["customer_418"],
  "branch_id": "india_retail",
  "query": "Issue ₹5,000 support credit under India Retail policy",
  "ttl_ms": 60000,
  "source_enforcement_mode": "enforced_cas"
}
```

The response includes:

- **`context_receipt`** — a signed `ContextReceipt` covering the exact authorized facts returned for that principal, branch, and customer.
- **`acl_revision_prepared`** — the tenant ACL and delegation revision active at prepare time.
- **`valid_until_ms`** — short-lived authorization deadline (`prepared_at_ms + ttl_ms`).
- **`preconditions[]`** — an explicit list of `ActionPrecondition` entries (`fact_id`, `fact_digest`, `entity_id`, `predicate`, `expected_valid_from`, `expected_recorded_at`, and optional `external_version_token` / ETag) that must still hold when the tool commits.

### 2. Run the downstream tool conditionally

When your billing service, ERP, or ledger supports conditional writes (`enforced_cas` — such as SQL `WHERE version = ?`, HTTP `If-Match` ETags, or optimistic concurrency tokens), pass the returned preconditions into that write transaction.

If the downstream system does not support conditional writes, declare `source_enforcement_mode` honestly as `advisory_only` or `unknown` (see [Legacy tools without conditional writes](#legacy-tools-without-conditional-writes)).

### 3. Record the commit and sign an `ActionReceipt` (`POST /v1/actions/commit`)

Immediately after the tool runs (or aborts), call `POST /v1/actions/commit` with the prepared bundle reference, downstream conditional-write result, `source_enforcement_mode`, and optional `external_commit_ref` or `abort_reason`:

```http
POST /v1/actions/commit HTTP/1.1
Authorization: Bearer gm_mem_agent_demo_key
X-Geometer-Act-As: user_token_cust_418
Content-Type: application/json

{
  "context_receipt_id": "rcpt_ctx_0194...",
  "action_kind": "billing.issue_credit",
  "target_entity_ids": ["customer_418"],
  "acl_revision_prepared": 14,
  "valid_until_ms": 1796891520000,
  "preconditions": [
    {
      "fact_id": "fact_credit_cap_418",
      "fact_digest": "8f2a...",
      "entity_id": "customer_418",
      "predicate": "billing.remaining_credit_inr",
      "expected_valid_from": 1796800000000,
      "expected_recorded_at": 1796800000000,
      "external_version_token": "etag-v7"
    }
  ],
  "downstream_cas_ok": true,
  "source_enforcement_mode": "enforced_cas",
  "external_commit_ref": "billing_tx_9021"
}
```

The commit evaluator runs deterministically in fixed order before signing the `ActionReceipt`:

1. **Expiry check:** If `committed_at_ms > valid_until_ms` → `aborted_expired`.
2. **Permission / delegation check:** If `acl_revision_committed != acl_revision_prepared` → `aborted_revoked_acl`.
3. **Precondition & downstream CAS check:** If any precondition fact changed in memory or `downstream_cas_ok` is `false` → `aborted_stale_precondition`.
4. **Enforced CAS commit:** If `source_enforcement_mode == "enforced_cas"` → `committed`.
5. **Unconditional warning commit:** If `source_enforcement_mode` is `"advisory_only"` or `"unknown"` → `committed_unconditional_warning`.

### 4. Reconstruct any disputed action (`GET /v1/actions/{receipt_id}/explain`)

If a customer, finance reviewer, or auditor disputes the ₹5,000 credit a week later, one lookup reconstructs the full timeline:

```http
GET /v1/actions/act_0194.../explain HTTP/1.1
Authorization: Bearer gm_mem_curator_demo_key
```

The response returns the signed `ActionReceipt`, the linked `ContextReceipt`, the exact policy and balance preconditions active at prepare time, `acl_revision_prepared` vs. `acl_revision_committed`, the commit outcome, and any `abort_reason` or `external_commit_ref`.

## MCP tools (`geometer_prepare_action` and `geometer_commit_action`)

Agents connected over local stdio (`geometer-memory mcp`) or Remote OAuth MCP (`/mcp`) use the same two-step flow through scoped MCP tools:

- **`geometer_prepare_action`** — runs the Pre-Action Check under the caller's `agent ∩ user` scope, returning authorized facts, preconditions, `valid_until_ms`, and the signed `ContextReceipt`.
- **`geometer_commit_action`** — records whether the downstream tool succeeded or aborted, evaluates TTL, ACL revision, and preconditions, and returns the signed `ActionReceipt`.

Every MCP call carries the active OAuth or API-key principal identity; users outside an allowed group are refused before any facts or preconditions are returned.

## Legacy tools without conditional writes

Many real-world billing APIs, ticketing tools, and SaaS connectors do not accept atomic compare-and-swap (CAS) predicates, `If-Match` ETags, or version tokens.

Geometer Memory and GeometerDB never pretend an unconditional tool call had atomic CAS enforcement:

- If `source_enforcement_mode` is `advisory_only` or `unknown`, the engine records `outcome = "committed_unconditional_warning"` even when all internal precondition checks passed.
- The offline verifier rejects any `ActionReceipt` that claims `outcome = "committed"` with a `source_enforcement_mode` other than `enforced_cas` (`counterexample`), and likewise rejects `committed_unconditional_warning` paired with `enforced_cas`.
- Every verification report on a non-CAS action emits an explicit untested-boundary note stating that concurrent external modification between prepare and commit cannot be ruled out by the receipt alone.

## Offline `ActionReceipt` verification and honest boundaries

An `ActionReceipt` (`kind = "action_receipt"`, schema `geometer-memory-attest/1`) is canonicalized with RFC 8785 JCS and signed with `Ed25519` using the same domain-separated envelope as `ContextReceipt` (see [Verify receipts offline](/memory/verify/)).

Verify an `ActionReceipt` offline — optionally cross-checking it against its paired `ContextReceipt`:

```bash
# Using the Geometer Memory verifier
memory-verify auto --pubkey "$GEOMETER_MEMORY_PUBKEY" --json ./action_receipt.json

# Using the GeometerDB CLI with paired ContextReceipt cross-check
geometerdb verify ./action_receipt.json --context ./context_receipt.json --pubkey "$GEOMETER_MEMORY_PUBKEY"
```

The verifier checks:

- Valid `Ed25519` signature over the canonical JCS payload matching the pinned `--pubkey`.
- Presence and SHA-256 format of `context_receipt_hash`, `taxonomy_snapshot_id`, `memory_snapshot_id`, and `prev_receipt_hash` when chained.
- Monotonic ACL revisions (`acl_revision_committed >= acl_revision_prepared`) and TTL compliance (`committed_at_ms <= valid_until_ms` for `committed` outcomes).
- Strict consistency between `outcome` and `source_enforcement_mode` (`committed` requires `enforced_cas`).
- When paired with the `ContextReceipt`, exact digest match against `context_receipt_hash` and `context_receipt_id`.

### Receipt honesty boundaries

A signed `ContextReceipt` or `ActionReceipt` proves **what Geometer Memory / GeometerDB signed as returned or recorded**. It does *not* prove:

- What else entered the language model's system prompt or conversation outside Geometer Memory.
- Online ledger completeness or whether the signing key was later revoked.
- Downstream database atomicity when `source_enforcement_mode` is `advisory_only` or `unknown`.
- Physical erasure of cold offline backups that predate a deletion event.

## Task-scoped Proposed Agent Writes (`POST /v1/tasks` and `merge`)

When an agent learns something new during a workflow — such as a support promise in a customer ticket or a suspected policy update — it should never silently mutate official `world` facts. Instead, it writes inside an isolated task that is re-validated before merge:

1. **Open a task (`POST /v1/tasks`):** Pins the task to the tenant's live `base_snapshot_id` and `base_acl_revision` under the acting `agent ∩ user` scope.
2. **Attach cited proposals (`POST /v1/tasks/{task_id}/propose`):** Each `ProposedDelta` names the target `entity_id`, `predicate`, `value_json`, target epistemic `plane`, `sensitivity`, referenced fact IDs, and mandatory source provenance (`episode_sha256`, `span_start`, `span_end`, `extractor_id`).
3. **Re-validate and merge (`POST /v1/tasks/{task_id}/merge`):** The engine re-checks live principal authorization, delegation validity, tenant ACL revision, snapshot freshness for referenced facts, and `world`-plane conflicts in strict precedence order:

| Merge disposition | Trigger condition | Resulting state |
| --- | --- | --- |
| **`rejected_revoked`** | Principal access was revoked, delegated authorization ended, or `current_acl_revision != base_acl_revision`. | Proposal rejected; no memory state changed. |
| **`rejected_stale`** | One or more referenced policy or subject facts changed between `base_snapshot_id` and `current_snapshot_id`. | Proposal rejected; agent must re-read current truth before proposing again. |
| **`quarantined`** | Proposal targets the `world` plane, conflicts with an active `world` fact, touches a guarded predicate, or lacks `episode_sha256` provenance. | Routed to the human review inbox (`world` remains untouched until a human curator promotes or rejects it). |
| **`accepted`** | Fresh, authorized, source-cited `observation` or `opinion` delta with no `world` conflict. | Committed to the target non-`world` plane with full lineage. |

Human reviewers inspect quarantined task proposals side by side with the highlighted source ticket or document quote in the Console's review inbox, then approve, reject, or keep as a working note.

## Related docs

- [GeometerDB](/memory/geometerdb/) — the embeddable engine underneath Pre-Action Checks and Proposed Writes, CLI quickstart, and measured benchmarks.
- [Write & Read Guard](/memory/write-guard/) — the four epistemic planes, 5-tier authority lattice, protected namespaces, and `agent ∩ user` Access Control.
- [Verify receipts offline](/memory/verify/) — CLI and WebAssembly verification for `ContextReceipt`, `ActionReceipt`, `SnapshotManifest`, `ErasureReceipt`, and hash chains.
