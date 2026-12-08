---
title: "Enterprise & air-gap setup"
description: "Deploy Geometer quantum with Docker Compose or Helm, automatic PostgreSQL RLS bootstrap, OIDC auto-discovery, CI policy gates, and offline air-gap bundles."
---

For multi-team and regulated enterprise deployments, `geometer-quantum serve` runs against PostgreSQL 16 with enforced Row Level Security (`FORCE ROW LEVEL SECURITY`) and OIDC RBAC.

## 1. Unified Compose & Helm YAML configuration

Both `deploy/compose/quantum-server.example.yaml` and the Helm chart's `configmap.yaml` use the nested YAML schema (`server`, `database`, `oidc`, `licence`, `signing`, `catalogue`, `scopes`, `schedules`, `alerts`, `connectors`, `audit`) parsed directly by `geometer-quantum serve`, with full environment variable expansion and OIDC `.well-known/openid-configuration` auto-discovery (including custom `ca_bundle_path`).

## 2. Automatic PostgreSQL RLS role & migration bootstrap

All SQL migrations are embedded directly inside the `geometer-quantum` binary (and copied into the container image), so `db bootstrap` works out of the box from any single binary or Helm `initContainer` (`database.bootstrap.enabled=true`) with `--migrations-dir` available as an optional override:

```bash
geometer-quantum db bootstrap \
  --database-url "$QUANTUM_ADMIN_DB_URL" \
  --app-role trust_app \
  --app-password-env QUANTUM_APP_DB_PASSWORD
```

Use `--dry-run` to preview every SQL statement before execution.

## 3. Wire CI policy gates

`geometer-quantum gate check` accepts `--scope` and multiple changed file paths directly, matching the bundled GitHub Actions (`ci/github-action/action.yml`), GitLab CI (`ci/gitlab/quantum-gate.yml`), and pre-commit templates:

```bash
geometer-quantum gate check \
  --scope payments-prod \
  --policy quantum-policy.yaml \
  --baseline .quantum-baseline.json \
  --format sarif \
  src/tls.go config/nginx.conf
```

## 4. Package an offline air-gap bundle

For air-gapped VPCs and regulated environments, package the binary, Helm chart, algorithm catalogue, `manifest.json`, and `SHA256SUMS` into one verifiable archive:

```bash
geometer-quantum airgap-bundle --out geometer-quantum-airgap.tar.gz
```
