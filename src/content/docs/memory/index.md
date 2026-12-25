---
title: "Geometer Memory"
description: "See which facts and rules your AI had when it answered, and decide who may change them."
sidebar:
  label: Overview
pages: true
---

A customer says that your AI promised 30 days to return something. Today your policy says 14. Which policy did the AI have on that day?

Geometer Memory answers that question. It keeps the facts and policies that your AI may use, on your own server. For each one it knows where it came from, from when until when it applied, and who may change it. Each answer leaves a signed record of the facts that were used.

## What it does for you {#what-it-does}

- **It shows what the AI knew.** Look back to any day, and see the facts and the policy of that day.
- **It keeps policies apart from chat.** A message from a customer does not replace a rule that your team wrote. The message needs a person's approval.
- **It shows people only their own part.** The AI reads only what both the AI and the person who asks may see.
- **It checks again before an action.** If a limit or an approval changed in the meantime, the action does not go through.
- **It can forget a person.** One command deletes the key to that person’s data and writes a record of the deletion.

<a id="know-the-boundaries-before-loading-data"></a>Read [what Memory keeps, and what it does not](/memory/data/) before you load your data. It does not replace your main database, your file storage or your password store.

## Choose who can read the data {#three-non-mixing-privacy-modes}

You choose one of three privacy modes for each workspace. A mode never changes to a weaker one on its own, and every signed record names the mode that was used.

| Mode | In plain words |
| --- | --- |
| `standard-vpc` | Runs on your own servers. Each person’s data has its own key. |
| `trust-vault` | Personal notes are locked on the person’s own device. Your servers, your database and Geometer see scrambled text. |
| `trust-sealed` | The whole program runs inside a sealed server. The cloud company and the people who run the server cannot look inside. |

More about this is on [Choose who can read the data](/memory/privacy-modes/).

## How it runs {#four-doors-onto-the-same-engine}

Memory is one program, `geometer-memory`. It runs on your own server, or on a network without internet. It works beside PostgreSQL or SQLite, it needs no graph database, and it sends no usage data to Geometer. The database under it, [GeometerDB](/memory/geometerdb/), is open source ([Apache-2.0](https://github.com/GeometerLabs/geometer-memory)).

| You use it through | Command or address |
| --- | --- |
| Your AI assistant (MCP) | `geometer-memory mcp`, or `POST /mcp` for a team |
| Your own program (HTTP or gRPC) | `geometer-memory serve`, on `127.0.0.1:7445` and `127.0.0.1:7446` |
| A page in your browser | `http://127.0.0.1:7445/console` |
| A terminal | `geometer-memory` |

## For your technical team {#one-package-four-parts}

| Part | What it does | Read more |
| --- | --- | --- |
| **Taxonomy compiler (ETC)** | Turns your own hierarchies (org charts, RBAC trees, product catalogs, policy manuals) into an exact prefix index, so rules and permissions inherit without guessing. | [Use your company’s own structure](/memory/taxonomy/) |
| **Four planes and graph search** | Keeps `world`, `experience`, `observation` and `opinion` facts apart on a bitemporal ledger, and runs subgraph-fenced Personalized PageRank in Rust, with no model call at query time. | [Who may read and write](/memory/write-guard/) |
| **Access control and guards** | Applies a 5-tier authority lattice, protected namespaces, quarantine and the `agent ∩ user` intersection before any query reaches SQL, BM25, vectors or the graph. | [Who may read and write](/memory/write-guard/) |
| **Action checks** | Checks active policies, balances and approvals before an action (`prepare` and `commit`, with a signed `ActionReceipt`), and warns when a tool cannot do a conditional write. | [Check the rule again before acting](/memory/action-checks/) |
| **Records and deletion** | Writes `Ed25519`-signed `ContextReceipt`, `ActionReceipt` and `ErasureReceipt` files that `memory-verify` checks offline, and deletes a person’s data by destroying its `AES-256-GCM` key. | [Delete a person’s data](/memory/erasure/), [Check a signed record](/memory/verify/) |

Read speed is measured on SQLite and on a local PostgreSQL with TLS. Tests with an empty cache and with several servers in different places are still to be done. The numbers are on the [GeometerDB](/memory/geometerdb/) page.
