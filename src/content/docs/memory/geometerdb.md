---
title: "GeometerDB"
description: "The open-source (v0.1.0-alpha, Apache-2.0) verifiable, policy-aware database engine under Geometer Memory: versioned SQLite/PostgreSQL migrations, bound Pre-Action Checks with atomic reconciliation, simplified CLI quickstart, and measured SQLite WAL scoped-read benchmarks."
---

**GeometerDB** is a **verifiable, policy-aware database for AI agents** — built to store and serve the facts an agent can safely rely on *before* taking a real-world action, and to prove afterward why it acted.

It is the open-source embeddable database engine underneath **Geometer Memory** ([memory.geometer.dev/db](https://memory.geometer.dev/db)).

> **Current release status (`v0.1.0-alpha`, Apache-2.0):** GeometerDB is open source under the **Apache-2.0** license on GitHub at [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb). The workspace is verified by **116 passing Rust tests** (including a 14-scenario billing credit pilot, SQLite/PostgreSQL `backend_parity` suite with a populated `efdcebc` previous-release `v1 -> v3` upgrade test, and core/verify/sql/index/storage tests) and **6/6 automated workspace gates**. The local SQLite WAL 1x/10x/100x scoped-read benchmark measures **`0.24 ms` p95** at 100,000 unrelated tenant facts (`0.87x` growth, `1,418.7x` faster than legacy full-scan, `PASS (5/5)` exact fact and snapshot root parity). Live PostgreSQL 17 `FORCE ROW LEVEL SECURITY` ordered migrations (`v1 -> v3`), populated previous-release (`efdcebc`) upgrades, tenant isolation, and public-API parity run end-to-end in CI (`postgres:17`), and PostgreSQL latency can be benchmarked directly with `geometerdb bench scoped-read --postgres-url <url>`. All measurements and untested boundaries are tracked openly in [bench/scoped-read/RESULTS.md](https://github.com/GeometerLabs/geometerdb/blob/main/bench/scoped-read/RESULTS.md).

## What kind of database GeometerDB is (and is not)

Traditional relational databases store your company's transactions, vector databases search large document collections, and general AI memory tools help assistants recall chat history. GeometerDB sits at the **action trust boundary** where a stale policy, cross-customer leak, or unreviewed agent edit costs real money or fails an audit:

| Database type | Built for |
| --- | --- |
| **PostgreSQL / SQLite** | General application data and OLTP transactions |
| **Vector databases** (Pinecone, Qdrant, turbopuffer) | Fast similarity search over large document sets |
| **General AI memory tools** (Mem0, Letta, Zep) | Helping assistants remember past conversations and context |
| **GeometerDB** | **Trusted, permission-scoped, time-accurate facts for agents taking real actions** — runs embedded on a single SQLite WAL file or on top of your existing PostgreSQL with `FORCE ROW LEVEL SECURITY`, behind one `GeometerDb` API, with no separate graph cluster |

What GeometerDB is *not*:

- **Not a replacement for PostgreSQL** for everyday application tables — it runs directly on your existing PostgreSQL database or locally as a single SQLite WAL file.
- **Not a general chatbot RAG engine** — if an assistant only needs to remember casual chat preferences or search public docs, simpler tools are plenty.

## Core correctness properties

1. **Bound prepared actions, canonical intent fingerprinting & dual-scope evidence:** `prepare_action` persists a durable `prepared_action_id` binding principal, delegation, target entities, canonical `args_digest`, ACL revision, full canonical preparation intent (`PrepareIntentFingerprint`), and signed `ContextReceipt`. Idempotent prepare retries return the exact original `authorized_facts`, `preconditions`, and signed `ContextReceipt` even after a policy update, while changed intent on the same key returns a conflict (`409 Conflict`). Mandatory `required_evidence` fails closed if any required policy or approval is missing or unauthorized, and deduplicates evidence by `(entity_id, predicate, validity_scope, fact_id)` so the same policy can be pinned at both `case_time` and `execution_time`.
2. **Commit-time validity, distinct clocks & atomic reconciliation:** `ValidityScope` distinguishes historical case-time facts (`CaseTime`) from execution-time approvals (`ExecutionTime`), catching natural `valid_to` expiry before execution, while distinct server `received_at_ms` vs. trusted connector `executed_at_ms` + `ClockSource` (`server_clock` vs. `trusted_connector`) separate when an action executed from when a delayed report arrived. If an external system already committed after a local precondition expired or went stale (or timed out), GeometerDB records `AwaitingReconciliation` instead of falsely claiming the action was blocked; `reconcile_action` (`POST /v1/actions/reconcile` / `geometerdb reconcile-action`) settles it atomically with a signed resolution receipt (`supersedes_receipt_id`) while preserving both events in `explain_action`.
3. **Complete 7-table subject erasure:** `forget_subject` atomically purges facts (including persisted `search_text`), associative edges, experience logs, episodes, pending and merged task proposals, quarantine copies, and prepared actions — leaving zero residual subject payloads across all 7 tables even after reopening the database.
4. **Crash-safe atomic transitions & predictable restart search:** Single-transaction `commit_action_atomic`, `reconcile_action`, and `merge_task_atomic` provide idempotent retries and protect against concurrent double-commits with deterministic proposal fact IDs. Persisted `search_text` and automatic on-open/lazy tenant hydration reproduce identical BM25 ranking after restart without manual index rebuilds.
5. **Interchangeable SQLite & PostgreSQL API with ordered migrations (`v1 -> v3`):** `GeometerDb::open_sqlite`, `GeometerDb::open_in_memory`, and `GeometerDb::open_postgres` share one `GeometerDb` API, ordered versioned migrations (`v1 -> v3`, tracked in `schema_migrations`, inspectable via `db.schema_version()` and `geometerdb status`), and the `backend_parity` test suite — including automated tests and CI upgrading a populated previous-release (`efdcebc`) database and reopening it cleanly. Every CLI subcommand accepts `--postgres-url` alongside `--db`.

## How GeometerDB relates to Geometer Memory

**Geometer Memory** remains the single customer-facing enterprise product, built directly on **GeometerDB** so core policy, bitemporal, and receipt logic has one source of truth:

| Layer | Responsibility | Home |
| --- | --- | --- |
| **GeometerDB** *(`v0.1.0-alpha`, open source under Apache-2.0)* | Embeddable Rust engine with interchangeable SQLite WAL and PostgreSQL `FORCE ROW LEVEL SECURITY` backends and ordered versioned migrations (`v1 -> v3`): bitemporal EAVT facts, `O(1)` incremental 256-bucket snapshot roots, supplied taxonomy prefix cones and ACLs, epistemic Write & Read Guards, scoped reads with automatic restart BM25 hydration, 7-table subject erasure & per-subject `AES-256-GCM` crypto-shredding, [Pre-Action Checks and Proposed Writes](/memory/action-checks/) (durable `prepare_action` with `PrepareIntentFingerprint`, dual-scope `RequiredEvidence` & `ValidityScope`, canonical `args_digest`, atomic idempotent `commit_action` & `reconcile_action`, server vs. trusted-connector `ClockSource`, `AwaitingReconciliation`, `ActionReceipt`, atomic task-scoped merge), offline receipt verifier (`geometerdb-verify`), and the `geometerdb` CLI (`--db` or `--postgres-url`). | [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb) |
| **Geometer Memory** *(complete enterprise product)* | Built on GeometerDB: HTTP/gRPC and Remote OAuth 2.1 MCP server, SSO/OIDC + SCIM, SaaS and folder connectors, 5-step guided browser setup wizard, 5-view embedded Memory Visualiser & Quarantine Console (Simple and Technical modes), desktop packaging, and `trust-vault` / `trust-sealed` [Privacy modes](/memory/privacy-modes/). | [memory.geometer.dev/db](https://memory.geometer.dev/db) |

## 5-minute local quickstart (`billing-credit` demo)

Requires Rust `1.85+`. Every CLI subcommand accepts `--db <path>` (local SQLite WAL) or `--postgres-url <url>` (or `GEOMETERDB_POSTGRES_URL`). Clone [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb) and run the built-in `billing-credit` scenario (a support agent checking whether to issue Customer #418 a ₹5,000 credit under India Retail policy):

```bash
git clone https://github.com/GeometerLabs/geometerdb
cd geometerdb

# 1. Initialize a local SQLite WAL database with the billing-credit example
cargo run --release -p geometerdb-cli -- init \
  --db ./demo.sqlite \
  --demo billing-credit

# 2. Run a bound Pre-Action Check with mandatory evidence and argument digest
#    (prints `Prepared Action ID: prep_...` — no intermediate temp file required)
cargo run --release -p geometerdb-cli -- check-action \
  --db ./demo.sqlite \
  --agent agent_support_1 \
  --for customer_418 \
  --branch india_retail \
  --action billing.issue_credit \
  --target customer_418 \
  --target policy_india_credit_v1 \
  --require policy_india_credit_v1:policy.max_credit_inr \
  --require customer_418:billing.remaining_credit_inr:exec \
  --args-json '{"amount_inr":5000}' \
  --ask "Can I issue a 5000 INR credit?"

# 3. Record the downstream tool outcome by prepared action ID (`committed`, `aborted`, or `reconciling`).
#    For delayed webhooks from a trusted connector, pass `--connector-id <id> --executed-at <unix_ms>`
#    so execution time is recorded distinctly from server `received_at_ms`.
cargo run --release -p geometerdb-cli -- commit-action \
  --db ./demo.sqlite \
  --id <PREPARED_ACTION_ID> \
  --outcome committed \
  --ref ledger_tx_1001 \
  --args-json '{"amount_inr":5000}' \
  --out ./action_receipt.json

# 3b. If an action timed out (`--outcome reconciling`), settle it later with a signed resolution
#     receipt (`supersedes_receipt_id`) while preserving both events in the timeline:
# cargo run --release -p geometerdb-cli -- reconcile-action \
#   --db ./demo.sqlite \
#   --id <PREPARED_ACTION_ID> \
#   --outcome committed \
#   --ref ledger_tx_1001 \
#   --connector-id billing_ledger_webhook \
#   --executed-at 1700000011200 \
#   --out ./reconciled_receipt.json

# 4. Reconstruct the action timeline (shows all related receipts when reconciled) and verify offline
cargo run --release -p geometerdb-cli -- explain-action --db ./demo.sqlite <ACTION_RECEIPT_ID>
cargo run --release -p geometerdb-cli -- verify ./action_receipt.json
```

To test task-scoped proposed writes (where agent suggestions never overwrite official `world` records directly):

```bash
# Open a task pinned to the current snapshot root and ACL revision
geometerdb task open --db ./demo.sqlite --agent agent_support_1 --for customer_418

# Attach a source-cited proposal to the open task
geometerdb task propose \
  --db ./demo.sqlite \
  --agent agent_support_1 \
  --for customer_418 \
  --task <task_id> \
  --entity customer_418 \
  --predicate support.ticket_note \
  --value '"Promised callback before Friday"' \
  --plane observation \
  --episode-sha256 "<64-hex-ticket-sha256>"

# Re-validate live ACLs and snapshot freshness atomically at merge time
geometerdb task merge --db ./demo.sqlite --agent agent_support_1 --for customer_418 --task <task_id>
```

## Embedded Rust API (SQLite & PostgreSQL)

`GeometerDb` exposes the exact same public API over SQLite WAL (`GeometerDb::open_sqlite`), in-memory SQLite (`GeometerDb::open_in_memory`), and PostgreSQL with `FORCE ROW LEVEL SECURITY` (`GeometerDb::open_postgres`). Ordered versioned migrations (`v1 -> v3`, tracked in `schema_migrations`; inspectable via `db.schema_version()` and `geometerdb status`) upgrade previous-release databases in place, and startup automatically hydrates the in-memory BM25 index from persisted `search_text` and loads erased-subject masks so lexical search reproduces identical rankings across restarts without manual re-indexing:

```rust
use geometerdb_core::action::{
    compute_args_digest, ClockSource, ConditionalWriteSupport, ExternalOutcome, RequiredEvidence,
    ValidityScope,
};
use geometerdb_query::{ActionCommitRequest, ActionPrepRequest, GeometerDb, RecallRequest};
use serde_json::json;

// Open durable SQLite WAL (or swap in `GeometerDb::open_postgres(&pg_url, signing_key)`).
let db = GeometerDb::open_sqlite(std::path::Path::new("./demo.sqlite"), signing_key)?;

let args = json!({ "amount_inr": 5000 });
let mut recall = RecallRequest::action_grade("credit policy billing allowance", now_ms);
recall.subject_id = Some("customer_418".into());
recall.branch_id = Some("india_retail".into());

// 1. Prepare action: fails closed if required evidence is missing or unauthorized.
//    Idempotent retries with identical intent return the exact original bundle even after a policy update;
//    changed intent on the same idempotency_key returns a conflict (`409 Conflict`).
let prep = db.prepare_action(
    &principal,
    &ActionPrepRequest {
        recall,
        action_kind: "billing.issue_credit".into(),
        target_entity_ids: vec!["customer_418".into(), "policy_india_credit_v1".into()],
        ttl_ms: 60_000,
        source_enforcement_mode: ConditionalWriteSupport::EnforcedCas,
        required_evidence: vec![RequiredEvidence {
            entity_id: "policy_india_credit_v1".into(),
            predicate: "policy.max_credit_inr".into(),
            validity_scope: ValidityScope::ExecutionTime,
            min_authority: None,
        }],
        args_json: Some(args.clone()),
        idempotency_key: Some("credit-req-418-q4".into()),
        case_as_of: None,
    },
)?;

// 2. Execute downstream tool with prep.preconditions, then commit atomically by ID.
//    Retries return the exact same receipt (idempotent). If an external write committed
//    after a local precondition expired or went stale, GeometerDB records `AwaitingReconciliation` —
//    settle later via `db.reconcile_action(...)` while preserving both receipts in `explain_action`.
let commit = db.commit_action(&ActionCommitRequest {
    tenant_id: "tenant_acme_retail".into(),
    prepared_action_id: prep.prepared_action_id,
    external_outcome: ExternalOutcome::ConfirmedCommitted {
        commit_ref: Some("ledger_tx_1001".into()),
    },
    committed_at_ms: now_ms + 1_500,
    received_at_ms: Some(now_ms + 1_500),
    executed_at_ms: None,
    clock_source: Some(ClockSource::ServerClock),
    args_digest: Some(compute_args_digest(&args)?),
    principal_id: None,
    delegated_subject_id: None,
})?;

// 3. Complete 7-table subject erasure (facts + search_text, edges, experience, episodes,
//    pending & merged task proposals, quarantine copies, prepared actions) with zero-PII receipt.
let erasure_receipt = db.forget_subject(&admin_principal, "customer_418", "dsar-418", now_ms + 5_000)?;
```

See [Pre-Action Checks and Proposed Writes](/memory/action-checks/) for the full HTTP API, MCP tools, `AwaitingReconciliation` and `committed_unconditional_warning` semantics, and task merge dispositions.

## Measured scoped-read benchmark (SQLite WAL)

Every storage architecture choice in GeometerDB is settled by measurement rather than assumption. Below are the verified results from the local SQLite WAL scoped-read benchmark:

- **Backend:** SQLite WAL (local disk tempfile, Apple Silicon macOS)
- **Cache state:** warm page cache (3 warmup runs + 25 timed iterations per arm)
- **Workload:** 1 target customer (3 customer facts + 2 India Retail branch policy facts = **5 authorized facts**) held constant while scaling unrelated tenant customers/facts from 1,000 to 100,000.

| Scale | Unrelated Facts | Legacy Full-Scan p95 (ms) | GeometerDB Scoped p95 (ms) | Speedup (p95) | Parity |
| --- | ---: | ---: | ---: | ---: | --- |
| 1x | 1,000 | 2.12 | 0.28 | 7.7x | PASS (5/5) |
| 10x | 10,000 | 28.25 | 0.24 | 118.8x | PASS (5/5) |
| 100x | 100,000 | 343.91 | 0.24 | 1,418.7x | PASS (5/5) |

Key findings from this run:

- **`0.87x` scoped p95 scaling from 1x to 100x:** Scoped reads held at **`0.24 ms` p95** at 100,000 unrelated tenant facts compared with **`343.91 ms` p95** for a legacy full scan (**`161.91x`** full-scan growth, **`1,418.7x`** speedup at 100x).
- **Exact parity across all scales:** All 5 authorized facts matched (`PASS (5/5)`) on fact ID, fact digest, and `memory_snapshot_id` across 1x, 10x, and 100x.
- **Workspace verification:** `116` passing Rust tests (`14`-scenario billing credit pilot + SQLite/PostgreSQL `backend_parity` suite including populated `efdcebc` previous-release upgrade test + core/verify/sql/index/storage tests) and `6/6` automated workspace gates.
- **Why no custom storage format was needed on SQLite:** Splitting scoped retrieval into two $O(\log N)$ composite indexed seeks (tenant + subject + time, plus a partial index for tenant global policies) paired with $O(1)$ incremental 256-bucket snapshot roots keeps full ACL evaluation, bitemporal filtering, BM25, bounded k-hop PPR, Ed25519 signing, and audit-chain persistence flat as unrelated tenant data scales 100x.

### Honest untested boundaries

The table above measures **local SQLite WAL with a warm page cache** only:

- **Live PostgreSQL 17 with `FORCE ROW LEVEL SECURITY`:** Ordered migrations (`v1 -> v3`), populated previous-release (`efdcebc`) upgrade checks, tenant isolation, and full SQLite/PostgreSQL public-API parity run end-to-end in CI (`postgres:17`). Live PostgreSQL latency on your own hardware and network can be measured directly using `geometerdb bench scoped-read --postgres-url <url>`.
- **Cold-cache disk eviction:** The recorded SQLite WAL trial used a warm page cache; forced cold-cache eviction trials have not yet been run.
- **Multi-host network contention:** The recorded trial ran single-process interleaved writes on local disk, not multi-host network contention.

## Open-core boundary and receipt discipline

GeometerDB `v0.1.0-alpha` is published under the **Apache-2.0** license at [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb) with a clear boundary between the open engine and the Geometer Memory enterprise product:

1. **Permissive-only Apache-2.0 engine:** All standalone GeometerDB crates, the `geometerdb` CLI, and the `geometerdb-verify` offline receipt checker are Apache-2.0 with strictly permissive dependencies (zero AGPL, GPL, LGPL, MPL, SSPL, or BSL/BUSL dependencies, enforced via `deny.toml`).
2. **Enterprise layer in Geometer Memory:** Geometer Memory builds directly on GeometerDB to add the 5-step Guided Setup Wizard, 5-mode embedded Memory Visualiser and Quarantine Console, Remote OAuth 2.1 MCP server, SSO/OIDC + SCIM, SaaS and folder connectors, desktop packaging, and `trust-vault` / `trust-sealed` confidential privacy modes.
3. **Open benchmark reproducibility:** Anyone can reproduce the SQLite WAL benchmark or measure live PostgreSQL 17 `FORCE ROW LEVEL SECURITY` latency on their own host via `geometerdb bench scoped-read --postgres-url <url>`, with open tracking in `bench/scoped-read/RESULTS.md`.
4. **Receipt honesty on every release:** Every receipt proves what GeometerDB / Geometer Memory signed as returned or recorded. It does *not* prove what else entered the agent's system prompt, online ledger completeness, signer-key revocation, or erasure of cold offline backups, and any downstream tool without conditional write checks records an explicit `committed_unconditional_warning` (or `awaiting_reconciliation` when an external commit raced past a stale local precondition).

## Related docs

- [GeometerDB Product Overview (memory.geometer.dev/db)](https://memory.geometer.dev/db) — Plain-English overview, comparison tables, and open-core boundary.
- [GeometerDB on GitHub](https://github.com/GeometerLabs/geometerdb) — Apache-2.0 source code (`v0.1.0-alpha`), CLI, and benchmark harness.
- [Pre-Action Checks and Proposed Writes](/memory/action-checks/) — HTTP API, MCP tools, `ActionReceipt` verification, and task-scoped proposed writes.
- [Geometer Memory Overview](/memory/) — how the enterprise product layers SSO, Remote OAuth MCP, connectors, setup wizard, Visualiser, and privacy modes on top of GeometerDB.
- [Verify receipts offline](/memory/verify/) — standalone Apache-2.0 verification CLI and WebAssembly library.
