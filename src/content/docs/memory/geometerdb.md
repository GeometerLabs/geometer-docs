---
title: "GeometerDB"
description: "The open-source database under Memory. Try one guarded credit on your own computer, and check its signed record."
---

GeometerDB is the open-source database under Geometer Memory. It keeps your business rules apart from chat. It checks what an agent may see and whether an action fits the rules, and it writes a signed record of what happened.

You can [try one credit in your browser](https://memory.geometer.dev/db/#playground), [install it on your computer](#install-locally) or look at the [examples](https://github.com/GeometerLabs/geometer-memory/blob/main/examples/README.md). The licence is [Apache-2.0](https://github.com/GeometerLabs/geometer-memory/blob/main/LICENSE).

```text
A support agent requests a $5,000 credit.
  ✓ The agent has permission and the current limit is $5,000.
    Finance lowers the limit to $2,000 before billing writes.
  ✗ The billing tool rejects the old policy version. Credit issued $0.
  ✓ GeometerDB records the refusal and signs a receipt.
```

Open [the standalone playground](https://github.com/GeometerLabs/geometer-memory/blob/main/crates/geometerdb-cli/src/playground.html) from a checkout for a browser simulation. Studio runs the real engine with a simulated billing ledger. Neither requires an LLM, a payment account or a cloud API key.

## Install on your computer {#install-locally}

There are ready-made packages, or you can build it from the source code.

### Ready-made packages (PyPI, `@geometer/memory` npm `v0.2.0`, GitHub Releases, container image) {#pypi-geometermemory-v020-npm-github-releases--container-image}

<details>
<summary>Changes to the npm package in `v0.2.0`</summary>

In `v0.2.0`, the TypeScript/Node.js SDK moved from legacy unscoped `geometerdb` (`0.1.x`) to the scoped **`@geometer/memory`** package (keeping all exported symbols `GeometerDB`, `GeometerDBError`, `ToolAborted`, `ToolUncertain`, the `geometerdb` CLI shim, and `GEOMETERDB_BIN` backwards-compatible). Prebuilt binaries and Python wheels remain available on [PyPI](https://pypi.org/project/geometerdb/), [GitHub Releases](https://github.com/GeometerLabs/geometerdb/releases), and GitHub Container Registry (GHCR).

</details>

```sh
# Node.js / TypeScript (v0.2.0 scoped SDK, zero runtime dependencies)
npm install @geometer/memory

# Migrating from legacy 0.1.x unscoped package:
# npm uninstall geometerdb && npm install @geometer/memory
# Replace `from "geometerdb"` with `from "@geometer/memory"`

# Python (bundles the native geometerdb binary, zero third-party Python dependencies)
pip install geometerdb

# Run the demo, test suite, and local Studio
geometerdb demo
geometerdb test --template support
geometerdb serve --demo
```

<details>
<summary>What each package holds</summary>

- **npm (`@geometer/memory` `0.2.0`):** ESM client with no dependencies, with `.d.mts` TypeScript declarations, `geometer-memory` and backwards-compatible `geometerdb` CLI shims, replacing legacy unscoped `geometerdb`.
- **PyPI (`geometerdb`):** Prebuilt platform wheels for macOS (Apple Silicon and Intel) and Linux (x64 and ARM64) published via OIDC Trusted Publishing.
- **Standalone binaries:** macOS (Apple Silicon and Intel) and Linux (x64 and ARM64) archives with `SHA256SUMS.txt` on [GitHub Releases](https://github.com/GeometerLabs/geometerdb/releases).

</details>

**Container image (GHCR):** Non-root image published at `ghcr.io/geometerlabs/geometerdb:v0.1.0`:

```sh
docker run --rm ghcr.io/geometerlabs/geometerdb:v0.1.0 demo
export GEOMETERDB_TOKEN="$(openssl rand -hex 32)"
docker run --rm -e GEOMETERDB_TOKEN -p 127.0.0.1:7432:7432 \
  ghcr.io/geometerlabs/geometerdb:v0.1.0 serve --demo --host 0.0.0.0
```

> The Python package, the downloads and the container image are at `v0.1.0`. The npm package is at `v0.2.0`. There is no crates.io package and no Homebrew tap yet.

### Build from the source code {#build-from-source}

From a checkout with Rust 1.89 or newer, run the following. The first build can take a few minutes.

```sh
git clone https://github.com/GeometerLabs/geometer-memory
cd geometer-memory
cargo install --locked --path crates/geometerdb-cli
geometerdb demo
geometerdb test --template support
geometerdb serve --demo
```

Open the private Studio link printed in your terminal. Choose **Lower the cap**, run the check and verify the signed receipt. Then try **Skip the recheck**. The older tool posts the credit, so the record needs review. Stop the server with Ctrl+C. Demo data disappears on exit.

More reading:

- [Distribution and Docker](https://github.com/GeometerLabs/geometer-memory/blob/main/docs/distribution.md)
- [Write your own rule checks](https://github.com/GeometerLabs/geometer-memory/blob/main/examples/safety.md)
- [Documentation](https://docs.geometer.dev/memory/geometerdb/)

## Put a check in front of a tool {#guard-a-tool}

You wrap the function that acts, such as a refund. The function runs only when the rule allows it. In the examples below, a refund of 5001 is refused when the limit is 5000.

Two small programs show this, one in Python and one in TypeScript. They are in the public repository. [Install the CLI](#install-locally) first, then take a copy of the repository and run one of them.

```sh
git clone https://github.com/GeometerLabs/geometer-memory.git
cd geometer-memory
PYTHONPATH=sdk/python python3 examples/python_agent.py
node --experimental-strip-types examples/ts_agent.ts
```

Both start a private local process and discard the database when they close. To keep the data, pass a database path to `local`.

### Python {#python}

Install with `pip install geometerdb` (or from a source checkout use `PYTHONPATH=sdk/python`).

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

### JavaScript and TypeScript {#javascript-and-typescript}

Install with `npm install @geometer/memory` (replaces legacy `geometerdb` `0.1.x`; from a source checkout, import `./sdk/typescript/geometerdb.mjs`).

```js
import { GeometerDB } from "@geometer/memory";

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

### Rust, inside your own program {#embedded-rust}

```sh
cargo run -p geometerdb --example quickstart
cargo run -p geometerdb --example stale_policy_guard
```

Use the [Rust facade](https://github.com/GeometerLabs/geometer-memory/blob/main/crates/geometerdb/examples/quickstart.rs) for SQLite or PostgreSQL 17. Python and TypeScript use the HTTP service. Keep the trusted wrapper in your application and expose only its narrow tool to the agent.

**What the check covers.** A required fact fixes which version was read. A comparison rule checks a value. The wrappers compare typed arguments, then look again that nothing changed before the tool is called. The simple examples use advisory mode, so success carries a warning. Only the external tool can check the relevant versions atomically as it writes. Use [a conditional adapter](https://github.com/GeometerLabs/geometer-memory/blob/main/examples/agent_tool_guard_recipes.md) for real side effects. Never retry a payment just because the response timed out.

## Use your own facts {#use-your-own-facts}

You can add your own limits and policies from the command line or from a file. Import only facts that you trust.

```sh
geometerdb put customer_418 billing.cap 5000 --branch billing
geometerdb allow support_bot --branch billing
geometerdb ask --as support_bot "credit cap"
geometerdb status
```

This branch-wide example stores an unscoped policy. For a private customer record, add `--customer customer_418` on the write and `--for customer_418` on the grant and read. All commands default to tenant `default` and local file `./geometer.db` unless PostgreSQL is configured.

Start from a **new** local path with the `support`, `ecommerce`, `hr` or `finance` template. Import trusted facts only. The importer validates the file before writing, then saves rows individually. Existing matching facts can be superseded. Access grants stay unchanged. The two example files are in the [public repository](https://github.com/GeometerLabs/geometer-memory/tree/main/examples). Start the commands in the folder of your copy.

```sh
geometerdb init --template support --db support.db
geometerdb import examples/customers.csv --dry-run
geometerdb import examples/customers.csv --db support.db
geometerdb import examples/policies.json --db support.db
geometerdb serve --db support.db
```

Use **View as agent** to compare access, **History & links** to explore earlier values and relationships, and **Quarantine** to review proposed changes. Keeping a note records a reference and leaves untrusted text in the review queue.

## Connect an AI agent {#connect-an-agent}

An AI agent can connect through MCP. By default it can search, ask for checks and suggest changes. It cannot change your official records.

Copy [the MCP configuration](https://github.com/GeometerLabs/geometer-memory/blob/main/examples/mcp-config.json) to try the disposable dataset. For your own data, use `geometerdb mcp --db support.db --agent support_bot`. The default profile binds one identity and exposes scoped search, advisory checks and proposals. The optional `--admin` profile can grant access, directly change official records and erase data. Reserve it for trusted operators.

The HTTP server binds to loopback. Treat its private Studio URL like a password. For scripted access set `GEOMETERDB_TOKEN` to a random admin secret with at least 32 characters and pass the same value as the client’s `token`. Set a distinct `GEOMETERDB_AGENT_TOKEN` and `--agent` for restricted access. Keep the server on a trusted interface. See [key migration and authentication](https://github.com/GeometerLabs/geometer-memory/blob/main/docs/distribution.md).

## Where it fits {#where-it-fits}

GeometerDB sits next to your own database. It does not replace it.

Keep your application database and search stack. Use GeometerDB alongside them when a stale approval, wrong customer or disputed tool call matters. A receipt authenticates the signed record when verified with a trusted public key. It cannot independently establish what happened in another system or everything the model saw.

GeometerDB includes the engine, local Studio, SDKs, CLI, local MCP, templates and boundary checks. [Geometer Memory](https://memory.geometer.dev/) adds team identity, enterprise connectors, guided onboarding, operational administration and confidential deployment options.

## Run it for a team on PostgreSQL {#postgresql-tls-pooling-multi-replica-sync-and-key-rotation}

Several servers can share one PostgreSQL database, over an encrypted connection. You make one signing key and keep it.

<details>
<summary>In technical terms</summary>

For shared or multi-replica deployments on PostgreSQL (including managed services requiring TLS):

- **Pure-Rust TLS (`rustls`):** Pass standard `sslmode` (`disable`, `prefer` [default], `require`, `verify-ca`, `verify-full`) and `sslrootcert` in the PostgreSQL URL, or set `GEOMETERDB_POSTGRES_SSLMODE` and `GEOMETERDB_POSTGRES_CA_CERT`. Modes `require`, `verify-ca`, and `verify-full` fail closed and never silently downgrade.
- **Bounded async pooling & reconnect:** Configure pool size with `GEOMETERDB_POSTGRES_MAX_CONNS` (default 16, range 1–128). Every transaction binds `memory.tenant_id` locally under `FORCE ROW LEVEL SECURITY`, broken connections reconnect automatically, and per-tenant advisory locks serialize snapshot and audit-chain increments across pooled connections and replicas.
- **Multi-replica BM25 & erasure freshness:** Ordered v4 migrations add freshness watermarks and partial indexes so peer replicas detect and incrementally apply remote inserts, supersedes, and subject erasures on the next read without full-tenant re-hydration.
- **Fail-closed signing keys & key rotation:** Generate a persistent 32-byte key with `geometerdb keygen` and set `GEOMETERDB_SIGNING_KEY_HEX`. PostgreSQL connections fail closed if `GEOMETERDB_SIGNING_KEY_HEX` is unset. Rotate keys cleanly by verifying historical and live receipts against a JSON keyring (`geometerdb verify --keyring keyring.json <receipt.json>` or `keyring` in `POST /v1/verify`), accepting `active` and `retired` keys while rejecting `revoked` or unlisted keys.

</details>

## How fast a read is, as measured {#measured-scoped-read-benchmarks-sqlite-wal--postgresql-tls}

The question was whether a read gets slower when the database holds much more data about other people. The customer’s 5 facts stayed the same, and unrelated facts grew from 1,000 to 100,000. In these runs on one Apple Silicon computer, the read time (p95) stayed about the same.

<details>
<summary>In technical terms</summary>

Every storage architecture choice in GeometerDB is settled by measurement rather than assumption. Both backends were measured holding 1 target customer (3 customer facts + 2 India Retail branch policy facts = **5 authorized facts**) constant while scaling unrelated tenant facts from 1,000 to 100,000 (warm cache / shared buffers, 3 warmup runs + 25 timed iterations per arm, Apple Silicon macOS, live multi-replica freshness enabled):

</details>

### SQLite WAL (local disk) {#sqlite-wal-local-disk}

| Scale | Unrelated Facts | Legacy Full-Scan p95 (ms) | GeometerDB Scoped p95 (ms) | Speedup (p95) | Write-to-Visible p50 (ms) | Parity |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1x | 1,000 | 2.47 | 0.33 | 7.4x | 0.57 | PASS (5/5) |
| 10x | 10,000 | 31.34 | 0.34 | 92.3x | 0.57 | PASS (5/5) |
| 100x | 100,000 | 458.75 | 0.26 | 1,746.8x | 2.33 | PASS (5/5) |

### PostgreSQL TLS (`sslmode=verify-full`, `FORCE ROW LEVEL SECURITY`, pooled) {#postgresql-tls-sslmodeverify-full-force-row-level-security-pooled}

| Scale | Unrelated Facts | Legacy Full-Scan p95 (ms) | GeometerDB Scoped p95 (ms) | Speedup (p95) | Write-to-Visible p50 (ms) | Parity |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1x | 1,000 | 7.20 | 3.16 | 2.3x | 4.92 | PASS (5/5) |
| 10x | 10,000 | 64.23 | 4.51 | 14.2x | 5.26 | PASS (5/5) |
| 100x | 100,000 | 528.64 | 3.18 | 166.0x | 6.12 | PASS (5/5) |

Key findings:

- **Flat scaling on both backends:** **`0.79x`** p95 growth from 1x to 100x on SQLite WAL (from `0.33 ms` to `0.26 ms`, **`1,746.8x`** faster at 100k facts) and **`1.01x`** p95 growth on PostgreSQL TLS with `FORCE ROW LEVEL SECURITY` (from `3.16 ms` to `3.18 ms`, **`166.0x`** faster at 100k facts).
- **Exact parity across all scales:** All 5 authorized facts matched (`PASS (5/5)`) on fact ID, fact digest, and `memory_snapshot_id` across 1x, 10x, and 100x on both SQLite and PostgreSQL.

### What was not tested {#honest-untested-boundaries}

- **Reads from a cold start:** Both recorded trials used warm page cache or PostgreSQL shared buffers. Forced cold-cache eviction trials have not yet been run.
- **Many machines writing over a wide network:** The PostgreSQL TLS benchmark ran over localhost loopback TLS. Measure live latency on your target network with `geometerdb bench scoped-read --postgres-url <url>`.

## What stays the same in versions `0.1.x` {#compatibility-and-v01x-operational-scope}

Database upgrades only add to what is there, and old signed records can still be checked. The server speaks plain HTTP, so keep it on your own machine or behind your own encrypted proxy. The open-source engine is Apache-2.0, and Geometer Memory adds the team features on top.

<details>
<summary>In technical terms</summary>

GeometerDB `v0.1.0` is published under the **Apache-2.0** license at [GeometerLabs/geometer-memory](https://github.com/GeometerLabs/geometer-memory) with clear stability commitments and operational boundaries for the `v0.1.x` line:

- **Non-breaking SQL migrations (`v0.1.0` forward):** Ordered SQL migrations (`v1` through `v4` and forward `v0.1.x` updates) are additive and non-breaking across both SQLite WAL and PostgreSQL 17 (`FORCE ROW LEVEL SECURITY`).
- **Stable `geometer-memory-attest/1` receipts:** The Ed25519 receipt schema (`geometer-memory-attest/1`) and canonical digest rules are stable across `v0.1.x`, so historical and live receipts verify cleanly offline via `geometerdb verify --keyring` or the standalone `geometerdb-verify` library.
- **Deployment topology:** `geometerdb serve` speaks plain HTTP and binds to loopback by default. Keep it local or run it as a private sidecar behind your own TLS-terminating reverse proxy and network policy, or embed the Rust `geometerdb` crate directly in your application process.
- **Open-core boundary:**
  1. **Permissive-only Apache-2.0 engine:** All standalone GeometerDB crates, the `geometerdb` CLI (including local REST/Studio and stdio MCP), the Python and TypeScript clients (with no dependencies), and the `geometerdb-verify` offline receipt checker are Apache-2.0 with only permissive dependencies (no AGPL, GPL, LGPL, MPL, SSPL, or BSL/BUSL dependencies, enforced via `deny.toml`).
  2. **Enterprise layer in Geometer Memory:** Geometer Memory builds directly on GeometerDB to add the 5-step Guided Setup Wizard, full 5-view Memory Visualiser and Quarantine Console, Remote OAuth 2.1 MCP server, SSO/OIDC + SCIM, SaaS and folder connectors, curated enterprise screening rulepacks, desktop packaging, and `trust-vault` / `trust-sealed` confidential privacy modes.
  3. **Open benchmark reproducibility:** Anyone can reproduce the SQLite WAL benchmark or measure live PostgreSQL 17 `FORCE ROW LEVEL SECURITY` latency on their own host via `geometerdb bench scoped-read --postgres-url <url>`, with open tracking in `bench/scoped-read/RESULTS.md`.
  4. **Receipt honesty on every release:** Every receipt establishes what GeometerDB / Geometer Memory signed as returned or recorded. It does *not* establish what else entered the agent's system prompt, online ledger completeness, signer-key revocation, or erasure of cold offline backups, and any downstream tool without conditional write checks records an explicit `committed_unconditional_warning` (or `awaiting_reconciliation` when an external commit raced past a stale local precondition).

</details>

## Related docs {#related-docs}

- [GeometerDB Product Overview (memory.geometer.dev/db)](https://memory.geometer.dev/db): plain-language overview, comparison cards, and open-core boundary.
- [GeometerDB on GitHub](https://github.com/GeometerLabs/geometer-memory): Apache-2.0 source code (`v0.1.0`), prebuilt release artifacts, CLI, Studio, MCP server, Python/TypeScript/Rust clients, and benchmark harness.
- [PyPI (`geometerdb`)](https://pypi.org/project/geometerdb/) and [npm (`@geometer/memory`)](https://www.npmjs.com/package/@geometer/memory): the ready-made Python package (`v0.1.0`) and the one for Node.js and TypeScript (`v0.2.0`).
- [Check the rule again before acting](/memory/action-checks/): the same check step by step, with its signed record.
- [Geometer Memory](/memory/): how the enterprise product layers SSO, Remote OAuth MCP, connectors, setup wizard, Visualiser, and privacy modes on top of GeometerDB.
- [Check a signed record](/memory/verify/): standalone Apache-2.0 verification CLI and WebAssembly library.
