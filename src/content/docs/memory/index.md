---
title: "Geometer Memory"
description: "Self-hosted, write-guarded long-term memory for AI agents: compiled enterprise taxonomies, four epistemic planes, subgraph-fenced Rust PPR, access control, verifiable erasure, and signed receipts."
sidebar:
  label: Overview
---

Geometer Memory is self-hosted, write-guarded enterprise memory for AI systems and agents that act. Instead of letting a language model overwrite a flat graph on every turn, Geometer Memory separates vertical business hierarchies from horizontal episodic links, keeps facts in four explicit epistemic planes behind a deterministic Write & Read Guard, and emits offline-verifiable receipts for every context read and user-erasure request.

It ships as a single Rust binary (`geometer-memory`) powered by the open-source [GeometerDB](/memory/geometerdb/) engine (`v0.1.0`, Apache-2.0 at [GeometerLabs/geometer-memory](https://github.com/GeometerLabs/geometer-memory), overview at [memory.geometer.dev/db](https://memory.geometer.dev/db)) — running inside your own VPC, server, or air-gapped cluster beside your existing PostgreSQL (with `FORCE ROW LEVEL SECURITY` and `rustls` TLS) or SQLite stack, requiring no external Cypher graph database, and sending zero telemetry to Geometer. Warm-cache SQLite WAL and localhost PostgreSQL TLS scoped-read benchmarks are measured; forced cold-cache eviction and multi-host WAN write-contention trials remain pending.

## One package, four parts

| Part | What it does | Read more |
| --- | --- | --- |
| **Enterprise Taxonomy Compiler (ETC)** | Compiles your own hierarchies (org charts, RBAC trees, product catalogs, policy rulebooks) into an exact Ultrametric Prefix Skeleton and hybrid Lorentz/BM25/dense index for zero-distortion rule and permission inheritance. | [Taxonomy compiler](/memory/taxonomy/) |
| **Four epistemic planes + Rust PPR** | Separates `world`, `experience`, `observation`, and `opinion` facts on a bitemporal ledger, extracts open triples in a single pass at ingest, and runs subgraph-fenced Personalized PageRank in pure Rust with zero LLM calls at query time. | [Write & Read Guard](/memory/write-guard/) |
| **Access Control & Write/Read Guard** | Enforces a 5-tier authority lattice, protected namespaces, read-only vs. agent-writable Memory Blocks, quarantine diffs, and mandatory `agent ∩ user` intersection delegation before any query touches SQL, BM25, vectors, or PPR. | [Write & Read Guard](/memory/write-guard/) |
| **Pre-Action Checks & Proposed Writes** | Verifies active policies, balances, and approvals before consequential tool calls (`prepare` / `commit` + signed `ActionReceipt`, with explicit warnings for non-CAS tools) and routes agent edits through re-validated task proposals. | [Pre-Action Checks](/memory/action-checks/) |
| **Receipts, Erasure & Embedded Visualiser** | Emits `Ed25519`-signed `ContextReceipt`s, `ActionReceipt`s, and `ErasureReceipt`s checkable offline via `memory-verify`, executes two-stage per-subject `AES-256-GCM` crypto-shredding, and bundles a zero-CDN 5-view Visualiser & Console inside the binary. | [Right to erasure](/memory/erasure/) and [Verify receipts](/memory/verify/) |

## Four doors onto the same engine

- **HTTP and gRPC API (`geometer-memory serve`)** listens on `127.0.0.1:7445` (HTTP/JSON) and `127.0.0.1:7446` (gRPC), backed by embedded SQLite for single-node setups or PostgreSQL with `FORCE ROW LEVEL SECURITY` for multi-tenant deployments.
- **MCP server (`geometer-memory mcp`)** exposes scoped `get_memory_blocks`, `recall_facts`, `lookup_taxonomy`, `geometer_prepare_action`, `geometer_commit_action`, `propose_memory`, `update_block`, `record_experience`, `explain_lineage`, and `verify_receipt` tools over stdio or Remote OAuth MCP at `POST /mcp`.
- **CLI (`geometer-memory`)** runs demo initialization, taxonomy compilation, policy inspection, point-in-time (`as_of`) replay, subject erasure, and receipt verification.
- **Embedded Memory Visualiser & Console (`http://127.0.0.1:7445/console`)** ships inside the same binary with zero external CDN requests and strict CSP headers, offering five ACL-enforced views: Spine & ACL Explorer, Multi-Hop PPR Path Tracer, 4-Plane Bitemporal Time-Scrubber, Quarantine Poisoning Diff Workbench, and a "View As Principal" Access Simulator.

## Three non-mixing privacy modes

Every deployment selects one explicit privacy mode recorded inside every signed receipt. Modes never mix and never silently downgrade:

- **`standard-vpc`** runs inside your own VPC or server with per-subject `AES-256-GCM` keys wrapped by your KMS and full server-side ETC, BM25, vector, PPR, and Console support.
- **`trust-vault`** pairs with client-held user keys so personal memories arrive as device-encrypted records unreadable to your database, your servers, and Geometer.
- **`trust-sealed`** runs `geometer-memory` inside a hardware-attested confidential VM (AMD SEV-SNP or Intel TDX), delivering full server-side Rust PPR, BM25, ETC inheritance, and Write Guards while keeping memory and disk unreadable to host root and cloud admins.

Read [Privacy modes](/memory/privacy-modes/) for mode-downgrade refusal rules, `gtv1.`/`gts1.` blind indexes, EHBP attestation, per-mode Visualiser behavior, and receipt fields.

## Know the boundaries before loading data

Geometer Memory is built for hierarchies, dated business facts, document and ticket provenance, past agent outcomes, and bounded working notes — not to replace your OLTP database, data warehouse, time-series store, object storage, or secret manager. Read [What Memory keeps, and what it does not](/memory/data/) for all eight data boundaries and the two pre-load governance rules.

## Start here

1. [Quickstart](/memory/quickstart/) — initialize the local `enterprise-upgrade` demo, start `serve` and `mcp`, query with the TypeScript or Python SDK, and verify a signed receipt.
2. [What Memory keeps, and what it does not](/memory/data/) — the five workloads Memory fits well, eight boundaries with technical reasons, and a stack routing table.
3. [Enterprise Taxonomy Compiler](/memory/taxonomy/) — exact Ultrametric Prefix Skeleton, rule inheritance, `within_branch`, `specificity_band`, and structural promotion checks.
4. [Epistemic planes, Access Control & Write/Read Guard](/memory/write-guard/) — the four planes, 5-tier authority lattice, protected namespaces, Guarded Memory Blocks, Quarantine promotion, and `agent ∩ user` delegation.
5. [Pre-Action Checks and Proposed Writes](/memory/action-checks/) — action-time `prepare` / `commit` / `explain`, MCP action tools, offline `ActionReceipt` verification, honest `committed_unconditional_warning` handling for non-CAS tools, and task-scoped proposed writes.
6. [GeometerDB](/memory/geometerdb/) — the open-source (`v0.1.0`, Apache-2.0) policy-aware database engine under Geometer Memory, local quickstart, measured SQLite WAL and PostgreSQL TLS scoped-read benchmarks, and open-core boundary.
7. [Privacy modes](/memory/privacy-modes/) — `standard-vpc`, `trust-vault` (`gtv1.` / `gts1.`), and `trust-sealed` (EHBP + SEV-SNP/TDX) with mode-downgrade refusal and receipt bindings.
8. [Verifiable right to erasure](/memory/erasure/) — two-stage per-subject `AES-256-GCM` crypto-shredding, 4-path zero-recall probes, DPDP/GDPR technical support, and cold backup disclosure.
9. [Verify receipts offline](/memory/verify/) — the standalone Apache-2.0 `memory-verify` CLI and WebAssembly verifier for `ContextReceipt`, `ActionReceipt`, `SnapshotManifest`, `ErasureReceipt`, and hash chains.
