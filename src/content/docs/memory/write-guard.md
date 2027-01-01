---
title: "Who may read and write"
description: "Memory checks who is writing and who is asking, so a customer’s message does not replace a company policy."
---

Much of what an AI reads comes from people you do not know. Think of chats, emails and uploaded files. If such a text could change what your company knows, one false message could replace a price or a payment rule.

Memory checks every write and every question outside the AI. It checks who is writing, what kind of fact it is, and whether that person may change it. A fact that does not pass needs a person's approval.

<details>
<summary>In technical terms</summary>

A deterministic **Write & Read Guard** and an **Access Control** engine stand outside the language model, on every mutation, retrieval and Visualiser query. They limit what a prompt-injected message can do to a pricing policy, a vendor payout rule or a later session.

</details>

## Four kinds of facts {#four-epistemic-planes}

Memory keeps facts in four groups, because they are not equally reliable:

- **World** is what your own systems say, such as a price or a contract.
- **Experience** is what an AI agent did and what happened.
- **Observation** is a summary made from those two.
- **Opinion** is what somebody thinks or said, such as a guess, a preference or an agent’s note.

An action that matters can be limited to **world** facts. Each fact also keeps two dates: when it was true and when it was recorded.

| Group | Example | Who writes it |
| --- | --- | --- |
| **World** | The price of a product, a contract | Your own systems, or a person who approves a fact |
| **Experience** | The AI asked for a refund, and a rule refused it | The program itself |
| **Observation** | A summary of last month’s complaints | The program, from the two groups above |
| **Opinion** | “This customer prefers mornings” | The AI, or a customer’s message |

<details>
<summary>In technical terms</summary>

Every stored fact belongs to one plane (group) on a ledger with two time ranges: `[valid_from, valid_to)` for business validity and `[recorded_at, superseded_at)` for transaction history.

| Plane | What is in it | Usual authority | How it can change, and its use |
| --- | --- | --- | --- |
| **`world`** | Authoritative business and domain facts (contracts, SKU attributes, customer tiers, active policies). | `supplied (4)` or `human_approved (3)` | Bitemporal truth. Lower-authority contradictions route to Quarantine rather than overwriting active facts. |
| **`experience`** | Immutable operational log of actions agents attempted, tool outcomes, approvals, and Guard refusals. | `deterministic_rule (2)` | Append-only. Prevents agents from repeating failed or refused actions across sessions without touching `world` truth. |
| **`observation`** | Provenance-bound entity and episode rollups derived from `world` and `experience` records. | Derived (`1`–`3`, inherits minimum source tier) | Linked to underlying fact IDs; invalidated automatically when source facts expire, supersede, or erase. |
| **`opinion`** | Confidence-scored hypotheses, user preferences, and bounded agent working notes. | `extracted_proposed (1)` or `user_claim (0)` | Isolated from consequential action queries (`planes = ["world"]`); carries expiry TTL and payload screening. |

</details>

## Who may replace what {#5-tier-authority-lattice}

Every write has a rank from 0 to 4. A lower rank cannot replace a higher one without a person. So a customer’s claim in a chat cannot replace the price that came from your own system.

| Rank | Who writes | What they may write |
| --- | --- | --- |
| 4 | Your own system, such as your shop software or your customer list | Official facts |
| 3 | A person who approves a waiting fact | Official facts |
| 2 | The fixed rules of the program | The record of what an AI did, and summaries |
| 1 | The program that reads your documents | Suggestions, each with its source |
| 0 | A customer in a chat, or the AI’s own notes | Notes only |

<details>
<summary>In technical terms</summary>

A lower tier can never silently overwrite or supersede a higher one:

| Rank | Tier name | Typical caller | Allowed write scope |
| --- | --- | --- | --- |
| `4` | `supplied` | Sync service (`gm_mem_sync_*`) from Postgres, ERP, or CRM | Authoritative `world` records and compiled taxonomy inputs. |
| `3` | `human_approved` | Human `curator` or `policy_admin` via Quarantine promotion | Supersedes active `world` facts or promotes validated taxonomy edges. |
| `2` | `deterministic_rule` | Server rules and verified agent runtime | Appends immutable `experience` records and deterministic `observation` rollups. |
| `1` | `extracted_proposed` | Single-pass episode extractor (`gm_mem_extract_*`) | Writes to `opinion` / associative links with mandatory `episode_sha256`, byte `span`, and `extractor_id`; contradictions quarantine. |
| `0` | `user_claim` / `agent_note` | End-user chat claims or agent working notes (`gm_mem_agent_*`) | Restricted to `opinion` and designated `agent_opinion_only` blocks after poison and secret screening. |

</details>

## Eight checks before anything is saved {#deterministic-write-guard-pipeline}

Before anything is stored, Memory checks who is writing, what is written and where it would go. A password or a card number is refused. A claim that contradicts a fact from your own system needs a person's approval.

<details>
<summary>In technical terms</summary>

Every write (`POST /v1/ingest`, `POST /v1/episodes`, `POST /v1/blocks/{name}`, and MCP `propose_memory` / `update_block`) passes through eight checks in fixed order before anything is persisted:

1. **Access Control check** verifies tenant, ETC branch prefix, sensitivity ceiling, epistemic plane, and `subject_id` scope (`branch_access_denied`, `subject_scope_denied`, `sensitivity_denied`).
2. **Memory Block mutability check** refuses any agent write targeting a `read_only` block (`block_read_only`) or an unapproved block name.
3. **Poison and secret intake screen** scans predicates and values, also on `opinion`. It refuses prompt-override strings, serialized tool-smuggling or webhook-exfiltration payloads (`injection_pattern_refused`), and raw private keys, passwords, tokens, or payment card numbers (`secret_refused`).
4. **Protected namespaces** block tier `0`–`1` writes to consequential glob namespaces (`pricing.*`, `billing.*`, `rbac.*`, `policy.*`, `taxonomy.*`) outright (`namespace_write_forbidden`).
5. **Provenance completeness** requires every `extracted_proposed` (tier `1`) claim to carry a valid 64-hex `episode_sha256`, byte `span`, and non-empty `extractor_id` (`provenance_incomplete`).
6. **Taxonomy immutability** routes lower-authority structural parent proposals to Quarantine (`taxonomy_mutation_quarantined`) instead of altering the [compiled taxonomy](/memory/taxonomy/).
7. **Contradiction quarantine** detects when a tier `0`–`1` claim conflicts with an active `world` value, preserves live `world` truth untouched, and opens a cited Quarantine item (`contradiction_quarantined`).
8. **Authority-vs-plane fence** refuses any write whose rank is insufficient for the target plane (`authority_insufficient`).

</details>

## What the AI is given to read {#guarded-memory-blocks}

Memory gives the AI short sheets of facts. The AI can read the official sheets and cannot change them. It has one sheet for its own working notes, and those are marked as unverified.

<details>
<summary>In technical terms</summary>

For drop-in prompt ergonomics without self-overwrite risk, `POST /v1/blocks` (and MCP `get_memory_blocks`) returns named, token-budgeted context blocks split by mutability:

- **Read-only authoritative blocks (`mutability: "read_only"`):** `active_policy`, `account_limits`, `customer_record`, and `past_outcomes` are compiled server-side from `world` facts, ETC `resolve_effective_rules`, and `experience` history. Agent write attempts fail deterministically with `block_read_only`.
- **Agent-writable working-notes blocks (`mutability: "agent_opinion_only"`):** `working_notes` accepts only `opinion` tier `0` writes bounded by token limit, TTL expiry, and the poison/secret screen.

Both SDKs (`renderBlocksForPrompt` in TypeScript and `render_blocks_for_prompt` in Python) wrap returned blocks in an explicit XML envelope separating `<authoritative_memory>` from `<unverified_opinion_memory>` and escape spoofed closing tags inside block text.

</details>

## How a person approves a waiting fact {#quarantine-promotion-workflow}

**Quarantine** is the list of facts and tree changes that need a person's review. Nothing on it affects answers or permissions. A person compares the new claim with the current value and with the text it came from, and then accepts or rejects it.

Until a human `curator` reviews them, quarantined contradictions and proposed taxonomy edges do not affect live `world` recall or permission checks.

1. Inspect pending items via `GET /v1/quarantine` or open **Quarantine & Poisoning Diff** in the embedded Console (`http://127.0.0.1:7445/console`).
2. Compare the active `world` value side by side with the proposed claim, `episode_sha256`, and highlighted source span.
3. Call `POST /v1/quarantine/{id}/promote` to record a `human_approved` (tier `3`) bitemporal superseding fact (or promote a taxonomy edge that passes `no_self_loops`, `no_cycles`, and `check_parent_not_solely_semantic`), or `POST /v1/quarantine/{id}/reject` to close the proposal with an audit trail.

## What each person and agent may see {#access-control-and-agent--user-intersection}

Each person and agent sees only what their rights allow. An agent that helps a customer gets only what both the agent and that customer may see. So it cannot show one customer the records of another.

<details>
<summary>In technical terms</summary>

Geometer Memory enforces multi-layer Access Control across humans (OIDC/SAML SSO roles: `viewer`, `curator`, `policy_admin`, `privacy_officer`, `security_admin`) and scoped machine keys (`gm_mem_sync_*`, `gm_mem_extract_*`, `gm_mem_agent_*`, `gm_mem_read_*`):

- **Branch-inherited RBAC:** Grants attach to any ETC taxonomy node and inherit down descendants in `O(depth)` time in this order of precedence: **Explicit `Deny` > Inherited `Allow` > Default `Deny`**.
- **Sensitivity tiers:** Every record carries a label (`public`, `customer_visible`, `internal`, `confidential`, `restricted_pii`); principals cannot read above their granted sensitivity ceiling.
- **Mandatory `agent ∩ user` intersection:** When a service agent assists an employee or end-customer, pass that user's token in `X-Geometer-Act-As` (via `client.withActAs(token)` / `client.with_act_as(token)`). Effective access is `agent_grant ∩ user_grant`. When acting for customer `S`, `subject_id`-tagged records are restricted to `subject_id == S` and sensitivity is capped at `customer_visible`, stopping confused-deputy cross-customer leaks.
- **Explain and simulate:** Call `POST /v1/acl/explain` to see the exact rule ID and ancestor branch behind any decision, or use **View As Principal** (`POST /v1/acl/view-as`) in the Console to preview the pruned tree before deploying an agent.

</details>

## Hidden facts are removed before the search {#pre-walk-read-guard-and-subgraph-fenced-ppr}

Memory first removes what the caller may not see, and only then searches. So a search that follows links cannot pass through a hidden record and show what it connects.

<details>
<summary>In technical terms</summary>

Multi-hop graph walks can leak confidential relationships through shared bridge nodes if filtering happens *after* ranking. Geometer Memory enforces the Read Guard *before* SQL, BM25, vector, or Personalized PageRank traversal runs:

1. Tenant isolation (`tenant_id` and PostgreSQL `FORCE ROW LEVEL SECURITY`).
2. Caller's effective `agent ∩ user` ETC `within_branch` prefix bounds and sensitivity ceiling.
3. Mandatory bitemporal visibility (`valid_from <= as_of < valid_to` and `superseded_at` active at `recorded_as_of`).
4. Atomic `ErasedSubjects` tombstone mask (immediately excluding forgotten subjects).
5. Requested `planes` and `min_authority` floor (for example `planes = ["world"]`, `min_authority = "human_approved"` for consequential tool calls).

Unauthorized, expired, or erased nodes have degree 0 in the PPR transition matrix, and the exact filter parameters and returned fact digests are recorded inside the signed [ContextReceipt](/memory/verify/).

</details>
