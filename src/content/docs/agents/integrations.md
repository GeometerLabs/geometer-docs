---
title: "Connect Guard to the tools you have"
description: "Three ways to send your agent’s actions through Guard, with examples for Temporal, LangGraph, Google ADK and MCP."
---

Keep the tools that you already have. They decide when a job runs, and when it runs again after a failure. Guard stands between them and your real systems, such as your payment service, and decides whether the action may happen.

There are three ways to connect Guard, and each one takes a small change.

## How an action reaches your systems {#routing}

Your agent does not call the payment service directly. It asks Guard, and Guard calls the service. In production, Guard is the `geo-guard` container (`ghcr.io/geometerlabs/geo-guard`). It runs beside your application servers on the same private network, for example at `http://geo-guard:8080`.

### Keep the real keys away from the agent {#the-golden-rule-credential-isolation}

**Remove the real keys for your services from the AI agent's container and keep them in `geo-guard`.** The diagram shows the three answers Guard can give: allow, hold for approval, or block.

```text
AI Agent Container (zero real API keys)
        │  proposes action (HTTP, MCP, or SDK call)
        ▼
  geo-guard:8080  ◄── geometer.charter.yaml + real upstream keys
        │  • ALLOW  → injects real credentials & forwards upstream, writes signed receipt
        │  • HOLD   → returns 202 Held, pauses for action-bound human approval
        │  • BLOCK  → returns 403 Blocked, non-retryable
        ▼
  Stripe / Razorpay / ERP / SIEM / Internal API
```

The agent holds only a Guard token that expires soon. It never holds the real Stripe, database or cloud key. So if somebody tricks the model with hidden instructions, or it makes something up and writes its own web request, it still cannot go around `geo-guard`.

### Three ways to connect {#choose-one-of-three-routing-patterns}

Choose by how your agent (or your client's agent) reaches other systems. With the first two you change a setting and no program code. With the third you add about three lines around each action.

| # | Way | Use it when | Code change | How actions get to Guard |
| :-: | --- | --- | --- | --- |
| **1** | **HTTP Base-URL Swap** | Agent calls Stripe, Razorpay, an ERP, SIEM, or any internal REST API | None (change an environment variable) | Point the client's API base URL at `http://geo-guard:8080` (`npx @geometer/init --from openapi.yaml`). Guard validates the Charter, injects the real key on `ALLOW`, and returns `202 Held` or `403 Blocked` otherwise. |
| **2** | **MCP Tool Relay** | Agent uses Claude, Cursor, or MCP servers (`@stripe/mcp`, GitHub, Linear, internal MCP tools) | None (wrap the server in `.mcp.json`) | Wrap the upstream MCP server with `geo-mcp-relay` (`npx @geometer/init`) pointed at `http://geo-guard:8080`. Read tools pass; write tools pause for action-bound approval; destructive tools block. |
| **3** | **Thin SDK Wrapper** | Team runs Temporal, LangGraph, Google ADK, or custom TypeScript / Python / Go code | About 3 lines for each action | Wrap side-effecting tool functions with `@geometer/guard-client`, `geometer-guard-client`, or `geotemporal`. `202 Held` pauses the workflow cleanly until a human approves that exact SHA-256 payload digest. |

All three use the same `geometer.charter.yaml` (your rules file) and write to the same signed record.

:::tip[Can I mix them?]
Yes. Many teams start with way 1 or way 2 for services from other companies, because neither needs code. They add way 3 for changes to their own database inside Temporal or LangGraph jobs. For ready-made rules for one kind of job, such as code changes or alerts at night, see [Plugins](/agents/plugins/).
:::

## Bring in rules that were already agreed {#review-handoff}

If your team made a review folder with `geo review export`, Guard can read it, and nobody types the rules again.

```sh
# Via @geometer/init (v0.2.0)
npx @geometer/init --from ./review-bundle

# Or via the Unified Guard CLI in geometer-sdk/openapi-guard
node openapi-guard/cli.ts init --from ./review-bundle --out ./.geometer-guard
```

The same program (`openapi-guard/cli.ts`) also has the other steps for turning a description of a web service (OpenAPI) into Guard rules:

- `init --from <bundle>` reads a `geometer.charter/1` review folder (`charter.json` or `charter.yaml`, with an optional manifest and failure cases).
- `spec` drafts Guard rules from an OpenAPI 3.x file. A person reviews them before they are compiled.
- `test` and `audit` check the proposed rules against sample calls and show what they do not cover.
- `approvals` runs a local web page where a person approves or declines one exact action.
- `oauth`, `export` and `report` handle token renewal, export of records and monthly summaries.

## Temporal (Go and TypeScript) {#temporal}

Temporal is a program that runs long jobs and retries them after a failure. These adapters ask Guard before a step changes something. If Guard holds it, the job pauses until a person approves. If Guard blocks it, or the result is unknown, the job stops and does not try again by itself. The adapters need no other packages.

### Go {#temporal-go}

The package is `github.com/GeometerLabs/geometer-sdk/go/geotemporal` (`go/geotemporal` in `geometer-sdk`). It uses only the Go standard library.

- `GuardClient.Check` and `GuardActivity` ask `geo-guard` about an action before it is carried out.
- `AwaitApprovalSignal` pauses a Temporal job on `SignalName = "geometer.approval." + approvalID`. Before the job continues, it checks that the approval is for exactly this request (its SHA-256 hash, compared in constant time).
- `Interceptor` wraps every action step of a worker. Its errors are not retried: `*BlockedError`, `*HeldActionError`, `*UnknownOutcomeError`.

### TypeScript {#temporal-ts}

Import it from `@geometer/guard-client` (`0.2.0`). It needs no other packages at run time.

```ts
import {
  createTemporalGuardInterceptor,
  awaitApprovalSignal,
  computeActionPayloadHash,
  GuardBlockedError,
  GuardHeldError,
  GuardUnknownError,
} from "@geometer/guard-client";
```

- `createTemporalGuardInterceptor` asks `geo-guard` about each outgoing call. It identifies the exact request by a SHA-256 hash (`computeActionPayloadHash`).
- `awaitApprovalSignal` waits until a person has approved that request.
- `GuardBlockedError`, `GuardHeldError` and `GuardUnknownError` are not retried. So Temporal's retry rules never run an uncertain action a second time by themselves.

## LangGraph and Google ADK (Python) {#python-orchestrators}

These are Python tools for building agents. You wrap each function that changes something, and Guard is asked before it runs. The package is `geometer-guard-client` (`agent-sdk/guard-client-python` in `geometer-sdk`). It needs no other packages, and the code is in `geometer_guard_client.orchestrators`.

```python
from geometer_guard_client.orchestrators import (
    GuardedToolWrapper,
    guarded_tool,
    ApprovalRequiredInterrupt,
    GuardBlockedError,
    GuardUnknownError,
)
```

- **`@guarded_tool(...)` and `GuardedToolWrapper`** wrap an ordinary Python function. The function keeps its signature and types, so Google ADK and LangGraph can still read it.
- **Approvals in LangGraph.** Pass `interrupt_fn=langgraph.types.interrupt`. A held action (`202 Held`) then pauses the job, and it continues only after an approval for that exact action (`ApprovalRequiredInterrupt`).
- **Stopping.** `GuardBlockedError` (`403`) and `GuardUnknownError` (the reply was lost, or the other service's state is unclear) stop the job. It does not try again by itself.

## Put a relay in front of an MCP server {#mcp-relay}

MCP is the way many AI tools connect to other programs. A small relay can stand in front of any MCP server that runs on your computer, for Claude Code, Cursor or your own host. You do not change the agent's code. There are two ways.

1. Run `npx @geometer/init` in a project with `.mcp.json` or `.cursor/mcp.json` to preview and wrap servers automatically (see [Put Geometer in front of your MCP servers](/agents/mcp-wrap/)), or
2. Copy the drop-in config in `geometer-sdk/examples/mcp-relay/` (`charter.json` + `mcp-relay.example.json`).

Then tools that only read go through, tools that change something wait for approval of that exact call (`202 Held`), tools that destroy something are blocked (`403`), and an unknown result is held for a person to check (`hold_for_human`).

```json
{
  "mcpServers": {
    "geometer": {
      "command": "npx",
      "args": ["-y", "@geometer/cli", "mcp", "serve"]
    },
    "payments-mcp": {
      "command": "geo-mcp-relay",
      "args": ["--charter", "./charter.json", "--mode", "guard", "--", "npx", "-y", "@stripe/mcp"],
      "env": {
        "GEOMETER_GUARD_URL": "http://127.0.0.1:8080",
        "GEOMETER_CREDENTIALS_FILE": "./secrets/agent/credentials.env"
      }
    }
  }
}
```

To check these example files without a network, run `node examples/mcp-relay/verify-quickstart.mjs` in a copy of `geometer-sdk`.

## Next {#next}

- [Packages and versions](/agents/packages/) (All seven `@geometer/*` npm packages, and the Go and Python kits.)
- [Run it in your company’s own network](/agents/enterprise-vpc/) (Run `geo-guard` and `geo-workspace` in your own cloud account.)
- [What Geometer works with](/agents/works-with/) (Which agent frameworks `geo check` can watch.)
