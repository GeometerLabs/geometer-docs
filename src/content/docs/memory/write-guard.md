---
title: "Epistemic planes, Access Control & Write/Read Guard"
description: "How Geometer memory separates world truth, agent experience, observations, and opinions behind a 5-tier authority lattice, protected namespaces, Guarded Memory Blocks, Quarantine promotion, and agent ∩ user Access Control."
---

Untrusted text enters enterprise agents constantly through customer chats, emails, support tickets, and uploaded PDFs. If an agent or extractor can write directly into shared memory, a single prompt-injected message can overwrite a pricing policy, alter a vendor payout rule, or poison future sessions.

Geometer memory places a deterministic **Write & Read Guard** and **Access Control** engine outside the language model on every mutation, retrieval, and Visualiser query.

## Four epistemic planes

Every stored fact belongs to one of four explicit epistemic planes on a bitemporal ledger (`[valid_from, valid_to)` business validity paired with `[recorded_at, superseded_at)` transaction history):

| Plane | What lives here | Typical authority | Mutability and role |
| --- | --- | --- | --- |
| **`world`** | Authoritative business and domain facts (contracts, SKU attributes, customer tiers, active policies). | `supplied (4)` or `human_approved (3)` | Bitemporal truth. Lower-authority contradictions route to Quarantine rather than overwriting active facts. |
| **`experience`** | Immutable operational log of actions agents attempted, tool outcomes, approvals, and Guard refusals. | `deterministic_rule (2)` | Append-only. Prevents agents from repeating failed or refused actions across sessions without touching `world` truth. |
| **`observation`** | Provenance-bound entity and episode rollups derived from `world` and `experience` records. | Derived (`1`–`3`, inherits minimum source tier) | Linked to underlying fact IDs; invalidated automatically when source facts expire, supersede, or erase. |
| **`opinion`** | Confidence-scored hypotheses, user preferences, and bounded agent working notes. | `extracted_proposed (1)` or `user_claim (0)` | Isolated from consequential action queries (`planes = ["world"]`); carries expiry TTL and payload screening. |

## 5-tier authority lattice

Every write carries an explicit authority rank. Lower tiers can never silently overwrite or supersede higher tiers:

| Rank | Tier name | Typical caller | Allowed write scope |
| --- | --- | --- | --- |
| `4` | `supplied` | Sync service (`gm_mem_sync_*`) from Postgres, ERP, or CRM | Authoritative `world` records and compiled taxonomy inputs. |
| `3` | `human_approved` | Human `curator` or `policy_admin` via Quarantine promotion | Supersedes active `world` facts or promotes validated taxonomy edges. |
| `2` | `deterministic_rule` | Server rules and verified agent runtime | Appends immutable `experience` records and deterministic `observation` rollups. |
| `1` | `extracted_proposed` | Single-pass episode extractor (`gm_mem_extract_*`) | Writes to `opinion` / associative links with mandatory `episode_sha256`, byte `span`, and `extractor_id`; contradictions quarantine. |
| `0` | `user_claim` / `agent_note` | End-user chat claims or agent working notes (`gm_mem_agent_*`) | Restricted strictly to `opinion` and designated `agent_opinion_only` blocks after poison and secret screening. |

## Deterministic Write Guard pipeline

Every write (`POST /v1/ingest`, `POST /v1/episodes`, `POST /v1/blocks/{name}`, and MCP `propose_memory` / `update_block`) passes through eight checks in fixed order before anything is persisted:

1. **Access Control check** verifies tenant, ETC branch prefix, sensitivity ceiling, epistemic plane, and `subject_id` scope (`branch_access_denied`, `subject_scope_denied`, `sensitivity_denied`).
2. **Memory Block mutability check** refuses any agent write targeting a `read_only` block (`block_read_only`) or an unapproved block name.
3. **Poison and secret intake screen** scans predicates and values — even on `opinion` — refusing prompt-override strings, serialized tool-smuggling or webhook-exfiltration payloads (`injection_pattern_refused`), and raw private keys, passwords, tokens, or payment card numbers (`secret_refused`).
4. **Protected namespaces** block tier `0`–`1` writes to consequential glob namespaces (`pricing.*`, `billing.*`, `rbac.*`, `policy.*`, `taxonomy.*`) outright (`namespace_write_forbidden`).
5. **Provenance completeness** requires every `extracted_proposed` (tier `1`) claim to carry a valid 64-hex `episode_sha256`, byte `span`, and non-empty `extractor_id` (`provenance_incomplete`).
6. **Taxonomy immutability** routes lower-authority structural parent proposals to Quarantine (`taxonomy_mutation_quarantined`) instead of altering the [compiled taxonomy](/memory/taxonomy/).
7. **Contradiction quarantine** detects when a tier `0`–`1` claim conflicts with an active `world` value, preserves live `world` truth untouched, and opens a cited Quarantine item (`contradiction_quarantined`).
8. **Authority-vs-plane fence** refuses any write whose rank is insufficient for the target plane (`authority_insufficient`).

## Guarded Memory Blocks

For drop-in prompt ergonomics without self-overwrite risk, `POST /v1/blocks` (and MCP `get_memory_blocks`) returns named, token-budgeted context blocks split strictly by mutability:

- **Read-only authoritative blocks (`mutability: "read_only"`):** `active_policy`, `account_limits`, `customer_record`, and `past_outcomes` are compiled server-side from `world` facts, ETC `resolve_effective_rules`, and `experience` history. Agent write attempts fail deterministically with `block_read_only`.
- **Agent-writable working-notes blocks (`mutability: "agent_opinion_only"`):** `working_notes` accepts only `opinion` tier `0` writes bounded by token limit, TTL expiry, and the poison/secret screen.

Both SDKs (`renderBlocksForPrompt` in TypeScript and `render_blocks_for_prompt` in Python) wrap returned blocks in an explicit XML envelope separating `<authoritative_memory>` from `<unverified_opinion_memory>` and escape spoofed closing tags inside block text.

## Quarantine promotion workflow

Quarantined contradictions and proposed taxonomy edges never affect live `world` recall or permission checks until reviewed by a human `curator`:

1. Inspect pending items via `GET /v1/quarantine` or open **Quarantine & Poisoning Diff** in the embedded Console (`http://127.0.0.1:7445/console`).
2. Compare the active `world` value side by side with the proposed claim, `episode_sha256`, and highlighted source span.
3. Call `POST /v1/quarantine/{id}/promote` to record a `human_approved` (tier `3`) bitemporal superseding fact (or promote a taxonomy edge that passes `no_self_loops`, `no_cycles`, and `check_parent_not_solely_semantic`), or `POST /v1/quarantine/{id}/reject` to close the proposal with an audit trail.

## Access Control and `agent ∩ user` intersection

Geometer memory enforces multi-layer Access Control across humans (OIDC/SAML SSO roles: `viewer`, `curator`, `policy_admin`, `privacy_officer`, `security_admin`) and scoped machine keys (`gm_mem_sync_*`, `gm_mem_extract_*`, `gm_mem_agent_*`, `gm_mem_read_*`):

- **Branch-inherited RBAC:** Grants attach to any ETC taxonomy node and inherit down descendants in $O(\text{depth})$ time under strict precedence: **Explicit `Deny` > Inherited `Allow` > Default `Deny`**.
- **Sensitivity tiers:** Every record carries a label (`public`, `customer_visible`, `internal`, `confidential`, `restricted_pii`); principals cannot read above their granted sensitivity ceiling.
- **Mandatory `agent ∩ user` intersection:** When a service agent assists an employee or end-customer, pass that user's token in `X-Geometer-Act-As` (via `client.withActAs(token)` / `client.with_act_as(token)`). Effective access is strictly `agent_grant ∩ user_grant`. When acting for customer `S`, `subject_id`-tagged records are restricted strictly to `subject_id == S` and sensitivity is capped at `customer_visible`, stopping confused-deputy cross-customer leaks.
- **Explain and simulate:** Call `POST /v1/acl/explain` to see the exact rule ID and ancestor branch behind any decision, or use **View As Principal** (`POST /v1/acl/view-as`) in the Console to preview the pruned tree before deploying an agent.

## Pre-walk Read Guard and subgraph-fenced PPR

Multi-hop graph walks can leak confidential relationships through shared bridge nodes if filtering happens *after* ranking. Geometer memory enforces the Read Guard *before* SQL, BM25, vector, or Personalized PageRank traversal runs:

1. Tenant isolation (`tenant_id` and PostgreSQL `FORCE ROW LEVEL SECURITY`).
2. Caller's effective `agent ∩ user` ETC `within_branch` prefix bounds and sensitivity ceiling.
3. Mandatory bitemporal visibility (`valid_from <= as_of < valid_to` and `superseded_at` active at `recorded_as_of`).
4. Atomic `ErasedSubjects` tombstone mask (immediately excluding forgotten subjects).
5. Requested `planes` and `min_authority` floor (for example `planes = ["world"]`, `min_authority = "human_approved"` for consequential tool calls).

Unauthorized, expired, or erased nodes have zero degree in the PPR transition matrix, and the exact filter parameters and returned fact digests are recorded inside the signed [ContextReceipt](/memory/verify/).
