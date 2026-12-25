---
title: "Quickstart"
description: "Start Memory on your own computer, add a few documents, ask a question, and check where the answer came from."
---

You can set up Memory in two ways. The first is a page in your browser, where you write no code. The second is the terminal, for people who connect their own program. Both end the same way: you ask a question, and you open the record of the answer.

## 0. Set it up in your browser, without code {#0-guided-browser-setup-no-coding-needed}

[Install Geometer Memory](/memory/install/) first. On macOS or Linux it is one line:

```bash
curl -fsSL https://memory.geometer.dev/install.sh | sh
```

Then start it:

```bash
geometer-memory start
```

Your browser opens with a sign-in link that works once. A set-up in five steps follows, in simple words.

1. **Welcome.** What Memory does, and what it cannot do.
2. **Terms.** Read them, save or print them, type your name and tick to accept. Your acceptance is saved as a signed record.
3. **Choose.** Pick how private the data has to be. Then start from a ready example, upload your own list, or describe your teams and limits in plain English. Look at what each AI can see, then click **Confirm & Lock**.
4. **Connect.** Drop in your documents. Then connect Claude, Cursor or VS Code with one command. That assistant gets a key with limited rights, and your old settings file is first kept as a `.bak` copy.

   ```bash
   geometer-memory connect claude    # or: cursor | vscode | chatgpt | print
   ```

5. **Finish.** Ask your first question. You see the facts that Memory gave the AI, and the signed record of that answer.

<details>
<summary>In technical terms</summary>

- `start` creates fresh private signing and API keys for your workspace, locked to owner-only permissions. Demo keys are used only when you pass `--demo`.
- It opens `http://127.0.0.1:7445/console` with a one-time sign-in link and lands in your **Live Workspace**. It never falls back to demo mode without telling you.
- The 5-step Setup Wizard runs in **Simple mode** by default.
- Step 2 shows the combined terms. The signed record of your acceptance can be checked offline with `memory-verify`.
- Step 3 offers the privacy modes `standard-vpc`, `trust-vault` and `trust-sealed`, and four starter templates (*Support & Operations*, *Sales & Pricing*, *HR & Policies*, *E-commerce Catalog*). You can upload a CSV tree instead, or use **Draft My Setup**.
- Step 4 takes PDFs, Word `.docx` files, Markdown or CSV spreadsheets, dragged onto any branch. Under **Connectors** you can sync a local folder or import exports.
- Step 5 runs a **First Recall** against your workspace and shows the Guarded Memory Block with its signed receipt, an offline verify command and a JSON download.
- For team deployments over remote MCP (`/mcp`), IT connects your company sign-in through your identity provider or signed proxy headers. Unverified login forms are refused by default, and users outside an allowed group are denied access.

</details>

## 1. Make a demo workspace {#1-initialize-the-local-demo-workspace}

The rest of this page is for people who connect their own program. You start with a ready example, a company with its levels, its rules and some support tickets.

Create a workspace and seed the bundled `enterprise-upgrade` scenario:

```bash
mkdir memory-demo && cd memory-demo
geometer-memory init --demo enterprise-upgrade
```

The command prints your local keys. Some of the tickets are traps that are planted on purpose, such as a false message.

<details>
<summary>In technical terms</summary>

The demo command compiles a 1,000-node company hierarchy, applies branch-scoped access rules, and syncs authoritative `supplied` records alongside 20 multi-hop support tickets (including planted poisoning, confused-deputy and bridge-leak probes). It prints your local scoped keys (`gm_mem_agent_*`, `gm_mem_curator_*`, `gm_mem_privacy_*`) plus the 64-character hex Ed25519 signer public key.

</details>

Export the agent key and signer public key in your shell:

```bash
export GEOMETER_MEMORY_KEY="gm_mem_agent_demo_key"
export GEOMETER_MEMORY_PUBKEY="<64-hex-signer-public-key>"
```

## 2. Start the server and open the browser page {#2-start-the-local-server-and-embedded-console}

The server runs on your own computer. Its browser page is called the Console.

This starts the HTTP/JSON server (`127.0.0.1:7445`) and the gRPC server (`127.0.0.1:7446`) on your workspace:

```bash
geometer-memory serve --data-dir .
```

Check health and readiness in a second terminal:

```bash
curl -s http://127.0.0.1:7445/healthz
curl -s http://127.0.0.1:7445/readyz
```

Open `http://127.0.0.1:7445/console` in your browser. There you see your company tree, where a fact came from, what was true on an earlier date, and the facts that wait for a person. You can also look at it as one user would see it.

<details>
<summary>In technical terms</summary>

The Memory Visualiser & Console is built into the program and loads nothing from a CDN. You can browse the compiled taxonomy tree, trace multi-hop PPR paths back to source spans, scrub the bitemporal `as_of` timeline, review quarantined writes, and simulate `agent ∩ user` access with **View As Principal**.

</details>

## 3. Connect your own AI agent {#3-connect-an-ai-agent-over-mcp}

An AI agent talks to Memory through MCP, a common way to plug tools into an AI. The agent gets a key, and it sees only what that key allows.

This runs the Model Context Protocol server (`geometer-memory mcp`) over stdio, for Claude, coding assistants or your company’s agent programs:

```bash
geometer-memory mcp --data-dir . --api-key "$GEOMETER_MEMORY_KEY"
```

<details>
<summary>The tools that the agent gets</summary>

The MCP server exposes scoped tools over stdio or Remote OAuth MCP (`POST /mcp`), including:

- `get_memory_blocks`: fetches token-bounded, read-only and opinion Memory Blocks with a signed `ContextReceipt`.
- `recall_facts`: runs subgraph-fenced hybrid BM25, vector, and Rust PPR recall at a given `as_of` timestamp.
- `lookup_taxonomy`: inspects compiled branch prefixes, ancestors, and inherited rules.
- `geometer_prepare_action` and `geometer_commit_action`: run [Check the rule again before acting](/memory/action-checks/) before consequential tool calls and record signed `ActionReceipt`s afterward.
- `propose_memory`: submits lower-authority claims through the Write Guard (quarantining contradictions instead of mutating `world` truth).
- `update_block`: writes only to designated `agent_opinion_only` blocks after injection and secret screening.
- `record_experience`: appends an immutable outcome record to the `experience` plane.
- `explain_lineage`: traces a recalled fact back to its source episode fingerprint and hop path.
- `verify_receipt`: checks a receipt's signature and schema.

</details>

## 4. Ask a question from TypeScript (`@geometer/memory`) {#4-query-from-typescript-geometermemory}

Your program asks Memory for the facts it needs before it answers a customer. It asks in the name of that customer, so it does not get another customer’s records.

<details>
<summary>In technical terms</summary>

The TypeScript SDK (`@geometer/memory`, Node 18+) has no dependencies. It binds delegated user tokens via `withActAs(...)`, captures every `ContextReceipt` automatically, and renders Guarded Memory Blocks into an XML envelope for the prompt that separates read-only truth from unverified agent notes.

</details>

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

Before an action, ask only for facts from your own systems or facts that a person approved:

```ts
const recallRes = await scoped.recall({
  query: "late fee waiver policy",
  planes: ["world"],
  min_authority: "human_approved",
  k: 8,
});

console.log("Authoritative facts:", recallRes.facts.length);
```

## 5. Ask a question from Python (`geometer-memory`) {#5-query-from-python-geometer-memory}

The Python program does the same job as the TypeScript one. It also saves the record of the answer to a file.

<details>
<summary>In technical terms</summary>

The Python SDK (`geometer-memory`, Python 3.12+) has no dependencies. It mirrors the same client, `with_act_as(...)` scoping, automatic receipt capture and block renderer for prompts.

</details>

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

## 6. Check the record without a network {#6-verify-the-receipt-offline}

Anyone with the saved file and your public key can check it on their own computer. If somebody changed one letter, the check fails.

The record is called a `ContextReceipt` in the program. Check it with `memory-verify`, a separate Apache-2.0 program, and your server's Ed25519 public key:

```bash
memory-verify receipt --pubkey "$GEOMETER_MEMORY_PUBKEY" --json ./context_receipt.json
```

A valid receipt exits `0` with `"status": "proved_for_model"` and lists every checked claim alongside explicit `untested_boundaries`. Tamper with a single character in `context_receipt.json` and run the command again to see it exit `1` (`counterexample`).

## Where to go next {#where-to-go-next}

- Read [What Memory keeps, and what it does not](/memory/data/) before you load your own data.
- Give Memory your own lists of departments, products and policies, in [Use your company’s own structure](/memory/taxonomy/).
- Decide who may write and read, and what waits for a person, in [Who may read and write](/memory/write-guard/).
- Check policy, balance and approval at the moment of the action, and let an agent suggest changes, in [Check the rule again before acting](/memory/action-checks/).
- See the open-source engine, the `billing-credit` CLI demo and measured read speeds in [GeometerDB](/memory/geometerdb/).
- Delete one person’s data on request, in [Delete a person’s data](/memory/erasure/).
- Check records from the command line or in a browser (WebAssembly), in [Check a signed record](/memory/verify/).
