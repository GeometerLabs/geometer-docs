---
title: "Enterprise Taxonomy Compiler"
description: "Compile company org charts, RBAC trees, product catalogs, and policy hierarchies into an exact Ultrametric Prefix Skeleton with deterministic rule inheritance, within_branch fencing, specificity_band filtering, and cycle guards."
---

Enterprises already own strict vertical hierarchies: org charts, RBAC scopes, SKU and product trees, tax codes, charts of accounts, and policy or statute manuals. Asking an LLM to invent or mutate parent-child edges on every incoming document introduces cycles, silent permission drift, and broken inheritance.

The **Enterprise Taxonomy Compiler (ETC)** keeps vertical structure deterministic. You supply your primary-parent hierarchy (JSON, YAML, CSV, or exported SQL parent-child tables), and ETC compiles it into a content-addressed **Taxonomy Bundle** identified by a deterministic `taxonomy_snapshot_id`.

## Exact Ultrametric Prefix Skeleton

Every node in the compiled tree receives a compact, self-delimiting, prefix-free, order-preserving variable-length byte path (`PrefixCode`):

- The root path is empty (`[]`).
- Each child index `k` along the primary-parent path is encoded as a UTF-8-style leading-tag big-endian varint (`0..=127` in 1 byte, `128..=16,511` in 2 bytes, up to full `u32` range in 5 bytes).
- Because segment encodings are strictly prefix-free, two segments of different lengths always differ in their first byte. A byte-prefix match can never stop mid-segment.

This yields exact discrete tree operations in $O(\text{depth})$ time with zero geometric distortion and zero false-positive inheritance:

| Operation | Exact predicate | What it gives you |
| --- | --- | --- |
| `is_ancestor(a, b)` | `b.prefix.starts_with(a.prefix)` | Exact parent/descendant membership for ACLs and policy folding. |
| `subtree_range(a)` | `[lo, hi)` lexicographic byte bounds | Native B-tree and SQL `BYTEA` range scans over an entire branch. |
| `lca(a, b)` | Longest common segment prefix | Lowest common ancestor between any two departments, SKUs, or clauses. |
| `depth(node)` | Segment count from root (`0`) | Exact hierarchy depth for policy specificity checks. |

Discrete access control and rule inheritance always execute on the **Ultrametric Prefix Skeleton** — never on approximate vector similarity or graph PageRank scores.

## Deterministic rule inheritance

Rules, permissions, and Guard limits attached to any ancestor node fold deterministically from root to leaf via `resolve_effective_rules(node_id)`:

- Setting a discount floor on `Catalog > Electronics` automatically applies to every SKU under `Electronics > Audio > Headphones`.
- Setting an explicit `Deny` rule on `Org > India > Payroll` overrides any broader `Allow` inherited from `Org > India`.
- Inspect any compiled leaf node at any time with `GET /v1/taxonomy/inspect?node_uuid=<leaf>` or the CLI:

```bash
geometer-memory taxonomy compile \
  --input ./org_and_policy_tree.json \
  --out ./taxonomy_bundle.json

geometer-memory taxonomy inspect --node-uuid electronics_headphones
```

## Hierarchy operators for bounded retrieval

ETC pairs the exact Prefix Skeleton with a deterministic Sarkar Lorentz hyperbolic index, BM25 lexical postings, and dense Euclidean embeddings. Two hierarchy operators bound retrieval before scoring runs:

### `within_branch(branch_id, candidate_id, max_depth_delta)`

Places a hard structural fence around semantic search and Personalized PageRank walks so results stay inside an authorised org unit, SKU category, or statute chapter.

- Passing `max_depth_delta = None` allows any descendant inside the branch subtree.
- Passing `max_depth_delta = Some(2)` restricts matches to at most two levels below `branch_id`.
- Because `within_branch` is evaluated during pre-restriction (before BM25, vector, or PPR ranking), semantic similarity can rank allowed candidates inside the branch but can never cross the branch fence.

### `specificity_band(node_id, min_depth, max_depth)`

Filters candidates to a target depth window `[min_depth, max_depth]` along the tree. Use `specificity_band` when an agent needs clause-level or operational-policy rules (for example depth `2` to `4`) instead of overly broad root summaries (depth `0`) or noisy leaf tickets.

## Structural guards: `no_cycles` and `check_parent_not_solely_semantic`

Live episode extraction never silently mutates the compiled taxonomy. Any proposed parent-child edge from lower-authority extractors or agents is routed to Quarantine (`taxonomy_mutation_quarantined`) and must pass deterministic structural validators before a human `curator` can promote it:

- **`no_self_loops`** refuses any edge where a node names itself as its own parent.
- **`no_cycles`** walks the compiled ancestor chain and refuses any link where the proposed child is already an ancestor of the proposed parent, preserving the rooted tree invariant.
- **`check_parent_not_solely_semantic`** refuses any proposed parent attachment backed solely by semantic/cosine similarity (`solely_semantic = true`) without explicit structural or human-verified evidence. Near-synonym entities belong on horizontal associative links for Rust PPR, not inside the vertical permission tree.

If your dataset is a peer-to-peer mesh or cyclic workflow rather than a rooted hierarchy, keep it out of `taxonomy compile` and store those relationships as associative triples instead (see [What Memory keeps, and what it does not](/memory/data/)).

## Related pages

- See how compiled branch prefixes enforce ACLs and Guard checks in [Write & Read Guard](/memory/write-guard/).
- See how `taxonomy_snapshot_id` is bound into every signed receipt in [Verify receipts offline](/memory/verify/).
