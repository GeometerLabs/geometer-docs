---
title: "Use your company’s own structure"
description: "Memory reads the lists that you already have, such as departments, products and policies. A rule on a branch covers everything under it."
---

Your company already has lists with levels. A team belongs to a department, a laptop belongs to Electronics, and a clause belongs to a policy. A rule on a higher level should count for everything below it. When an AI has to guess these levels from documents, it makes mistakes that nobody sees.

So you give Memory the lists that you already have, as JSON, YAML, CSV or a table from your database. Memory turns them into one fixed structure, and your AI uses it without guessing.

<details>
<summary>In technical terms</summary>

The **Enterprise Taxonomy Compiler (ETC)** keeps vertical structure deterministic. It compiles your primary-parent hierarchy (org charts, RBAC scopes, product trees, tax codes, charts of accounts, policy manuals) into a content-addressed **Taxonomy Bundle**, identified by a deterministic `taxonomy_snapshot_id`. No model invents or changes a parent-child edge, which avoids cycles, silent permission drift and broken inheritance.

</details>

## How Memory numbers your tree {#exact-ultrametric-prefix-skeleton}

Each item in your list gets a short code that says where it sits. The code of a headphone model starts with the code of Audio, which starts with the code of Electronics. So Memory can see exactly what is under what, without guessing.

<details>
<summary>In technical terms</summary>

Every node in the compiled tree receives a compact, self-delimiting, prefix-free, order-preserving variable-length byte path (`PrefixCode`):

- The root path is empty (`[]`).
- Each child index `k` along the primary-parent path is encoded as a UTF-8-style leading-tag big-endian varint (`0..=127` in 1 byte, `128..=16,511` in 2 bytes, up to full `u32` range in 5 bytes).
- Because segment encodings are prefix-free, two segments of different lengths always differ in their first byte. A byte-prefix match can never stop mid-segment.

This yields exact discrete tree operations in `O(depth)` time with no geometric distortion and no false-positive inheritance:

| Operation | Exact predicate | What it gives you |
| --- | --- | --- |
| `is_ancestor(a, b)` | `b.prefix.starts_with(a.prefix)` | Exact parent/descendant membership for ACLs and policy folding. |
| `subtree_range(a)` | `[lo, hi)` lexicographic byte bounds | Native B-tree and SQL `BYTEA` range scans over an entire branch. |
| `lca(a, b)` | Longest common segment prefix | Lowest common ancestor between any two departments, SKUs, or clauses. |
| `depth(node)` | Segment count from root (`0`) | Exact hierarchy depth for policy specificity checks. |

Discrete access control and rule inheritance always execute on the **Ultrametric Prefix Skeleton**, never on approximate vector similarity or graph PageRank scores.

</details>

## How a rule covers everything below it {#deterministic-rule-inheritance}

Set a rule once on a high level, and it counts for every item under it. A "no" on one team’s payroll is stronger than a wider "yes" above it. You can look at any item and see which rules apply to it.

Rules, permissions and Guard limits on a higher node are combined from the top down by `resolve_effective_rules(node_id)`.

- A discount floor set on `Catalog > Electronics` applies to every SKU under `Electronics > Audio > Headphones`.
- An explicit `Deny` rule on `Org > India > Payroll` wins over a wider `Allow` inherited from `Org > India`.

Try it with a small list. Save this as `product-tree.csv`. The third column names the parent, and the last column holds a rule:

```text
node_uuid,label,parent_uuid,secondary_parents,rules_json
catalog,Catalog,,,
electronics,Electronics,catalog,,"{""max_discount_pct"": 10}"
audio,Audio,electronics,,
headphones,Headphones,audio,,
```

Give the list to Memory, and look at the lowest item:

```bash
geometer-memory taxonomy compile --data-dir ~/.geometer-memory ./product-tree.csv
geometer-memory taxonomy inspect --data-dir ~/.geometer-memory headphones
```

The rule from Electronics applies to the headphones too:

```text
node_uuid: headphones
label: Headphones
depth: 3
parent_uuid: audio
effective_rules: {"max_discount_pct":10}
```

Your own program gets the same answer from `GET /v1/taxonomy/inspect?node_uuid=headphones`.

## How a search stays inside one part of the tree {#hierarchy-operators-for-bounded-retrieval}

When an agent searches, Memory can first limit the search to one department, product group or policy chapter. Text that only looks similar, from outside that part, is never picked.

<details>
<summary>In technical terms</summary>

ETC pairs the exact Prefix Skeleton with a deterministic Sarkar Lorentz hyperbolic index, BM25 lexical postings and dense Euclidean embeddings. Two hierarchy operators, below, bound retrieval before scoring runs.

</details>

### Stay inside one branch: `within_branch(branch_id, candidate_id, max_depth_delta)` {#within_branchbranch_id-candidate_id-max_depth_delta}

This puts a fence around the search. Results stay inside one org unit, product category or chapter that the caller may see. It applies to semantic search and to Personalized PageRank walks.

- Passing `max_depth_delta = None` allows any descendant inside the branch subtree.
- Passing `max_depth_delta = Some(2)` restricts matches to at most two levels below `branch_id`.
- Because `within_branch` is evaluated during pre-restriction (before BM25, vector, or PPR ranking), semantic similarity can rank allowed candidates inside the branch but can never cross the branch fence.

### Pick how detailed the rules are: `specificity_band(node_id, min_depth, max_depth)` {#specificity_bandnode_id-min_depth-max_depth}

`specificity_band` keeps only results between two levels of the tree, `[min_depth, max_depth]`. Use it when an agent needs rules at clause or policy level (for example depth `2` to `4`), and not the broad summary at the top (depth `0`) or single tickets at the bottom.

## Checks before the tree changes {#structural-guards-no_cycles-and-check_parent_not_solely_semantic}

An AI cannot change your tree by itself. A new link that an agent suggests needs a person's approval, and first has to pass three checks. A link that would make a loop is refused. So is a link whose only reason is that two names sound alike.

<details>
<summary>In technical terms</summary>

Live episode extraction never silently mutates the compiled taxonomy. Any proposed parent-child edge from lower-authority extractors or agents is routed to Quarantine (`taxonomy_mutation_quarantined`) and must pass deterministic structural validators before a human `curator` can promote it:

- **`no_self_loops`** refuses any edge where a node names itself as its own parent.
- **`no_cycles`** walks the compiled ancestor chain and refuses any link where the proposed child is already an ancestor of the proposed parent, preserving the rooted tree invariant.
- **`check_parent_not_solely_semantic`** refuses any proposed parent attachment backed solely by semantic/cosine similarity (`solely_semantic = true`) without explicit structural or human-verified evidence. Near-synonym entities belong on horizontal associative links for Rust PPR, not inside the vertical permission tree.

</details>

Some data is a network with loops and not a tree, such as who pays whom. Do not give it to `taxonomy compile`. Store those links as associative triples instead (see [What Memory keeps, and what it does not](/memory/data/)).

## Related pages {#related-pages}

- See how the branches of the tree decide who may see what, in [Who may read and write](/memory/write-guard/).
- See how `taxonomy_snapshot_id` is bound into every signed receipt in [Check a signed record](/memory/verify/).
