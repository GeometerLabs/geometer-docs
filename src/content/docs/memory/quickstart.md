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
3. **Choose.** Pick how private the data has to be. Then start from a ready example, upload your own list, or describe your teams and limits in plain English. Review what each AI can see, then click **Confirm & Lock**.
4. **Connect.** Drop in your documents. Then connect Claude, Cursor or VS Code with one command. That assistant gets a key with limited rights, and your old settings file is first kept as a `.bak` copy.

   ```bash
   geometer-memory connect claude    # or: cursor | vscode | chatgpt | print
   ```

5. **Finish.** Ask your first question. You see the facts that Memory gave the AI, and the signed record of that answer.

<details>
<summary>In technical terms</summary>

- `start` makes the folder `~/.geometer-memory` with fresh private signing and API keys, readable only for you.
- It opens `http://127.0.0.1:7445/console` with a one-time sign-in link and lands in your **Live Workspace**.
- Step 2 shows the combined terms. The signed record of your acceptance can be checked offline with `memory-verify`.
- Step 3 offers the privacy modes `standard-vpc`, `trust-vault` and `trust-sealed`, and four starter templates (*Support & Operations*, *Sales & Pricing*, *HR & Policies*, *E-commerce Catalog*). You can upload a CSV tree instead, or use **Draft My Setup**.
- Step 4 takes PDFs, Word `.docx` files, Markdown or CSV spreadsheets, dragged onto any branch. Under **Connectors** you can sync a local folder or import exports.
- Step 5 runs a **First Recall** against your workspace and shows the Guarded Memory Block with its signed receipt, an offline verify command and a JSON download.
- For a team that connects over the network (`/mcp`), you need a [licence](/memory/install/#licence). IT then connects your company sign-in through your identity provider or signed proxy headers. Users outside an allowed group get no access.

</details>

## 1. Load the example {#1-initialize-the-local-demo-workspace}

The rest of this page is for people who connect their own program. You work with a ready example: a company with its departments and products, its rules, a few customers and 20 support tickets.

The free trial has one workspace, so the example goes into the workspace that `start` made. Do this before you load your own documents. Stop the server with Ctrl+C, and then run:

```bash
geometer-memory init --demo enterprise-upgrade --data-dir ~/.geometer-memory
```

The last lines show seven checks that the command ran on the example. In one of them, a chat message tries to change a price rule. In another, a hidden order in a PDF tries to change a bank account.

```text
probes_passed: 7/7 leaks: 0
receipt_verify_status: proved_for_model
```

Now ask a question, and save the signed record of the answer:

```bash
geometer-memory recall --data-dir ~/.geometer-memory \
  --output-receipt ./context_receipt.json "customer plan"
```

```text
facts: 3 unverified_proposals: 0 receipt_id: rcpt_b823c0d004d84c34876b06659a02732b
  [world|tier=4] customer_418.customer.plan = "enterprise_gold" (score=12.878, ppr=0.599)
  [world|tier=4] customer_419.customer.plan = "enterprise_platinum" (score=11.884, ppr=0.401)
  [world|tier=4] customer_418.customer.internal_risk_flag = "manual_review_required" (score=7.897, ppr=0.599)
```

You see every customer, because you ask as the owner of the workspace. In step 4, a program asks for one customer only.

<details>
<summary>In technical terms</summary>

The command compiles a 1,000-node company hierarchy, applies branch-scoped access rules, and writes 9 authoritative `supplied` records and 20 multi-hop support tickets. The checks cover poisoned chat claims, indirect prompt injection, overwriting a read-only block, a contradiction with an official fact, a confused deputy and a bridge between two branches.

</details>

## 2. Start the server and open the browser page {#2-start-the-local-server-and-embedded-console}

Start the server again. Its browser page is called the Console.

```bash
geometer-memory start
```

If you have not finished the set-up in the browser, do it now. Until somebody accepts the terms there, the server refuses every question from a program with `terms_not_accepted`. On a computer without a browser, use `geometer-memory terms accept --by "Your Name"`.

In the Console you see your company tree, where a fact came from, what was true on an earlier date, and the facts that need a person's review. You can also view it as one user would see it.

In a second terminal, check that the server answers:

```bash
curl -s http://127.0.0.1:7445/healthz
```

The answer holds `verifying_key_hex`. This is the public key of your workspace, and you need it in step 6.

<details>
<summary>In technical terms</summary>

The HTTP/JSON server, the MCP address `/mcp` and the Console share `127.0.0.1:7445`. The Console is built into the program and loads nothing from a CDN. You can browse the compiled taxonomy tree, trace multi-hop PPR paths back to source spans, scrub the bitemporal `as_of` timeline, review quarantined writes, and simulate `agent ∩ user` access with **View As Principal**.

`geometer-memory serve` starts the same server without opening a browser. With a [licence](/memory/install/#licence) it can also listen for other computers and offer gRPC on port 7446.

</details>

## 3. Connect your own AI agent {#3-connect-an-ai-agent-over-mcp}

An AI agent talks to Memory through MCP, a common way to plug tools into an AI. The agent gets a key, and it sees only what that key allows. For Claude, Cursor or VS Code, one command does all of it:

```bash
geometer-memory connect --dry-run claude   # shows the change first
geometer-memory connect claude             # or: cursor | vscode | chatgpt
```

For another agent, print the settings and copy them:

```bash
geometer-memory connect print
```

The settings contain a key that starts with `gm_mem_agent_`. Your own program uses the same key in the next steps:

```bash
export GEOMETER_MEMORY_KEY="<the key that starts with gm_mem_agent_>"
```

<details>
<summary>The tools that the agent gets</summary>

- `get_memory_blocks`: gives short, ready-made text for the prompt, with a signed `ContextReceipt`.
- `recall_facts`: finds facts with BM25, vectors and a graph walk, inside the branches that the key allows, for a given `as_of` date.
- `lookup_taxonomy`: shows a place in the company tree and the rules that apply there.
- `propose_memory`: suggests a fact through the Write Guard. A contradiction goes to a person for review, and the official fact stays.
- `update_block`: writes only to blocks for the agent's own notes, after a check for hidden orders and secrets.
- `record_experience`: adds what happened to the `experience` plane.
- `explain_lineage`: shows from which source a fact came.
- `verify_receipt`: checks the signature of a record.

</details>

## 4. Ask a question from TypeScript {#4-query-from-typescript-geometermemory}

Your program asks Memory for the facts it needs before it answers a customer. It asks in the name of that customer, so it does not get another customer’s records. This works over plain HTTP, so you need no library.

Save this as `ask.ts` and run it with `node ask.ts` (Node 24 or newer):

```ts
const response = await fetch("http://127.0.0.1:7445/v1/recall", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.GEOMETER_MEMORY_KEY}`,
    "X-Geometer-Act-As": "customer:customer_418",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query: "customer plan", min_authority: "human_approved" }),
});
const { facts, receipt } = await response.json();

for (const fact of facts) console.log(fact.entity_id, fact.predicate, fact.value);
console.log("Signed record:", receipt.payload.receipt_id);
```

Now only the plan of this one customer comes back:

```text
customer_418 customer.plan enterprise_gold
Signed record: rcpt_2bbc14ecca02498d9f5e28be614be7ee
```

With `min_authority` you get only facts from your own systems, or facts that a person approved.

<details>
<summary>In technical terms</summary>

`X-Geometer-Act-As` takes `customer:<id>`, `user:<id>` or a signed JWT of your identity provider. The answer is the intersection of what the key and that person may see (`agent ∩ user`).

</details>

## 5. Ask a question from Python {#5-query-from-python-geometer-memory}

This program asks for ready-made text for the prompt of your AI, in place of single facts. It also saves the signed record of the answer to a file.

```python
import json
import os
import urllib.request

request = urllib.request.Request(
    "http://127.0.0.1:7445/v1/blocks",
    data=json.dumps({
        "session_id": "sess_demo_01",
        "query": "customer plan",
        "block_names": ["active_policy", "customer_record", "past_outcomes", "working_notes"],
    }).encode(),
    headers={
        "Authorization": "Bearer " + os.environ["GEOMETER_MEMORY_KEY"],
        "X-Geometer-Act-As": "customer:customer_418",
        "Content-Type": "application/json",
    },
)
answer = json.load(urllib.request.urlopen(request))

for block in answer["blocks"]:
    if block["rendered_text"]:
        print(block["name"], block["rendered_text"])

with open("context_receipt.json", "w", encoding="utf-8") as file:
    json.dump(answer["receipt"], file, indent=2)
```

```text
customer_record customer_418.customer.plan = "enterprise_gold"
```

The blocks `active_policy`, `customer_record` and `past_outcomes` hold official facts. The block `working_notes` holds notes of the agent, which nobody has checked.

## 6. Check the record without a network {#6-verify-the-receipt-offline}

Anyone with the saved file and your public key can check it on their own computer. If somebody changed one letter, the check fails.

Check the file with `memory-verify`, a separate Apache-2.0 program. The public key is the `verifying_key_hex` from step 2:

```bash
memory-verify receipt --pubkey "<verifying_key_hex>" ./context_receipt.json
```

The first line says `status: proved_for_model`, and the program lists every check that it made. Change one letter in `context_receipt.json` and run the command again. Now the first line says `status: counterexample`, and the program ends with exit code `1`.

## Where to go next {#where-to-go-next}

- Read [What Memory keeps, and what it does not](/memory/data/) before you load your own data.
- Give Memory your own lists of departments, products and policies, in [Use your company’s own structure](/memory/taxonomy/).
- Decide who may write and read, and what needs approval, in [Who may read and write](/memory/write-guard/).
- Check policy, balance and approval at the moment of the action, and let an agent suggest changes, in [Check the rule again before acting](/memory/action-checks/).
- See the open-source engine, the `billing-credit` CLI demo and measured read speeds in [GeometerDB](/memory/geometerdb/).
- Delete one person’s data on request, in [Delete a person’s data](/memory/erasure/).
- Check records from the command line or in a browser (WebAssembly), in [Check a signed record](/memory/verify/).
