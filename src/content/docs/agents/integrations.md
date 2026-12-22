---
title: "Orchestrator-agnostic integrations"
description: "Keep your existing workflow engine or agent framework: import Workflow Review bundles with the Unified Guard CLI and connect Temporal (Go/TypeScript), LangGraph, Google ADK, or stdio MCP servers through geo-guard."
---

Geometer's open standard (`geometer-spec`), core engine (`geometer-core`), and multi-language SDKs (`geometer-sdk`) stay strictly **orchestrator-agnostic**. Your workflow engine owns scheduling, retries, and timers; Geometer checks authority, payload integrity, and human approvals fail-closed at every side-effect boundary.

## Unified Guard CLI & review bundle handoff {#review-handoff}

Import a portable Workflow Review bundle created by `geo review export` directly into local Guard scaffolding without re-entering rules manually:

```sh
# Via @geometer/init (v0.2.0)
npx @geometer/init --from ./review-bundle

# Or via the Unified Guard CLI in geometer-sdk/openapi-guard
node openapi-guard/cli.ts init --from ./review-bundle --out ./.geometer-guard
```

The unified CLI (`openapi-guard/cli.ts`) also groups the full OpenAPI-to-Guard workflow under one help surface:

- `init --from <bundle>` — Import a `geometer.charter/1` review bundle (`charter.json` or `charter.yaml`, optional manifest and fault fixtures).
- `spec` — Draft and compile human-reviewed Guard rules from an OpenAPI 3.x specification.
- `test` / `audit` — Check proposed rules against sample calls and inspect coverage gaps.
- `approvals` — Run the local Approvals Inbox web interface for action-bound human decisions.
- `oauth` / `export` / `report` — Manage token refresh, evidence exports, and monthly summaries.

## Temporal adapters (Go & TypeScript) {#temporal}

Use Geometer's zero-dependency Temporal adapters to check side-effecting activities before dispatch, pause on `202 Held` approvals using Temporal signals, and stop cleanly on `403 Blocked` or uncertain outcomes without blind retries.

### Go (`github.com/GeometerLabs/geometer-sdk/go/geotemporal`) {#temporal-go}

Pure standard-library Go package (`go/geotemporal` in `geometer-sdk`):

- `GuardClient.Check` and `GuardActivity` — Check an action against `geo-guard` before executing the downstream side effect.
- `AwaitApprovalSignal` — Pause a Temporal workflow on `SignalName = "geometer.approval." + approvalID` and verify the bound SHA-256 payload hash in constant time before resuming.
- `Interceptor` — Wrap side-effecting activities across a worker with typed non-retryable errors (`*BlockedError`, `*HeldActionError`, `*UnknownOutcomeError`).

### TypeScript (`@geometer/guard-client`) {#temporal-ts}

Re-exported directly from `@geometer/guard-client` (`0.2.0`, zero third-party runtime dependencies):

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

- `createTemporalGuardInterceptor` checks outbound activity calls against `geo-guard` using canonical SHA-256 payload hashing (`computeActionPayloadHash`).
- `awaitApprovalSignal` waits for the bound human approval signal before resuming.
- `GuardBlockedError`, `GuardHeldError`, and `GuardUnknownError` surface non-retryable boundary outcomes so Temporal retry policies never blindly re-run uncertain side effects.

## LangGraph & Google ADK (Python) {#python-orchestrators}

The zero-dependency Python package `geometer-guard-client` (`agent-sdk/guard-client-python` in `geometer-sdk`) ships `geometer_guard_client.orchestrators`:

```python
from geometer_guard_client.orchestrators import (
    GuardedToolWrapper,
    guarded_tool,
    ApprovalRequiredInterrupt,
    GuardBlockedError,
    GuardUnknownError,
)
```

- **`@guarded_tool(...)` and `GuardedToolWrapper`** wrap plain Python tool functions while preserving function signatures and type annotations for **Google ADK** introspection and **LangGraph** tool nodes.
- **LangGraph human-in-the-loop pause:** pass `interrupt_fn=langgraph.types.interrupt` so `202 Held` responses raise or pause cleanly with action-bound resume verification (`ApprovalRequiredInterrupt`).
- **Fail-closed errors:** `GuardBlockedError` (`403`) and `GuardUnknownError` (lost reply / uncertain provider state) stop execution instead of retrying blindly.

## 1-command MCP Relay quickstart {#mcp-relay}

To place Geometer in front of any stdio MCP server for **Claude Code**, **Cursor**, or an internal MCP host without modifying agent code:

1. Run `npx @geometer/init` in a project with `.mcp.json` or `.cursor/mcp.json` to preview and wrap servers automatically (see [Put Geometer in front of your MCP servers](/agents/mcp-wrap/)), or
2. Copy the drop-in config in `geometer-sdk/examples/mcp-relay/` (`charter.json` + `mcp-relay.example.json`) so read-only tools pass, mutating tools pause for action-bound approval (`202 Held`), destructive tools block (`403`), and unknown outcomes fail closed (`hold_for_human`):

```json
{
  "mcpServers": {
    "geometer": {
      "command": "geo",
      "args": ["mcp", "serve"]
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

Verify the quickstart files completely offline from a `geometer-sdk` checkout with `node examples/mcp-relay/verify-quickstart.mjs`.

## Next {#next}

- [v0.2.0 Packages & install reference](/agents/packages/) (All six `@geometer/*` npm packages plus Go and Python SDKs.)
- [Enterprise VPC deployment & Shared Customer Workspace](/agents/enterprise-vpc/) (Deploy `geo-guard` and `geo-workspace` in your VPC.)
- [Works with](/agents/works-with/) (Framework hook coverage for `geo check`.)
