---
title: "GeometerDB"
description: "The open-source (v0.1.0-alpha, Apache-2.0) verifiable, policy-aware database engine under Geometer Memory: how it fits beside PostgreSQL and SQLite, 5-minute billing-credit quickstart, measured SQLite WAL scoped-read benchmarks, and open-core boundary."
---

**GeometerDB** is a **verifiable, policy-aware database for AI agents** — built to store and serve the facts an agent can safely rely on *before* taking a real-world action, and to prove afterward why it acted.

It is the open-source embeddable database engine underneath **Geometer Memory** ([memory.geometer.dev/db](https://memory.geometer.dev/db)).

> **Current release status (`v0.1.0-alpha`, Apache-2.0):** GeometerDB is open source under the **Apache-2.0** license on GitHub at [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb). The SQLite WAL 1x/10x/100x scoped-read benchmark is measured (`0.34 ms` p95 at 100,000 unrelated tenant facts, `1.08x` growth, `PASS (5/5)` parity), and live PostgreSQL 17 `FORCE ROW LEVEL SECURITY` migrations and tenant isolation are tested in CI. Re-running the 1x/10x/100x scoped-read benchmark against a live PostgreSQL 17 instance and forced cold-cache eviction trials remain pending and are tracked openly in [bench/scoped-read/RESULTS.md](https://github.com/GeometerLabs/geometerdb/blob/main/bench/scoped-read/RESULTS.md).

## What kind of database GeometerDB is (and is not)

Traditional relational databases store your company's transactions, vector databases search large document collections, and general AI memory tools help assistants recall chat history. GeometerDB sits at the **action trust boundary** where a stale policy, cross-customer leak, or unreviewed agent edit costs real money or fails an audit:

| Database type | Built for |
| --- | --- |
| **PostgreSQL / SQLite** | General application data and OLTP transactions |
| **Vector databases** (Pinecone, Qdrant, turbopuffer) | Fast similarity search over large document sets |
| **General AI memory tools** (Mem0, Letta, Zep) | Helping assistants remember past conversations and context |
| **GeometerDB** | **Trusted, permission-scoped, time-accurate facts for agents taking real actions** — runs embedded on a single SQLite file or on top of your existing PostgreSQL with `FORCE ROW LEVEL SECURITY`, with no separate graph cluster |

What GeometerDB is *not*:

- **Not a replacement for PostgreSQL** for everyday application tables — it runs directly on your existing PostgreSQL database or locally as a single SQLite WAL file.
- **Not a general chatbot RAG engine** — if an assistant only needs to remember casual chat preferences or search public docs, simpler tools are plenty.

## How GeometerDB relates to Geometer Memory

**Geometer Memory** remains the single customer-facing enterprise product, built directly on **GeometerDB** so core policy, bitemporal, and receipt logic has one source of truth:

| Layer | Responsibility | Home |
| --- | --- | --- |
| **GeometerDB** *(`v0.1.0-alpha`, open source under Apache-2.0)* | Embeddable Rust/SQLite/PostgreSQL engine: bitemporal EAVT facts, `O(1)` incremental 256-bucket snapshot roots, supplied taxonomy prefix cones and ACLs, epistemic Write & Read Guards, scoped reads, [Pre-Action Checks and Proposed Writes](/memory/action-checks/) (`prepare_action`, `commit_action_outcome`, `ActionReceipt`, task-scoped merge), offline receipt verifier (`geometerdb-verify`), and the `geometerdb` CLI. | [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb) |
| **Geometer Memory** *(complete enterprise product)* | Built on GeometerDB: HTTP/gRPC and Remote OAuth 2.1 MCP server, SSO/OIDC + SCIM, SaaS and folder connectors, 5-step guided browser setup wizard, 5-view embedded Memory Visualiser & Quarantine Console (Simple and Technical modes), desktop packaging, and `trust-vault` / `trust-sealed` [Privacy modes](/memory/privacy-modes/). | [memory.geometer.dev/db](https://memory.geometer.dev/db) |

## 5-minute local quickstart (`billing-credit` demo)

Requires Rust `1.85+`. Clone [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb) and run the `geometerdb` CLI locally on a single SQLite WAL file (`./geometer.db`) with the built-in `billing-credit` scenario (a support agent checking whether to issue Customer #418 a ₹5,000 credit under India Retail policy):

```bash
git clone https://github.com/GeometerLabs/geometerdb
cd geometerdb

# 1. Initialize a local SQLite WAL database with the billing-credit example
cargo run --release -p geometerdb-cli -- init --db ./geometer.db --demo billing-credit

# 2. Inspect snapshot root, ACL revision, active facts, and pending reviews
cargo run --release -p geometerdb-cli -- status --db ./geometer.db

# 3. Run a Pre-Action Check before calling a billing tool
cargo run --release -p geometerdb-cli -- check-action \
  --db ./geometer.db \
  --agent agent_support_1 \
  --for customer_418 \
  --branch india_retail \
  --action billing.issue_credit \
  --target customer_418 \
  --target policy_india_credit_v1 \
  --ask "Issue ₹5,000 credit under India Retail policy" \
  --save-prep ./prep.json

# 4. Record the downstream tool commit and save the signed ActionReceipt
cargo run --release -p geometerdb-cli -- commit-action \
  --db ./geometer.db \
  --prep ./prep.json \
  --cas-ok true \
  --commit-ref "ledger_tx_1001" \
  --save-receipt ./action_receipt.json \
  --save-context ./context_receipt.json

# 5. Reconstruct the action timeline and verify receipts offline
cargo run --release -p geometerdb-cli -- explain-action --db ./geometer.db <action_receipt_id>
cargo run --release -p geometerdb-cli -- verify ./action_receipt.json --context ./context_receipt.json
```

To test task-scoped proposed writes (where agent suggestions never overwrite official `world` records directly):

```bash
# Open a task pinned to the current snapshot root and ACL revision
geometerdb task open --db ./geometer.db --agent agent_support_1 --for customer_418

# Attach a source-cited proposal to the open task
geometerdb task propose \
  --db ./geometer.db \
  --agent agent_support_1 \
  --for customer_418 \
  --task <task_id> \
  --entity customer_418 \
  --predicate support.ticket_note \
  --value '"Promised callback before Friday"' \
  --plane observation \
  --episode-sha256 "<64-hex-ticket-sha256>"

# Re-validate live ACLs and snapshot freshness at merge time
geometerdb task merge --db ./geometer.db --agent agent_support_1 --for customer_418 --task <task_id>
```

See [Pre-Action Checks and Proposed Writes](/memory/action-checks/) for the full HTTP API, MCP tools, `committed_unconditional_warning` handling for non-CAS tools, and task merge dispositions.

## Measured scoped-read benchmark (SQLite WAL)

Every storage architecture choice in GeometerDB is settled by measurement rather than assumption. Below are the exact measured results from the scoped-read benchmark recorded on **2026-12-10**:

- **Backend:** SQLite WAL (local disk tempfile, Apple Silicon macOS)
- **Cache state:** warm (3 warmup runs per arm)
- **Parameters:** `base_facts = 1000`, `iterations = 25` per arm
- **Workload:** 1 target customer (3 customer facts + 2 India Retail branch policy facts = **5 authorized facts**) held constant while scaling unrelated tenant customers/facts from 1,000 to 100,000.

| Scale | Unrelated Facts | Legacy Full-Scan p50 / p95 / p99 (ms) | GeometerDB Scoped p50 / p95 / p99 (ms) | Direct Indexed SQLite + Receipt p50 / p95 / p99 (ms) | Speedup (p95) | Receipt Sign Overhead p50 (ms) | Write-to-Visible p50 / p95 (ms) | Parity |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1x | 1,000 | 2.13 / 2.43 / 2.52 | 0.27 / 0.32 / 0.36 | 0.06 / 0.06 / 0.07 | 7.6x | 0.053 | 0.49 / 0.54 | PASS (5/5) |
| 10x | 10,000 | 27.47 / 28.39 / 28.64 | 0.24 / 0.32 / 0.33 | 0.06 / 0.06 / 0.06 | 88.9x | 0.053 | 0.48 / 0.91 | PASS (5/5) |
| 100x | 100,000 | 324.10 / 384.17 / 394.41 | 0.24 / 0.34 / 0.38 | 0.06 / 0.06 / 0.06 | 1118.5x | 0.052 | 2.40 / 5.58 | PASS (5/5) |

Key findings from this run:

- **1.08x p95 scaling from 1x to 100x:** Scoped reads held at **0.34 ms p95** at 100,000 unrelated tenant facts compared with **384.17 ms p95** for a legacy full scan (**158.29x** full-scan growth).
- **Exact parity across all scales:** All 5 authorized facts matched 100% on fact ID, fact digest, and `memory_snapshot_id` across 1x, 10x, and 100x.
- **Why no custom storage format was needed on SQLite:** Splitting scoped retrieval into two $O(\log N)$ composite indexed seeks (tenant + subject + time, plus a partial index for tenant global policies) paired with $O(1)$ incremental 256-bucket snapshot roots keeps full ACL evaluation, bitemporal filtering, BM25, bounded k-hop PPR, Ed25519 signing, and audit-chain persistence within `0.28 ms` of bare indexed SQLite + signing.

### Honest untested boundaries

The table above measures local SQLite WAL performance only. While live PostgreSQL 17 `FORCE ROW LEVEL SECURITY` migrations and tenant isolation are tested in CI, the following performance environments are **not yet measured** for `v0.1.0-alpha`:

- **Live PostgreSQL 17 with `FORCE ROW LEVEL SECURITY`:** Re-running the identical 1x/10x/100x scoped-read harness on live PostgreSQL 17 is a separate benchmark gate still pending.
- **Cold-cache disk eviction:** The recorded SQLite WAL trial used a warm page cache (3 warmup runs per arm); forced cold-cache eviction trials are still pending.
- **Multi-host network contention:** The recorded trial ran single-process interleaved writes on local disk, not multi-host network contention.

## Open-core boundary and receipt discipline

GeometerDB `v0.1.0-alpha` is published under the **Apache-2.0** license at [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb) with a clear boundary between the open engine and the Geometer Memory enterprise product:

1. **Permissive-only Apache-2.0 engine:** All standalone GeometerDB crates, the `geometerdb` CLI, and the `geometerdb-verify` offline receipt checker are Apache-2.0 with strictly permissive dependencies (zero AGPL, GPL, LGPL, MPL, SSPL, or BSL/BUSL dependencies, enforced via `deny.toml`).
2. **Enterprise layer in Geometer Memory:** Geometer Memory builds directly on GeometerDB to add the 5-step Guided Setup Wizard, 5-mode embedded Memory Visualiser and Quarantine Console, Remote OAuth 2.1 MCP server, SSO/OIDC + SCIM, SaaS and folder connectors, desktop packaging, and `trust-vault` / `trust-sealed` confidential privacy modes.
3. **Open benchmark completion:** Live PostgreSQL 17 `FORCE ROW LEVEL SECURITY` and forced cold-cache 1x/10x/100x benchmark results will be published in `bench/scoped-read/RESULTS.md` as soon as those trials complete.
4. **Receipt honesty on every release:** Every receipt proves what GeometerDB / Geometer Memory signed as returned or recorded. It does *not* prove what else entered the agent's system prompt, online ledger completeness, signer-key revocation, or erasure of cold offline backups, and any downstream tool without conditional write checks records an explicit `committed_unconditional_warning`.

## Related docs

- [GeometerDB Product Overview (memory.geometer.dev/db)](https://memory.geometer.dev/db) — Plain-English overview, comparison tables, and open-core boundary.
- [GeometerDB on GitHub](https://github.com/GeometerLabs/geometerdb) — Apache-2.0 source code (`v0.1.0-alpha`), CLI, and benchmark harness.
- [Pre-Action Checks and Proposed Writes](/memory/action-checks/) — HTTP API, MCP tools, `ActionReceipt` verification, and task-scoped proposed writes.
- [Geometer Memory Overview](/memory/) — how the enterprise product layers SSO, Remote OAuth MCP, connectors, setup wizard, Visualiser, and privacy modes on top of GeometerDB.
- [Verify receipts offline](/memory/verify/) — standalone Apache-2.0 verification CLI and WebAssembly library.
