---
title: "Enterprise VPC deployment & Shared Customer Workspace"
description: "Run geo-guard, the Shared Customer Workspace (geo-workspace), and daily offline-verifiable evidence exports inside your own VPC using Docker Compose, Helm, or starter AWS/GCP/Azure Terraform templates."
---

For mid-market and enterprise teams running Geometer inside their own private cloud, the **Enterprise Turnkey VPC Box** packages `geo-guard`, the **Shared Customer Workspace v1 (`geo-workspace`)**, and a daily offline-verifiable `evidence-exporter` — with zero telemetry and zero Temporal cluster required by default.

## Three deployment tiers {#tiers}

| Tier | Architecture | Best fit |
| --- | --- | --- |
| **Tier 1 · Turnkey VPC Box** *(Default)* | Single private VPC VM (Docker Compose via `enterprise-install.sh`) or existing Kubernetes cluster (Helm v3 chart) running `geo-guard`, `geo-workspace`, `evidence-exporter`, and bundled PostgreSQL 17 or your managed PostgreSQL (`GEO_EXTERNAL_DATABASE_URL` / `externalDatabaseUrl`). | Fastest private-VPC deployment with low operational overhead and no workflow cluster to manage. |
| **Tier 2 · Durable Execution** | Tier 1 VPC Box plus the optional `--profile temporal-bridge` connector linking Temporal Cloud or a self-hosted Temporal namespace to `geo-guard:8080` (or Restate / DBOS activity hooks targeting `geo-guard`). | Teams running multi-day stateful workflows on Temporal, Restate, or DBOS who want Guard enforcement and Workspace approvals at side-effect boundaries. |
| **Tier 3 · Bring-Your-Own Orchestrator** | Route any agent runtime, LangGraph / Google ADK worker, custom microservice, or MCP relay directly through `geo-guard:8080` while reviewers use `geo-workspace:8090`. | Engineering teams operating custom internal orchestrators or mixed frameworks across departments. |

## Quickstart with Docker Compose {#compose}

Inside the Enterprise VPC bundle (`deploy/enterprise-box/`):

```sh
# 1. Copy environment template and populate 32-byte secrets (never commit .env)
cp .env.example .env && chmod 600 .env

# 2. Run read-only pre-flight checks (optionally importing a geo review export bundle)
./enterprise-install.sh --from-review /path/to/review-bundle --check

# 3. Launch geo-guard, geo-workspace, evidence-exporter, and database
./enterprise-install.sh

# Optional: add Enterprise Memory and Privacy modules, or launch local evaluation demo mode
./enterprise-install.sh --profiles memory,privacy
./enterprise-install.sh --demo
```

- **Managed PostgreSQL:** set `GEO_EXTERNAL_DATABASE_URL` in `.env` (Amazon RDS, Google Cloud SQL, or Azure Database for PostgreSQL) and `enterprise-install.sh` skips the local Postgres container automatically.
- **Container hardening:** services run non-root (`UID 10001`), read-only root filesystem, `cap_drop: [ALL]`, and `no-new-privileges:true`. Pin immutable `@sha256:...` digests before production promotion.

## Multi-arch `geo-guard` container image {#guard-image}

`geometer-core` ships `docker/geo-guard.Dockerfile` and an automated multi-arch build workflow (`.github/workflows/guard-image.yml`) publishing `ghcr.io/geometerlabs/geo-guard` for both **`linux/amd64`** and **`linux/arm64`**, signed with keyless Sigstore **`cosign`** OIDC plus embedded SPDX SBOM and SLSA build provenance attestations.

Verify a pinned image digest before pulling into a restricted VPC:

```sh
cosign verify ghcr.io/geometerlabs/geo-guard@sha256:<digest> \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
  --certificate-identity-regexp "^https://github\\.com/GeometerLabs/geometer-core/\\.github/workflows/guard-image\\.yml@"
```

## Kubernetes deployment (Helm v3) {#helm}

Teams already running **EKS, GKE, or AKS** can deploy the starter Helm v3 chart in `deploy/enterprise-box/helm/`:

```sh
kubectl create secret generic geometer-enterprise-credentials \
  --from-literal=guard-admin-token="$(openssl rand -hex 32)" \
  --from-literal=guard-approver-token="$(openssl rand -hex 32)" \
  --from-literal=workspace-auth-token="$(openssl rand -hex 32)" \
  --from-literal=workspace-cookie-secret="$(openssl rand -hex 32)"

helm upgrade --install geometer ./helm \
  --namespace geometer --create-namespace \
  --set externalDatabaseUrl="postgres://geometer_app:SECRET@db.internal:5432/geometer?sslmode=require"
```

## Starter cloud VPC Terraform templates (AWS, GCP, Azure) {#terraform}

For teams preferring a dedicated private VPC and single VM without Kubernetes, starter reference templates are provided under `deploy/enterprise-box/terraform/`:

- **`terraform/aws/`** — Private VPC, restricted Security Group (no public Postgres port), encrypted EBS volume, encrypted S3 evidence bucket, optional RDS (`external_database_url`).
- **`terraform/gcp/`** — Private VPC with Private Google Access, scoped firewalls, Shielded VM + encrypted Persistent Disk, encrypted GCS evidence bucket, optional Cloud SQL (`external_database_url`).
- **`terraform/azure/`** — Private VNet + NSG with explicit `DenyInboundPostgres`, encrypted Premium Managed Disk, private encrypted Azure Blob container, optional Azure Database for PostgreSQL (`external_database_url`).

:::caution[Starter reference templates]
The AWS, GCP, and Azure Terraform modules and Helm chart are validated offline (`terraform fmt`, `helm lint`, YAML checks) and provided as **starter reference templates** to adapt to your organisation's IAM, KMS, ingress, and network policies. Smoke-apply them in a non-production staging account before live cutover.
:::

## Shared Customer Workspace v1 (`geo-workspace`) {#workspace}

`geo-workspace` is a zero-dependency single-binary Go BFF with an embedded, zero-CDN, strict-CSP web interface (no inline scripts or styles, HMAC-SHA256 `HttpOnly; SameSite=Strict` session cookies, constant-time token comparison) uniting four operational tabs under one login:

1. **Workflows & Charters (`geometer.charter/1`)** — Active governed workflows, canonical SHA-256 Charter digests, human owner sign-off, autonomy partitions (`allow`, `require_human`, `forbid`, `on_unknown_outcome`), explicit coverage exclusions, and `G1`–`G4` standing (open unknowns never promote silently).
2. **Cross-Product Approvals Inbox** — Action-bound queue across `geo-guard`, Commerce, Markets, SecOps, and Payments displaying proposed payload diffs, redacted fields, bound SHA-256 payload hashes, expiry timers, declared Guard blind spots, and RBAC-gated **Approve / Deny** actions (mandatory reason on Deny; hash mismatch rejected with `409 Conflict`).
3. **Tests & Comparisons (`geo bench`)** — Side-by-side candidate vs. deterministic baseline runs displaying strictly raw counts, replayable witness IDs, exclusions, and all-in cost per confirmed completion.
4. **Evidence, Privacy & Permissions** — Reconciled `geometer.envelope/1` evidence packs with in-workspace offline SHA-256 verification, Memory erasure receipts, Privacy mode receipts, per-workflow **Permission Worksheets** (`retention`, `replay`, `training`, `sharing` all initialized to `false` with zero cross-tenant pooling), one-click **Withdraw & Purge**, and an append-only hash-chained **Withdrawal & Deletion Audit Log**.

`geo-workspace` also serves an authenticated, strictly read-only **Streamable HTTP MCP endpoint at `/mcp`** (using the same RBAC Bearer token, `viewer` role minimum, zero extra container cost) exposing `setup_charter`, `charter_template`, `charter_validate`, `charter_explain`, and read-only `workspace_workflows`, `workspace_approvals`, `workspace_benchmarks`, and `workspace_evidence` tools. Human approvals and permission grants can never be mutated over MCP.

Start a local evaluation instance with four pre-seeded multi-domain workflows (`secops.alert-triage`, `payments.refund-agent`, `commerce.margin-guard`, `markets.order-guard`):

```sh
go run ./cmd/geo-workspace --demo --addr 127.0.0.1:8090
```

For enterprise access, licensing, or VPC deployment assistance, contact [hello@geometer.dev](mailto:hello@geometer.dev).

## Next {#next}

- [Orchestrator-agnostic integrations](/agents/integrations/) (Connect Temporal, LangGraph, Google ADK, or MCP servers to `geo-guard`.)
- [Compare candidates, export reviews and improve from incidents](/agents/bench-and-improve/) (`geo bench`, `geo review export`, and `geo improve`.)
- [Deploy on your server](/agents/deploy-on-your-server/) (Self-hosted shop server deployment for Builders and Operators.)
