---
title: "v0.2.0 packages & install reference"
description: "The seven public @geometer/* v0.2.0 npm packages (including zero-install @geometer/cli), migration guide from unscoped geometerdb to @geometer/memory, companion Go and Python SDKs, and multi-arch geo-guard container details."
---

Starting in `v0.2.0`, Geometer's public JavaScript and TypeScript ecosystem is consolidated into **seven scoped `@geometer/*` packages** published on npm under Apache-2.0, free of third-party runtime dependencies in their core modules. Legacy unscoped `geometerdb` (`0.1.0`) and `@geometer/geometerdb-cli-*` (`0.1.0`) packages are deprecated on npm and redirect users to `@geometer/memory`.

## The seven public `@geometer/*` npm packages (`v0.2.0`) {#npm-packages}

| Package | Version | Repository | What it provides |
| --- | :---: | --- | --- |
| `@geometer/cli` | `0.2.x` | [`geometer-core`](https://github.com/GeometerLabs/geometer-core/tree/main/packages/cli) | Single-bin zero-install npm distribution for the native `geo` CLI (`npx -y @geometer/cli demo`, `npx -y @geometer/cli studio`, `npx -y @geometer/cli mcp serve`, `geo bench`, `geo check`, and offline proof verification via `geo verify-pack`) on macOS & Linux (`darwin-arm64`, `darwin-x64`, `linux-x64`, `linux-arm64`) via `optionalDependencies`. |
| `@geometer/init` | `0.2.0` | [`geometer-sdk`](https://github.com/GeometerLabs/geometer-sdk/tree/main/packages/init) | 1-command onboarding CLI (`npx @geometer/init`), MCP server wrapping (`geo mcp wrap`), `--from <review-bundle>` Charter import, and `guard` subcommands. |
| `@geometer/contracts` | `0.2.0` | [`geometer-sdk`](https://github.com/GeometerLabs/geometer-sdk/tree/main/typescript) | Zero-dependency `geo/2` canonical codecs, `intentId`, `SystemAssessment`, and `geometer.charter/1` parser/validator/digest passing the 5-way conformance vectors. |
| `@geometer/guard-client` | `0.2.0` | [`geometer-sdk`](https://github.com/GeometerLabs/geometer-sdk/tree/main/agent-sdk/guard-client) | Zero-dependency HTTP client for `geo-guard` (key rotation, `202 Held` polling, fail-closed `403`/`504`) plus Temporal TypeScript adapter (`createTemporalGuardInterceptor`, `awaitApprovalSignal`). |
| `@geometer/memory` | `0.2.0` | [`geometer-memory`](https://github.com/GeometerLabs/geometer-memory/tree/main/sdk/typescript) | Zero-dependency TypeScript/Node ESM SDK for Geometer Memory & GeometerDB (replaces legacy unscoped `geometerdb`). |
| `@geometer/trust` | `0.2.0` | [`geometer-privacy`](https://github.com/GeometerLabs/geometer-privacy/tree/main/sdk) | Non-mixing client SDK for Vault, Masked AI, Sealed AI, offline proof helpers, and React components. |
| `@geometer/quantum-scan` | `0.2.0` | Geometer Quantum | Post-quantum cryptography inventory scanner package (`quantum-scan`). |

## Migrating from `geometerdb` (`0.1.x`) to `@geometer/memory` (`0.2.0`) {#migrate-memory}

In `v0.2.0`, the legacy unscoped `geometerdb` npm package was unified under **`@geometer/memory`** to align with the Apache-2.0 `geometer-memory` repository.

All exported symbols (`GeometerDB`, `GeometerDBError`, `ToolAborted`, `ToolUncertain`), REST endpoints, the `geometerdb` CLI shim (`bin`), and the `GEOMETERDB_BIN` environment variable remain backwards-compatible:

```sh
npm uninstall geometerdb
npm install @geometer/memory
```

```diff
- import { GeometerDB, GeometerDBError } from "geometerdb";
+ import { GeometerDB, GeometerDBError } from "@geometer/memory";
```

See [GeometerDB & Geometer Memory](/memory/geometerdb/) for full usage examples and the Python (`pip install geometerdb`) and Rust crate guides.

## Companion Go, Python & Rust packages {#other-languages}

- **Go (`github.com/GeometerLabs/geometer-sdk/go`):** Pure standard-library module providing `geocontracts`, `geoadapter`, `geoattest`, `geocharter` (5-way Charter conformance), and `geotemporal` (Temporal Go adapter).
- **Python (`geometer-sdk/python` & `geometer-sdk/agent-sdk/guard-client-python`):** Zero-dependency `geometer_contracts` (`geo/2` + `geometer.charter/1` 5-way conformance) and `geometer-guard-client` (including `orchestrators.py` for LangGraph & Google ADK).
- **Rust (`GeometerLabs/geometer-core` & `GeometerLabs/geometer-memory`):** `geo` CLI, `geo-charter`, `geo-guard`, 6-profile `geo-verify`, and the 14 unified `geometerdb*` / `memory-*` crates.

## Container images & binary releases {#containers}

- **CLI binary releases (`geo`, `geo-guard`, `geo-verify`, `geo-model-gateway`):** Published with `SHA256SUMS` on [GitHub Releases](https://github.com/GeometerLabs/geometer/releases). See [Install Geometer](/agents/install/).
- **Multi-arch `geo-guard` container (`ghcr.io/geometerlabs/geo-guard`):** Built for `linux/amd64` and `linux/arm64` from `docker/geo-guard.Dockerfile` in `geometer-core`, signed with keyless Sigstore `cosign` OIDC plus SPDX SBOM and SLSA provenance attestations. See [Enterprise VPC deployment](/agents/enterprise-vpc/#guard-image).

## Next {#next}

- [Install Geometer](/agents/install/) (Terminal installer, Docker setup, upgrades, and rollback.)
- [Orchestrator-agnostic integrations](/agents/integrations/) (Wire `@geometer/init`, `@geometer/guard-client`, `geotemporal`, and Python adapters.)
- [Geometer Open Standard](/standard/) (5-way `geometer.charter/1` conformance parity and `G1`–`G4` levels.)
