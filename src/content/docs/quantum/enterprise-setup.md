---
title: "Set up in your own network"
description: "Run Quantum for several teams, with your company’s sign-in and your own database, also where there is no internet."
---

One person can use Quantum on a laptop. When several teams use it, you run it on a server, with your own PostgreSQL 16 database and your company’s sign-in. Each person sees only what they may see. The program for this is `geometer-quantum serve`.

This needs a [licence](/quantum/install/#licence). Write to hello@geometer.dev. With the licence you get the files that this page names, for Docker Compose, Helm and your CI.

## 1. Write the settings file {#1-unified-compose--helm-yaml-configuration}

You use one settings file for Docker Compose and for Helm. Start from `deploy/compose/quantum-server.example.yaml`, or from `configmap.yaml` in the Helm chart. The file can read values from environment variables. For your company’s sign-in you give the address of your OIDC provider, and Quantum finds the rest. Your own certificate files (CA bundles) work too.

## 2. Prepare the database {#2-automatic-postgresql-setup-and-migrations}

One command makes the tables and the access rules in your PostgreSQL. With Helm it runs on its own when you set `database.bootstrap.enabled=true`.

```bash
geometer-quantum db bootstrap \
  --database-url "$QUANTUM_ADMIN_DB_URL" \
  --app-role trust_app \
  --app-password-env QUANTUM_APP_DB_PASSWORD
```

Add `--dry-run` to read every SQL statement before it runs. The statements are part of the program. If you keep your own copy, point to it with `--migrations-dir`.

## 3. Check new code {#3-wire-ci-policy-gates}

This check stops a change that brings old encryption back. Ready-made files for GitHub Actions (`ci/github-action/action.yml`), GitLab CI (`ci/gitlab/quantum-gate.yml`) and pre-commit run it for you.

```bash
geometer-quantum gate check \
  --scope payments-prod \
  --policy quantum-policy.yaml \
  --baseline .quantum-baseline.json \
  --format sarif \
  src/tls.go config/nginx.conf
```

## 4. Install where there is no internet {#4-package-an-offline-air-gap-bundle}

One command packs the program, the Helm chart and the list of encryption methods into one file. The file also holds `manifest.json` and `SHA256SUMS`, so you can check it after you have carried it over.

```bash
geometer-quantum airgap-bundle --out geometer-quantum-airgap.tar.gz
```
