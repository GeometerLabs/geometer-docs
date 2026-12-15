---
title: "GeometerDB"
description: "Run a guarded credit locally, compare permissions, test your own agent rules and verify signed receipts with GeometerDB."
---

**Give AI agents memory they can safely act on.**

Keep business rules separate from chat. Check what an agent can see and whether an action fits those rules. Get a signed record of what happened.

[Try a credit in your browser](https://memory.geometer.dev/db/#playground) · [Install locally](#install-locally) · [Examples](https://github.com/GeometerLabs/geometerdb/blob/main/examples/README.md) · [Apache-2.0](https://github.com/GeometerLabs/geometerdb/blob/main/LICENSE)

```text
A support agent requests a $5,000 credit.
  ✓ The agent has permission and the current limit is $5,000.
    Finance lowers the limit to $2,000 before billing writes.
  ✗ The billing tool rejects the old policy version. Credit issued $0.
  ✓ GeometerDB records the refusal and signs a receipt.
```

Open [the standalone playground](https://github.com/GeometerLabs/geometerdb/blob/main/crates/geometerdb-cli/src/playground.html) from a checkout for a browser simulation. Studio runs the real engine with a simulated billing ledger. Neither requires an LLM, a payment account or a cloud API key.

## Install locally

From a checkout with Rust 1.89 or newer, run the following. The first build can take a few minutes.

```sh
git clone https://github.com/GeometerLabs/geometerdb
cd geometerdb
cargo install --locked --path crates/geometerdb-cli
geometerdb demo
geometerdb test --template support
geometerdb serve --demo
```

Open the private Studio link printed in your terminal. Choose **Lower the cap**, run the check and verify the signed receipt. Then try **Skip the recheck**. The older tool posts the credit, so the record needs review. Stop the server with Ctrl+C. Demo data disappears on exit.

[Distribution and Docker](https://github.com/GeometerLabs/geometerdb/blob/main/docs/distribution.md) · [Write your own safety tests](https://github.com/GeometerLabs/geometerdb/blob/main/examples/safety.md) · [Documentation](https://docs.geometer.dev/memory/geometerdb/)

## Guard a tool

With the CLI installed, run `python3 examples/python_agent.py` or `node --experimental-strip-types examples/ts_agent.ts`. Both start a private local process and discard the database when closed. For persistent storage pass a database path to `local`.

### Python

From a source checkout use `PYTHONPATH=sdk/python` or install the client with `python3 -m pip install ./sdk/python`.

```python
from geometerdb import GeometerDB, GeometerDBError

with GeometerDB.local() as db:
    db.set("refund_limit", 5000)
    db.allow("support_bot")

    @db.guard(agent="support_bot", require="amount <= refund_limit")
    def refund(amount):
        return "simulated_transaction_1"

    try:
        refund(5001)
    except GeometerDBError as error:
        print(error)  # RULE_DENIED before refund runs
    print(refund(2500).verdict)
```

### JavaScript and TypeScript

```js
import { GeometerDB } from "./sdk/typescript/geometerdb.mjs";

const db = await GeometerDB.local();
try {
  await db.set("refund_limit", 5000);
  await db.allow({ agent: "support_bot" });
  const refund = db.guard(
    { agent: "support_bot", action: "refund", require: "amount <= refund_limit" },
    () => "simulated_transaction_1",
  );
  console.log((await refund({ amount: 2500 })).verdict);
} finally {
  await db.close();
}
```

### Embedded Rust

```sh
cargo run -p geometerdb --example quickstart
cargo run -p geometerdb --example stale_policy_guard
```

Use the [Rust facade](https://github.com/GeometerLabs/geometerdb/blob/main/crates/geometerdb/examples/quickstart.rs) for SQLite or PostgreSQL 17. Python and TypeScript use the HTTP service. Keep the trusted wrapper in your application and expose only its narrow tool to the agent.

**What the check covers.** A required fact pins a version. A comparison rule checks a value. The wrappers compare typed arguments, then recheck freshness before dispatch. The simple examples use advisory mode, so success carries a warning. Only the external tool can check the relevant versions atomically as it writes. Use [a conditional adapter](https://github.com/GeometerLabs/geometerdb/blob/main/examples/agent_tool_guard_recipes.md) for real side effects. Never retry a payment just because the response timed out.

## Use your own facts

```sh
geometerdb put customer_418 billing.cap 5000 --branch billing
geometerdb allow support_bot --branch billing
geometerdb ask --agent support_bot "credit cap"
geometerdb status
```

This branch-wide example stores an unscoped policy. For a private customer record, add `--customer customer_418` on the write and `--for customer_418` on the grant and read. All commands default to tenant `default` and local file `./geometer.db` unless PostgreSQL is configured.

Start from a **new** local path with the `support`, `ecommerce`, `hr` or `finance` template. Import trusted facts only. The importer validates the file before writing, then saves rows individually. Existing matching facts can be superseded. Access grants stay unchanged.

```sh
geometerdb init --template support --db support.db
geometerdb import examples/customers.csv --dry-run
geometerdb import examples/customers.csv --db support.db
geometerdb import examples/policies.json --db support.db
geometerdb serve --db support.db
```

Use **View as agent** to compare access, **History & links** to explore earlier values and relationships, and **Quarantine** to review proposed changes. Keeping a note records a reference and leaves untrusted text in the review queue.

## Connect an agent

Copy [the MCP configuration](https://github.com/GeometerLabs/geometerdb/blob/main/examples/mcp-config.json) to try the disposable dataset. For your own data, use `geometerdb mcp --db support.db --agent support_bot`. The default profile binds one identity and exposes scoped search, advisory checks and proposals. The optional `--admin` profile can grant access, directly change official records and erase data. Reserve it for trusted operators.

The HTTP server binds to loopback. Treat its private Studio URL like a password. For scripted access set `GEOMETERDB_TOKEN` to a random admin secret with at least 32 characters and pass the same value as the client’s `token`. Set a distinct `GEOMETERDB_AGENT_TOKEN` and `--agent` for restricted access. Keep the server on a trusted interface. See [key migration and authentication](https://github.com/GeometerLabs/geometerdb/blob/main/docs/distribution.md).

## Where it fits

Keep your application database and search stack. Use GeometerDB alongside them when a stale approval, wrong customer or disputed tool call matters. A receipt authenticates the signed record when verified with a trusted public key. It cannot independently establish what happened in another system or everything the model saw.

GeometerDB includes the engine, local Studio, SDKs, CLI, local MCP, templates and safety checks. [Geometer Memory](https://memory.geometer.dev/) adds team identity, enterprise connectors, guided onboarding, operational administration and confidential deployment options.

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
- **Why no custom storage format was needed on SQLite:** Splitting scoped retrieval into two $O(\log N)$ composite indexed seeks (tenant + subject + time, plus a partial index for tenant global policies) paired with $O(1)$ incremental 256-bucket snapshot roots keeps full ACL evaluation, bitemporal filtering, BM25, bounded k-hop PPR, Ed25519 signing, and audit-chain persistence flat as unrelated tenant data scales 100x.

### Honest untested boundaries

The table above measures **local SQLite WAL with a warm page cache** only:

- **Live PostgreSQL 17 with `FORCE ROW LEVEL SECURITY`:** Ordered migrations (`v1 -> v3`), populated previous-release (`efdcebc`) upgrade checks, tenant isolation, and full SQLite/PostgreSQL public-API parity run end-to-end in CI (`postgres:17`). Live PostgreSQL latency on your own hardware and network can be measured directly using `geometerdb bench scoped-read --postgres-url <url>`.
- **Cold-cache disk eviction:** The recorded SQLite WAL trial used a warm page cache; forced cold-cache eviction trials have not yet been run.
- **Multi-host network contention:** The recorded trial ran single-process interleaved writes on local disk, not multi-host network contention.

## Open-core boundary and receipt discipline

GeometerDB `v0.1.0-alpha` is published under the **Apache-2.0** license at [GeometerLabs/geometerdb](https://github.com/GeometerLabs/geometerdb) with a clear boundary between the open engine and the Geometer Memory enterprise product:

1. **Permissive-only Apache-2.0 engine:** All standalone GeometerDB crates, the `geometerdb` CLI (including local REST/Studio and stdio MCP), the zero-dependency Python and TypeScript clients, and the `geometerdb-verify` offline receipt checker are Apache-2.0 with strictly permissive dependencies (zero AGPL, GPL, LGPL, MPL, SSPL, or BSL/BUSL dependencies, enforced via `deny.toml`).
2. **Enterprise layer in Geometer Memory:** Geometer Memory builds directly on GeometerDB to add the 5-step Guided Setup Wizard, full 5-mode Memory Visualiser and Quarantine Console, Remote OAuth 2.1 MCP server, SSO/OIDC + SCIM, SaaS and folder connectors, curated enterprise screening rulepacks, desktop packaging, and `trust-vault` / `trust-sealed` confidential privacy modes.
3. **Open benchmark reproducibility:** Anyone can reproduce the SQLite WAL benchmark or measure live PostgreSQL 17 `FORCE ROW LEVEL SECURITY` latency on their own host via `geometerdb bench scoped-read --postgres-url <url>`, with open tracking in `bench/scoped-read/RESULTS.md`.
4. **Receipt honesty on every release:** Every receipt proves what GeometerDB / Geometer Memory signed as returned or recorded. It does *not* prove what else entered the agent's system prompt, online ledger completeness, signer-key revocation, or erasure of cold offline backups, and any downstream tool without conditional write checks records an explicit `committed_unconditional_warning` (or `awaiting_reconciliation` when an external commit raced past a stale local precondition).

## Related docs

- [GeometerDB Product Overview (memory.geometer.dev/db)](https://memory.geometer.dev/db) — Plain-English overview, comparison cards, and open-core boundary.
- [GeometerDB on GitHub](https://github.com/GeometerLabs/geometerdb) — Apache-2.0 source code (`v0.1.0-alpha`), CLI, Studio, MCP server, Python/TypeScript/Rust clients, and benchmark harness.
- [Pre-Action Checks and Proposed Writes](/memory/action-checks/) — HTTP API, MCP tools, `ActionReceipt` verification, and task-scoped proposed writes.
- [Geometer Memory Overview](/memory/) — How the enterprise product layers SSO, Remote OAuth MCP, connectors, setup wizard, Visualiser, and privacy modes on top of GeometerDB.
- [Verify receipts offline](/memory/verify/) — Standalone Apache-2.0 verification CLI and WebAssembly library.
