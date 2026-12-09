---
title: "Geometer Quantum"
description: "Post-quantum cryptography discovery, prioritisation, safe migration planning, CI gating, and dual-signed proof packs inside your own network."
sidebar:
  label: Overview
---

Geometer Quantum helps enterprises find where quantum-vulnerable cryptography lives across code, certificates, TLS/SSH endpoints, containers, and cloud key services — then plan the upgrade in a clear order, check new code in CI, and produce dual-signed progress packs that auditors and customers can verify offline.

Everything runs inside your own network (including air-gapped environments) with **zero telemetry** and **zero private-key retention**.

## Start here

1. [Quickstart](/quantum/quickstart/) — run `geometer-quantum start`, open the offline browser Console in Simple or Technical mode, scan repos, endpoints, and cloud services, and connect Claude, Cursor, or VS Code.
2. [Enterprise & air-gap setup](/quantum/enterprise-setup/) — configure Docker Compose or Helm, set up PostgreSQL, enable company SSO sign-in, wire CI gates, and package offline air-gap bundles.
3. [Verify dual-signed packs](/quantum/verify/) — check signed progress packs offline with `quantum-verify`.

## Core boundaries

- **Read-only discovery and no private-key storage:** Cloud and Kubernetes scanners read credentials from environment variables or IAM roles in memory only; raw secrets are refused from the database, and Kubernetes private keys (`tls.key`) are discarded immediately.
- **Scope-first allow-list:** Network probes refuse targets outside the approved allow-list unless an authenticated operator explicitly confirms adding them; public internet hosts require explicit opt-in.
- **Honest evidence levels:** Every finding carries an explicit result type and evidence level (`observed`, `tested`, `declared`, `inferred`, or `unknown`). Unknown assets stay marked unknown instead of being assumed ready.
