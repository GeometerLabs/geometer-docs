---
title: "Check the rule again before acting"
description: "A price, a limit or an approval can change while AI is still working. Memory looks at it once more at the last moment."
---

An AI reads a rule, works for a minute and then acts. In that minute the rule can change. Take a support credit of ₹5,000. Your finance team may lower the limit, another ticket may use up what was left, or a manager may take the approval back.

Memory looks at the rule, the limit and the approval once more at the last moment. If one of them changed, Memory refuses the action and writes down why. Some tools cannot wait for such a check, and [this page says what happens with them](#legacy-tools-without-conditional-writes).

<details>
<summary>In technical terms</summary>

**Pre-Action Checks** and **Proposed Changes** work on top of the [Who may read and write](/memory/write-guard/) and [GeometerDB](/memory/geometerdb/).

- **Before acting**, `prepare_action` persists a durable `prepared_action_id` binding principal, delegation, target entities, canonical `args_digest`, ACL revision, full canonical preparation intent (`PrepareIntentFingerprint`), dual-scope required evidence preconditions (`ValidityScope`), and a signed `ContextReceipt`. Idempotent prepare retries return the exact original bundle even after a policy update, changed intent on the same key returns `409 Conflict`, and missing or unauthorized required evidence fails closed.
- **At commit and reconciliation time**, `commit_action_atomic` runs inside a single database transaction for idempotent retries and concurrent double-commit safety, separates server `received_at_ms` from trusted connector `executed_at_ms` (`ClockSource`), distinguishes historical `CaseTime` facts from `ExecutionTime` approvals, and records `awaiting_reconciliation` whenever an external system timed out or committed after a local check expired or went stale — instead of falsely claiming the action was blocked. Later, `reconcile_action` (`POST /v1/actions/reconcile` / `geometerdb reconcile-action`) settles an `awaiting_reconciliation` action atomically with a signed resolution receipt (`supersedes_receipt_id`) while preserving both events in `explain_action`.
- **When writing back**, the agent does not overwrite official `world` records. It attaches cited proposals to an open task, and `merge_task_atomic` re-validates live permissions and snapshots in a single transaction with deterministic proposal fact IDs — sending any `world` change or conflict to the human review inbox.

</details>

## The words on screen and what they mean {#plain-english-terms-and-api-mapping}

The Console has a Simple mode with everyday labels:

- **Pre-Action Check** looks at the rule before anything happens.
- **Action Commit & Receipt** looks again, and records what happened.
- **Reconciliation Resolution** closes a case that was left open.
- **Action Timeline** shows the whole story of one action later.
- The three **Stopped** labels say why the tool did not act: a fact changed, permission was taken away, or the time ran out.
- **Completed (target app could not double-check rules)** means that the checks passed, but the other program could not check again as it wrote.
- **Needs manual reconciliation** means that the other system may already have acted, and a person has to sort it out.
- **Pending Agent Proposals** are changes that an agent suggests and a person has not yet approved.

<details>
<summary>Each label and its name in the program</summary>

In the embedded Console's Simple mode, non-technical teams see everyday labels mapped directly to the underlying engine operations and outcomes:

| Simple mode label | Engine operation or status | What it means |
| --- | --- | --- |
| **Pre-Action Check** | `prepare_action`, `POST /v1/actions/prepare`, MCP `geometer_prepare_action`, CLI `geometerdb check-action` | Persists a durable `prepared_action_id` binding principal, delegation, targets, canonical `args_digest`, `PrepareIntentFingerprint`, dual-scope required evidence (`ValidityScope`), and a signed `ContextReceipt`. Returns exact original bundle on idempotent retry, `409 Conflict` on changed intent, and fails closed if required evidence is missing or unauthorized. |
| **Action Commit & Receipt** | `commit_action`, `POST /v1/actions/commit`, MCP `geometer_commit_action`, CLI `geometerdb commit-action` | Re-checks TTL, ACL revision, `args_digest`, `ValidityScope` preconditions, distinct `received_at_ms` / `executed_at_ms` (`ClockSource`), and downstream outcome inside a single atomic transaction, then signs an idempotent `ActionReceipt`. |
| **Reconciliation Resolution** | `reconcile_action`, `POST /v1/actions/reconcile`, CLI `geometerdb reconcile-action` | Atomically settles an `awaiting_reconciliation` action with a signed resolution receipt (`supersedes_receipt_id`) while preserving both the initial and resolution receipts in the audit chain. |
| **Action Timeline** | `GET /v1/actions/{receipt_id}/explain`, CLI `geometerdb explain-action` | Reconstructs what rule applied, what balance was seen, who approved it, whether anything changed mid-flight, and all linked receipts (including initial and resolution receipts when reconciled). |
| **Stopped — policy or balance changed** | `aborted_stale_precondition` | The external tool did not commit because one or more required facts expired, changed, or failed downstream CAS/ETag checks between prepare and commit. |
| **Stopped — approval was revoked** | `aborted_revoked_acl` | The external tool did not commit because tenant ACL or delegated user authorization changed between prepare and commit. |
| **Stopped — authorization window expired** | `aborted_expired` | The external tool did not commit because the short-lived `valid_until_ms` authorization deadline elapsed before commit. |
| **Completed (target app could not double-check rules)** | `committed_unconditional_warning` | Engine checks passed, but the downstream tool lacked enforced CAS/ETag support (`advisory_only` or `unknown`). |
| **Needs manual reconciliation** | `awaiting_reconciliation` | The external system already committed (or timed out ambiguously) after a local precondition expired, ACL changed, or `args_digest` mismatched. Recorded honestly instead of falsely reporting the action as blocked. |
| **Pending Agent Proposals** | `POST /v1/tasks`, `propose`, `merge`, CLI `geometerdb task` | Source-cited candidate updates held outside `world` truth until atomically re-validated and approved by a person. |

</details>

## The two steps: check, then record {#bound-prepared-actions--commit-time-safety}

Your program asks Memory before it calls the tool that acts. After the tool ran, or did not, your program tells Memory what happened.

### 1. Check before the tool runs (`prepare_action` / `POST /v1/actions/prepare`) {#1-prepare-and-bind-the-action-prepare_action--post-v1actionsprepare}

Say what you want to do, for whom, and which facts it depends on, such as the credit limit. If one of those facts is missing or the caller may not see it, Memory refuses here. The check is valid for a short time only.

Call `prepare_action` (or `POST /v1/actions/prepare`, MCP `geometer_prepare_action`, or `geometerdb check-action`) before a tool that does something that matters. Pass the customer’s or employee’s token in `X-Geometer-Act-As`, so that only what both the agent and that person may see is used:

```http
POST /v1/actions/prepare HTTP/1.1
Authorization: Bearer gm_mem_agent_demo_key
X-Geometer-Act-As: user_token_cust_418
Content-Type: application/json

{
  "action_kind": "billing.issue_credit",
  "target_entity_ids": ["customer_418", "policy_india_credit_v1"],
  "branch_id": "india_retail",
  "query": "Can I issue a 5000 INR credit?",
  "ttl_ms": 60000,
  "source_enforcement_mode": "enforced_cas",
  "required_evidence": [
    {
      "entity_id": "policy_india_credit_v1",
      "predicate": "policy.max_credit_inr",
      "validity_scope": "case_time"
    },
    {
      "entity_id": "customer_418",
      "predicate": "billing.remaining_credit_inr",
      "validity_scope": "execution_time"
    }
  ],
  "args_json": { "amount_inr": 5000 }
}
```

<details>
<summary>In technical terms</summary>

The persisted prepared bundle binds and returns:

- **`prepared_action_id`**: durable database handle (`prep_...`) referenced at commit time so callers do not pass mutable precondition blobs back and forth.
- **`context_receipt`**: a signed `ContextReceipt` covering the exact authorized facts returned for that principal, branch, and customer.
- **`args_digest`**: canonical RFC 8785 JCS SHA-256 digest of `args_json`, verified at commit time so parameters cannot drift between prepare and execute.
- **`acl_revision_prepared`**: the tenant ACL and delegation revision active at prepare time.
- **`valid_until_ms`**: short-lived authorization deadline (`prepared_at_ms + ttl_ms`).
- **`preconditions[]`**: explicit `ActionPrecondition` entries (`fact_id`, `fact_digest`, `entity_id`, `predicate`, `expected_valid_from`, `expected_valid_to`, `expected_recorded_at`, `validity_scope`, and optional `external_version_token` / ETag).

**Fail-closed required evidence & dual-scope deduplication:** Every entry in `required_evidence` must resolve to an authorized fact meeting any optional `min_authority` threshold. If a required policy, cap, or approval is missing, expired, or outside the caller's `agent ∩ user` scope, `prepare_action` refuses preparation rather than issuing an incomplete bundle. Evidence is deduplicated by `(entity_id, predicate, validity_scope, fact_id)` so the same policy fact can be pinned at both `case_time` and `execution_time` without colliding.

**Canonical intent fingerprinting (`PrepareIntentFingerprint`):** When `idempotency_key` is supplied, GeometerDB fingerprints the full canonical preparation intent (action kind, targets, canonical args, required evidence, enforcement mode, branch/subject scope, and query). Retrying with the same key and matching intent returns the exact original `authorized_facts`, `preconditions`, and signed `ContextReceipt` even if a policy changed in the meantime; reusing the same key with changed intent fails with `409 Conflict`.

**`ValidityScope` (`case_time` vs. `execution_time`):**

- `case_time` checks that a historical fact (for example, the policy in force when an order or dispute occurred) has not been retracted or superseded for that historical timestamp.
- `execution_time` (default) checks that a live balance, limit, or approval is still active and within its `valid_to` window at `committed_at_ms` (or trusted connector `executed_at_ms`), catching natural expiry before the tool executes.

</details>

### 2. Let the tool act only if nothing changed {#2-run-the-downstream-tool-conditionally}

Some billing systems can refuse a write when the data changed in the meantime. If yours can, give it what the check returned. If it cannot, say so.

When your billing service, ERP or ledger supports conditional writes (`enforced_cas`, such as SQL `WHERE version = ?`, HTTP `If-Match` ETags or optimistic concurrency tokens), pass the returned preconditions into that write transaction.

If the downstream system does not support conditional writes, declare `source_enforcement_mode` honestly as `advisory_only` or `unknown` (see [Legacy tools without conditional writes](#legacy-tools-without-conditional-writes)).

### 3. Write down what happened (`commit_action` / `POST /v1/actions/commit`) {#3-record-the-commit-atomically-by-prepared_action_id-commit_action--post-v1actionscommit}

Right after the tool ran or stopped, report the result honestly. Memory looks at the rule, the limit and the approval again and signs a record. Sending the same report twice gives the same record, not a second one.

Commit by `prepared_action_id`, along with the honest `external_outcome` (`confirmed_committed`, `confirmed_aborted`, or `awaiting_reconciliation`) and optional `args_digest`:

```http
POST /v1/actions/commit HTTP/1.1
Authorization: Bearer gm_mem_agent_demo_key
X-Geometer-Act-As: user_token_cust_418
Content-Type: application/json

{
  "prepared_action_id": "prep_0194...",
  "external_outcome": {
    "status": "confirmed_committed",
    "commit_ref": "ledger_tx_1001"
  },
  "args_digest": "e3b0c442..."
}
```

Or from the GeometerDB CLI without managing intermediate JSON files (see [GeometerDB quickstart](/memory/geometerdb/#install-locally)):

```bash
geometerdb commit-action \
  --db ./demo.sqlite \
  --id <PREPARED_ACTION_ID> \
  --outcome committed \
  --ref ledger_tx_1001 \
  --args-json '{"amount_inr":5000}' \
  --out ./action_receipt.json
```

<details>
<summary>How the result is decided</summary>

`commit_action_atomic` runs inside a single database transaction so concurrent callers cannot double-commit and retries with the same `prepared_action_id` idempotently return the exact same signed `ActionReceipt`.

**Distinct execution vs. receipt clocks (`ClockSource`):** GeometerDB records server `received_at_ms` distinctly from trusted connector `executed_at_ms` alongside `ClockSource` (`server_clock` vs. `trusted_connector`). For delayed webhooks or connector reports, pass `--connector-id <id> --executed-at <unix_ms>` (or `executed_at_ms` + `clock_source: "trusted_connector"` via HTTP/Rust) so the engine separates when the downstream action executed from when the report reached GeometerDB.

Evaluation proceeds deterministically:

1. **Idempotent replay check:** If `prepared_action_id` was already finalized, return the persisted `ActionReceipt` unchanged.
2. **Local validation checks:** Verify TTL (`valid_until_ms`), `acl_revision_committed == acl_revision_prepared`, matching `args_digest` (when bound), and every `ActionPrecondition` under its `ValidityScope` (`case_time` vs. `execution_time`, including natural `valid_to` expiry).
3. **Honest external-outcome reconciliation:**
   - If the external system reported `awaiting_reconciliation` (timeout or ambiguous result), record **`awaiting_reconciliation`**.
   - If the external system reported `confirmed_committed` **after** any local check failed (expired TTL, revoked ACL, expired/stale precondition, or `args_digest` mismatch), record **`awaiting_reconciliation`** rather than falsely reporting the action as aborted or blocked.
   - If the external system reported `confirmed_aborted`, record **`aborted_expired`**, **`aborted_revoked_acl`**, or **`aborted_stale_precondition`** according to the failing check.
4. **Clean commit outcomes:** When all local checks pass and `external_outcome` is `confirmed_committed`, record **`committed`** for `enforced_cas`, or **`committed_unconditional_warning`** for `advisory_only` / `unknown`.

</details>

### 3b. Close a case that is still open (`reconcile_action` / `POST /v1/actions/reconcile`) {#3b-settle-awaiting_reconciliation-atomically-reconcile_action--post-v1actionsreconcile}

Sometimes nobody knows yet whether the payment went through. When a webhook, your ledger or a person confirms it, record the answer. The first record stays as it was.

When an action that timed out or happened outside this flow is later confirmed, settle it with `reconcile_action` (`POST /v1/actions/reconcile` or `geometerdb reconcile-action`):

```http
POST /v1/actions/reconcile HTTP/1.1
Authorization: Bearer gm_mem_curator_demo_key
Content-Type: application/json

{
  "prepared_action_id": "prep_0194...",
  "external_outcome": {
    "status": "confirmed_committed",
    "commit_ref": "ledger_tx_1001"
  },
  "connector_id": "billing_ledger_webhook",
  "executed_at_ms": 1700000011200,
  "clock_source": "trusted_connector"
}
```

Or from the GeometerDB CLI:

```bash
geometerdb reconcile-action \
  --db ./demo.sqlite \
  --id <PREPARED_ACTION_ID> \
  --outcome committed \
  --ref ledger_tx_1001 \
  --connector-id billing_ledger_webhook \
  --executed-at 1700000011200 \
  --out ./reconciled_receipt.json
```

`reconcile_action` issues a new signed resolution `ActionReceipt` carrying `supersedes_receipt_id` pointing to the original `awaiting_reconciliation` receipt. Neither receipt is overwritten. Both events stay in the audit chain and appear together in `explain_action`.

### 4. Look back at a disputed action (`GET /v1/actions/{receipt_id}/explain`) {#4-reconstruct-any-disputed-action-get-v1actionsreceipt_idexplain}

A week later a customer or an auditor disputes the ₹5,000 credit. One request shows which rule applied, what balance was seen and what happened.

The request:

```http
GET /v1/actions/act_0194.../explain HTTP/1.1
Authorization: Bearer gm_mem_curator_demo_key
```

The response returns the signed `ActionReceipt`, the linked `ContextReceipt`, the exact policy and balance preconditions active at prepare time, `acl_revision_prepared` vs. `acl_revision_committed`, server `received_at_ms` vs. connector `executed_at_ms` (`clock_source`), the commit outcome, any `abort_reason` or `external_commit_ref`, and, when reconciled, both the initial `awaiting_reconciliation` receipt and the superseding resolution receipt (`supersedes_receipt_id`).

## The same two steps for an AI assistant (`geometer_prepare_action` and `geometer_commit_action`) {#mcp-tools-geometer_prepare_action-and-geometer_commit_action}

An AI assistant connected through MCP can do the check and the report itself. It gets no more rights than its key and user have.

<details>
<summary>In technical terms</summary>

Agents connected over local stdio (`geometer-memory mcp`) or Remote OAuth MCP (`/mcp`) use the same two-step flow through scoped MCP tools:

- **`geometer_prepare_action`**: runs the Pre-Action Check under the caller's `agent ∩ user` scope, persisting `prepared_action_id` and returning authorized facts, preconditions, `valid_until_ms`, and the signed `ContextReceipt`.
- **`geometer_commit_action`**: records whether the downstream tool committed, aborted, or timed out, evaluates TTL, ACL revision, `args_digest`, and `ValidityScope` preconditions atomically, and returns the signed `ActionReceipt`.

Every MCP call carries the active OAuth or API-key principal identity; users outside an allowed group are refused before any facts or preconditions are returned.

</details>

## Older tools that cannot check again as they write {#legacy-tools-without-conditional-writes}

Many billing and ticket tools cannot refuse a write when the data changed. Memory still does its own checks, but it cannot stop a change that happens in the last moment. It says so in the record, as `committed_unconditional_warning`.

<details>
<summary>In technical terms</summary>

Many real-world billing APIs, ticketing tools, and SaaS connectors do not accept atomic compare-and-swap (CAS) predicates, `If-Match` ETags, or version tokens.

Geometer Memory and GeometerDB never pretend an unconditional tool call had atomic CAS enforcement:

- If `source_enforcement_mode` is `advisory_only` or `unknown`, the engine records `outcome = "committed_unconditional_warning"` even when all internal precondition checks passed.
- The offline verifier rejects any `ActionReceipt` that claims `outcome = "committed"` with a `source_enforcement_mode` other than `enforced_cas` (`counterexample`), and likewise rejects `committed_unconditional_warning` paired with `enforced_cas`.
- Every verification report on a non-CAS action emits an explicit untested-boundary note stating that concurrent external modification between prepare and commit cannot be ruled out by the receipt alone.

</details>

## Check the record, and what it cannot show {#offline-actionreceipt-verification-and-honest-boundaries}

The record of an action is called an `ActionReceipt`. You can check it on your own computer, without a network.

<details>
<summary>In technical terms</summary>

An `ActionReceipt` (`kind = "action_receipt"`, schema `geometer-memory-attest/1`) is canonicalized with RFC 8785 JCS and signed with `Ed25519` using the same domain-separated envelope as `ContextReceipt` (see [Check a signed record](/memory/verify/)).

</details>

Verify an `ActionReceipt` offline, optionally cross-checking it against its paired `ContextReceipt`:

```bash
# Using the Geometer Memory verifier
memory-verify auto --pubkey "$GEOMETER_MEMORY_PUBKEY" --json ./action_receipt.json

# Using the GeometerDB CLI (standalone or paired with a ContextReceipt)
geometerdb verify ./action_receipt.json
geometerdb verify ./action_receipt.json --context ./context_receipt.json --pubkey "$GEOMETER_MEMORY_PUBKEY"
```

The verifier checks:

- Valid `Ed25519` signature over the canonical JCS payload matching the pinned `--pubkey`.
- Presence and SHA-256 format of `context_receipt_hash`, `taxonomy_snapshot_id`, `memory_snapshot_id`, and `prev_receipt_hash` when chained.
- Monotonic ACL revisions (`acl_revision_committed >= acl_revision_prepared`) and TTL compliance (`committed_at_ms <= valid_until_ms` for `committed` outcomes).
- Consistency between `outcome` and `source_enforcement_mode` (`committed` requires `enforced_cas`).
- When paired with the `ContextReceipt`, exact digest match against `context_receipt_hash` and `context_receipt_id`.

### What a signed record does not show {#receipt-honesty-boundaries}

A signed `ContextReceipt` or `ActionReceipt` shows what Geometer Memory or GeometerDB signed as returned or recorded. It does **not** show:

- What else entered the language model's system prompt or conversation outside Geometer Memory.
- Online ledger completeness or whether the signing key was later revoked.
- Downstream database atomicity when `source_enforcement_mode` is `advisory_only` or `unknown`.
- Physical erasure of cold offline backups that predate a deletion event.

## How an agent suggests a change (`POST /v1/tasks` and `merge`) {#task-scoped-proposed-agent-writes-post-v1tasks-and-merge}

An agent may learn something new, such as a promise that support made in a ticket. It cannot write that into your official facts. It puts a suggestion, with its source, into a task. Anything that would change an official fact waits for a person.

<details>
<summary>In technical terms</summary>

When an agent learns something new during a workflow, such as a support promise in a customer ticket or a suspected policy update, it should never silently mutate official `world` facts. Instead, it writes inside an isolated task that is re-validated atomically before merge:

1. **Open a task (`POST /v1/tasks`):** Pins the task to the tenant's live `base_snapshot_id` and `base_acl_revision` under the acting `agent ∩ user` scope.
2. **Attach cited proposals (`POST /v1/tasks/{task_id}/propose`):** Each `ProposedDelta` names the target `entity_id`, `predicate`, `value_json`, target epistemic `plane`, `sensitivity`, referenced fact IDs, and mandatory source provenance (`episode_sha256`, `span_start`, `span_end`, `extractor_id`).
3. **Re-validate and merge atomically (`merge_task_atomic` / `POST /v1/tasks/{task_id}/merge`):** Runs inside a single database transaction with idempotent retries and deterministic proposal fact IDs. The engine re-checks live principal authorization, delegation validity, tenant ACL revision, snapshot freshness for referenced facts, and `world`-plane conflicts in strict precedence order:

| Merge disposition | Trigger condition | Resulting state |
| --- | --- | --- |
| **`rejected_revoked`** | Principal access was revoked, delegated authorization ended, or `current_acl_revision != base_acl_revision`. | Proposal rejected; no memory state changed. |
| **`rejected_stale`** | One or more referenced policy or subject facts changed between `base_snapshot_id` and `current_snapshot_id`. | Proposal rejected; agent must re-read current truth before proposing again. |
| **`quarantined`** | Proposal targets the `world` plane, conflicts with an active `world` fact, touches a guarded predicate, or lacks `episode_sha256` provenance. | Routed to the human review inbox (`world` remains untouched until a human curator promotes or rejects it). |
| **`accepted`** | Fresh, authorized, source-cited `observation` or `opinion` delta with no `world` conflict. | Committed atomically to the target non-`world` plane with deterministic fact IDs and full lineage. |

</details>

When a customer asks to be deleted (`forget_subject`), suggestions about them are deleted too.

<details>
<summary>In technical terms</summary>

GeometerDB atomically purges both pending and merged task proposals, quarantine copies and prepared actions alongside facts, persisted `search_text`, edges, experience logs and episodes across all 7 subject-bearing tables.

</details>

In the Console’s review inbox, a person sees each waiting suggestion next to the ticket or document it came from, and approves it, rejects it or keeps it as a working note.

## Related docs {#related-docs}

- [GeometerDB](/memory/geometerdb/): the embeddable engine underneath Pre-Action Checks and Proposed Writes, CLI quickstart, Rust API, and measured benchmarks.
- [Who may read and write](/memory/write-guard/): the four kinds of facts, who may replace what, protected namespaces, and `agent ∩ user` Access Control.
- [Check a signed record](/memory/verify/): CLI and WebAssembly verification for `ContextReceipt`, `ActionReceipt`, `SnapshotManifest`, `ErasureReceipt`, and hash chains.
