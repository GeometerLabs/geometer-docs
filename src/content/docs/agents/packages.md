---
title: "Packages and versions"
description: "The npm, Go and Python packages, the Guard container, and how to move from an older name."
---

Geometer publishes seven npm packages with the name `@geometer/…`. They are open source (Apache-2.0), and their main parts need no other packages. Packages for Go, Python and Rust are further down. If you still use `geometerdb` or `@geometer/geometerdb-cli-*`, change to `@geometer/memory`. The old names are out of use, and npm says so when you install them.

## The seven npm packages {#npm-packages}

These are the parts that developers install with npm. All names begin with `@geometer/`.

| Package | Version | Repository | What it provides |
| --- | :---: | --- | --- |
| `@geometer/cli` | `0.2.x` | [`geometer-core`](https://github.com/GeometerLabs/geometer-core/tree/main/packages/cli) | The `geo` command through npm, with nothing to install first (`npx -y @geometer/cli challenge double-refund`, `npx -y @geometer/cli demo`, `npx -y @geometer/cli studio`, `npx -y @geometer/cli mcp serve`, `geo skill`, `geo map`, `geo effects`, `geo bench`, `geo check`, and checking a record without a network with `geo verify-pack`) on macOS and Linux (`darwin-arm64`, `darwin-x64`, `linux-x64`, `linux-arm64`) via `optionalDependencies`. |
| `@geometer/init` | `0.2.1` | [`geometer-sdk`](https://github.com/GeometerLabs/geometer-sdk/tree/main/packages/init) | Set-up in one command (`npx @geometer/init`). Puts Geometer in front of MCP servers (`geo mcp wrap`), reads a Charter from a review folder (`--from <review-bundle>`), writes ready-made rules into your project (`plugins`, see [Plugins](/agents/plugins/)) and has `guard` subcommands. |
| `@geometer/contracts` | `0.2.0` | [`geometer-sdk`](https://github.com/GeometerLabs/geometer-sdk/tree/main/typescript) | The shared file formats: `geo/2` canonical codecs, `intentId`, `SystemAssessment`, and reading, checking and digest of `geometer.charter/1`. It passes the shared test cases that all five implementations use. Needs no other packages. |
| `@geometer/guard-client` | `0.2.0` | [`geometer-sdk`](https://github.com/GeometerLabs/geometer-sdk/tree/main/agent-sdk/guard-client) | Code that talks to `geo-guard` over HTTP (key rotation, waiting on `202 Held`, stopping on `403`/`504`), and the Temporal adapter for TypeScript (`createTemporalGuardInterceptor`, `awaitApprovalSignal`). Needs no other packages. |
| `@geometer/memory` | `0.2.0` | [`geometer-memory`](https://github.com/GeometerLabs/geometer-memory/tree/main/sdk/typescript) | The TypeScript/Node (ESM) kit for Geometer Memory and GeometerDB. It replaces the old `geometerdb` package. Needs no other packages. |
| `@geometer/trust` | `0.2.0` | [`geometer-privacy`](https://github.com/GeometerLabs/geometer-privacy/tree/main/sdk) | The client kit for Vault, Masked AI and Sealed AI, which keeps the three modes apart, with helpers to check proofs without a network, and React components. |
| `@geometer/quantum-scan` | `0.2.0` | Geometer Quantum | A scanner that lists the encryption you use, to prepare for quantum computers (`quantum-scan`). |

## Move from `geometerdb` to `@geometer/memory` {#migrate-memory}

In `v0.2.0`, the `geometerdb` package (`0.1.x`) became **`@geometer/memory`** (`0.2.0`), the same name as its Apache-2.0 repository `geometer-memory`. Your code keeps working after you change the package name.

The exported names (`GeometerDB`, `GeometerDBError`, `ToolAborted`, `ToolUncertain`), the web addresses, the `geometerdb` command (`bin`) and the `GEOMETERDB_BIN` environment variable work as before.

```sh
npm uninstall geometerdb
npm install @geometer/memory
```

```diff
- import { GeometerDB, GeometerDBError } from "geometerdb";
+ import { GeometerDB, GeometerDBError } from "@geometer/memory";
```

See [GeometerDB & Geometer Memory](/memory/geometerdb/) for full usage examples and the Python (`pip install geometerdb`) and Rust crate guides.

## Go, Python and Rust {#other-languages}

- **Go (`github.com/GeometerLabs/geometer-sdk/go`):** A module that uses only the standard library. It has `geocontracts`, `geoadapter`, `geoattest`, `geocharter` (checks Charters the same way as the other four implementations) and `geotemporal` (the Temporal adapter).
- **Python (`geometer-sdk/python` & `geometer-sdk/agent-sdk/guard-client-python`):** `geometer_contracts` (`geo/2` and `geometer.charter/1`, with the same shared test cases) and `geometer-guard-client` (with `orchestrators.py` for LangGraph and Google ADK). Neither needs other packages.
- **Rust (`GeometerLabs/geometer-core` & `GeometerLabs/geometer-memory`):** `geo` CLI, `geo-charter`, `geo-guard`, 6-profile `geo-verify`, and the 14 unified `geometerdb*` / `memory-*` crates.

## Downloads and container images {#containers}

- **Programs to download (`geo`, `geo-guard`, `geo-verify`):** Published with `SHA256SUMS` on [GitHub Releases](https://github.com/GeometerLabs/geometer/releases). See [Install Geometer](/agents/install/).
- **Multi-arch `geo-guard` container (`ghcr.io/geometerlabs/geo-guard`):** Guard for a server, for `linux/amd64` and `linux/arm64`. GitHub builds it from the public source and signs where it comes from (SLSA build provenance). The licences and the parts list (SBOM) are inside. See [Run it in your company’s own network](/agents/enterprise-vpc/#guard-image).

## Next {#next}

- [Install Geometer](/agents/install/) (Terminal installer, Docker set-up, upgrades and rollback.)
- [Connect Guard to the tools you have](/agents/integrations/) (Wire `@geometer/init`, `@geometer/guard-client`, `geotemporal`, and Python adapters.)
- [Geometer Open Standard](/standard/) (The shared `geometer.charter/1` format and the levels `G1` to `G4`.)
