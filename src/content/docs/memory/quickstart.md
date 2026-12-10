---
title: "Quickstart"
description: "Initialize the local enterprise-upgrade demo, start the HTTP/gRPC and MCP servers, query Guarded Memory Blocks from TypeScript or Python, and verify a signed ContextReceipt offline."
---

This walkthrough covers both the **non-technical guided setup** (zero JSON editing) and the developer CLI/SDK loop — compiling a company hierarchy, dragging in documents or connecting SaaS folders, connecting Claude/Cursor/VS Code or a remote SSO team MCP link, and verifying signed receipts offline.

## 0. Guided browser setup (no coding needed)

[Install Geometer Memory](/memory/install/) first. On macOS or Linux it is one line:

```bash
curl -fsSL https://memory.geometer.dev/install.sh | sh
```

Then start the private local server and open the built-in browser workspace:

```bash
geometer-memory start
```

`start` creates fresh private signing and API keys for your workspace (locked to owner-only permissions — demo keys are used only when you pass `--demo`), opens `http://127.0.0.1:7445/console` with a one-time sign-in link, and lands in your **Live Workspace** (never silently falling back to demo mode). The **5-step Setup Wizard** runs in **Simple mode** by default:

1. **Welcome (Step 1):** What Geometer Memory does and its honest limits.
2. **Terms (Step 2):** Review, save, or print the combined terms, type your name, and tick to accept — saved as a signed record that you can verify offline with `memory-verify`.
3. **Choose (Step 3):** Pick your privacy mode (`standard-vpc`, `trust-vault`, `trust-sealed`) and one of four starter templates (*Support & Operations*, *Sales & Pricing*, *HR & Policies*, *E-commerce Catalog*), upload a CSV tree, or describe your teams and limits in plain English under **Draft My Setup** — preview what each AI can see, then click **Confirm & Lock**.
4. **Connect (Step 4):** Drag and drop PDFs, Word `.docx` files, Markdown, or CSV spreadsheets onto any branch, sync a local folder or import exports under **Connectors**, and connect Claude, Cursor, or VS Code in one command with a limited agent key (an automatic `.bak` backup of your config is saved first):

```bash
geometer-memory connect claude    # or: cursor | vscode | chatgpt | print
```

5. **Finish (Step 5):** Run a live **First Recall** against your workspace and inspect the returned Guarded Memory Block alongside its signed receipt (with an offline verify command and JSON download).

For team deployments over remote MCP (`/mcp`), IT connects your company sign-in through your identity provider or signed proxy headers — unverified login forms are refused by default, and users outside an allowed group are denied access.

## 1. Initialize the local demo workspace

Create a workspace and seed the bundled `enterprise-upgrade` scenario:

```bash
mkdir memory-demo && cd memory-demo
geometer-memory init --demo enterprise-upgrade
```

The demo command compiles a 1,000-node company hierarchy, applies branch-scoped access rules, syncs authoritative `supplied` records alongside 20 multi-hop support tickets (including planted poisoning, confused-deputy, and bridge-leak probes), and prints your local scoped keys (`gm_mem_agent_*`, `gm_mem_curator_*`, `gm_mem_privacy_*`) plus the 64-character hex Ed25519 signer public key.

Export the agent key and signer public key in your shell:

```bash
export GEOMETER_MEMORY_KEY="gm_mem_agent_demo_key"
export GEOMETER_MEMORY_PUBKEY="<64-hex-signer-public-key>"
```

## 2. Start the local server and embedded Console

Start the HTTP/JSON (`127.0.0.1:7445`) and gRPC (`127.0.0.1:7446`) server against your workspace:

```bash
geometer-memory serve --data-dir .
```

Check health and readiness in a second terminal:

```bash
curl -s http://127.0.0.1:7445/healthz
curl -s http://127.0.0.1:7445/readyz
```

Open `http://127.0.0.1:7445/console` in your browser to inspect the embedded, zero-CDN Memory Visualiser & Console: browse the compiled taxonomy tree, trace multi-hop PPR paths back to source spans, scrub the bitemporal `as_of` timeline, review quarantined writes, and simulate `agent ∩ user` access with **View As Principal**.

## 3. Connect an AI agent over MCP

Run the scoped Model Context Protocol server over stdio (`geometer-memory mcp`) for Claude, coding assistants, or enterprise agent runtimes:

```bash
geometer-memory mcp --data-dir . --api-key "$GEOMETER_MEMORY_KEY"
```

The MCP server exposes scoped tools over stdio or Remote OAuth MCP (`POST /mcp`), including:

- `get_memory_blocks` — fetches token-bounded, read-only and opinion Memory Blocks with a signed `ContextReceipt`.
- `recall_facts` — runs subgraph-fenced hybrid BM25, vector, and Rust PPR recall at a given `as_of` timestamp.
- `lookup_taxonomy` — inspects compiled branch prefixes, ancestors, and inherited rules.
- `geometer_prepare_action` and `geometer_commit_action` — run [Pre-Action Checks](/memory/action-checks/) before consequential tool calls and record signed `ActionReceipt`s afterward.
- `propose_memory` — submits lower-authority claims through the Write Guard (quarantining contradictions instead of mutating `world` truth).
- `update_block` — writes only to designated `agent_opinion_only` blocks after injection and secret screening.
- `record_experience` — appends an immutable outcome record to the `experience` plane.
- `explain_lineage` — traces a recalled fact back to its source episode fingerprint and hop path.
- `verify_receipt` — checks a receipt's signature and schema.

## 4. Query from TypeScript (`@geometer/memory`)

The zero-dependency TypeScript SDK (`@geometer/memory`, Node 20+) binds delegated user tokens via `withActAs(...)`, captures every `ContextReceipt` automatically, and renders Guarded Memory Blocks into a prompt-safe XML envelope separating read-only truth from unverified agent notes:

```ts
import { GeometerMemoryClient } from "@geometer/memory";

const baseClient = new GeometerMemoryClient({
  baseUrl: "http://127.0.0.1:7445",
  apiKey: process.env.GEOMETER_MEMORY_KEY,
});

// Enforce mandatory agent ∩ user intersection for this customer turn
const scoped = baseClient.withActAs("user_token_cust_418");

const blocksRes = await scoped.getMemoryBlocks({
  session_id: "sess_demo_01",
  query: "return window and open escalations",
  block_names: ["active_policy", "customer_record", "past_outcomes", "working_notes"],
});

const promptSection = scoped.renderBlocksForPrompt(blocksRes.blocks, {
  memorySnapshotId: blocksRes.memory_snapshot_id,
});

console.log(promptSection);
console.log("Receipt ID:", scoped.lastReceipt?.payload.receipt_id);
```

Run an action-grade `world` recall with a minimum authority floor:

```ts
const recallRes = await scoped.recall({
  query: "late fee waiver policy",
  planes: ["world"],
  min_authority: "human_approved",
  k: 8,
});

console.log("Authoritative facts:", recallRes.facts.length);
```

## 5. Query from Python (`geometer-memory`)

The zero-dependency Python SDK (`geometer-memory`, Python 3.12+) mirrors the same client, `with_act_as(...)` scoping, automatic receipt capture, and prompt-safe block renderer:

```python
import json
import os
from geometer_memory import AuthorityTier, EpistemicPlane, GeometerMemoryClient

client = GeometerMemoryClient(
    "http://127.0.0.1:7445",
    api_key=os.environ["GEOMETER_MEMORY_KEY"],
)

# Scope requests to the delegated end-user (agent ∩ user intersection)
scoped = client.with_act_as("user_token_cust_418")

blocks_res = scoped.get_memory_blocks(
    session_id="sess_demo_01",
    query="return window and open escalations",
    block_names=["active_policy", "customer_record", "past_outcomes", "working_notes"],
)

prompt_xml = scoped.render_blocks_for_prompt(
    blocks_res.blocks,
    memory_snapshot_id=blocks_res.memory_snapshot_id,
)
print(prompt_xml)

recall_res = scoped.recall(
    "late fee waiver policy",
    planes=[EpistemicPlane.WORLD],
    min_authority=AuthorityTier.HUMAN_APPROVED,
    k=8,
)
print("Recalled facts:", len(recall_res.facts))

# Save the signed ContextReceipt for offline verification
if scoped.last_receipt is not None:
    with open("context_receipt.json", "w", encoding="utf-8") as fh:
        json.dump(scoped.last_receipt.to_dict(), fh, indent=2)
```

## 6. Verify the receipt offline

Verify any saved `ContextReceipt` without network access using the standalone Apache-2.0 `memory-verify` binary pinned to your server's Ed25519 public key:

```bash
memory-verify receipt --pubkey "$GEOMETER_MEMORY_PUBKEY" --json ./context_receipt.json
```

A valid receipt exits `0` with `"status": "proved_for_model"` and lists every checked claim alongside explicit `untested_boundaries`. Tamper with a single character in `context_receipt.json` and run the command again to see it exit `1` (`counterexample`).

## Where to go next

- Review [What Memory keeps, and what it does not](/memory/data/) before wiring production datasets.
- Compile your own org, RBAC, or SKU hierarchy in [Enterprise Taxonomy Compiler](/memory/taxonomy/).
- Configure protected namespaces, quarantine rules, and `agent ∩ user` ACLs in [Write & Read Guard](/memory/write-guard/).
- Add action-time policy, balance, and approval checks plus proposed agent writes in [Pre-Action Checks and Proposed Writes](/memory/action-checks/).
- Explore the underlying engine, `billing-credit` CLI demo, and measured scoped-read benchmarks in [GeometerDB](/memory/geometerdb/).
- Wire per-subject right-to-erasure in [Verifiable right to erasure](/memory/erasure/).
- Integrate CLI and WebAssembly auditing in [Verify receipts offline](/memory/verify/).
