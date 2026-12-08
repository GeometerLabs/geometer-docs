---
title: "Geometer quantum"
description: "Post-quantum cryptography discovery, prioritisation, safe migration planning, CI gating, and dual-signed proof packs inside your own network."
sidebar:
  label: Overview
---

Geometer quantum helps enterprises find where quantum-vulnerable cryptography lives across code, certificates, TLS/SSH endpoints, containers, and cloud key services — then plan the upgrade in a safe order, gate new findings in CI, and produce dual-signed (`Ed25519` + `ML-DSA-65`) progress packs that auditors and customers can check offline.

Everything runs inside your own network (including air-gapped environments) with **zero telemetry** and **zero private-key retention**.

## Start here

1. [Quickstart](/quantum/quickstart/) — run `geometer-quantum start`, open the offline browser Console in Simple or Technical mode, scan repos/endpoints/cloud services, and connect Claude/Cursor/VS Code.
2. [Enterprise & air-gap setup](/quantum/enterprise-setup/) — align Compose/Helm YAML configs, run automatic PostgreSQL RLS bootstrap, enable OIDC discovery, wire CI gates, and package offline air-gap bundles.
3. [Verify dual-signed packs](/quantum/verify/) — verify `Ed25519` + `ML-DSA-65` evidence packs offline with `quantum-verify`.

## Core boundaries

- **Read-only discovery & zero private-key storage:** Cloud and Kubernetes scanners resolve credentials from environment variables or IAM/workload roles in memory only; raw secrets are rejected from the database, and Kubernetes `tls.key` is discarded immediately.
- **Scope-first allow-list:** Network probes refuse targets outside the approved scope allow-list unless an authenticated operator explicitly confirms adding them; public internet hosts require explicit opt-in.
- **Honest evidence levels:** Every claim carries one of 7 explicit result types and an evidence level (`observed`, `tested`, `declared`, `inferred`, `unknown`). Unknown assets are surfaced rather than rounded into safe.
