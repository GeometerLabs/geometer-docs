---
title: "Run it in your company’s own network"
description: "Put Guard, a workspace for your team and a daily record inside your own cloud account."
---

Many companies want everything inside their own cloud account. This set-up puts three programs there. **Guard** checks each action. The **shared workspace** is the page where your team approves actions and reads the records. The **exporter** saves a signed record every day. None of them sends usage data to Geometer.

The programs are `geo-guard`, `geo-workspace` and `evidence-exporter`. You start them with Docker Compose, with Helm on Kubernetes, or from a Terraform template for AWS, Google Cloud or Azure.

## Three ways to set it up {#tiers}

Most companies start with the first one: one private machine that runs everything. The other two add to it for teams that already run long jobs or their own agent systems. A VPC is your own private network inside a cloud provider.

| Tier | What runs | Who it suits |
| --- | --- | --- |
| **Tier 1, one private machine** (default) | Single private VPC VM (Docker Compose via `enterprise-install.sh`) or existing Kubernetes cluster (Helm v3 chart) running `geo-guard`, `geo-workspace`, `evidence-exporter`, and bundled PostgreSQL 17 or your managed PostgreSQL (`GEO_EXTERNAL_DATABASE_URL` / `externalDatabaseUrl`). | The quickest set-up in your own network. Little to look after, and no workflow cluster to run. |
| **Tier 2, long-running jobs** | Tier 1 VPC Box plus the optional `--profile temporal-bridge` connector linking Temporal Cloud or a self-hosted Temporal namespace to `geo-guard:8080` (or Restate / DBOS activity hooks targeting `geo-guard`). | Teams with jobs that run for days on Temporal, Restate or DBOS, who want Guard to check each action and approvals in the workspace. |
| **Tier 3, your own agent system** | Route any agent runtime, LangGraph / Google ADK worker, custom microservice, or MCP relay directly through `geo-guard:8080` while reviewers use `geo-workspace:8090`. | Engineering teams with their own orchestration code, or different frameworks in different departments. |

## Start it with Docker Compose {#compose}

You copy a settings file, run a check that changes nothing, and then start the programs. Do this inside the company bundle (`deploy/enterprise-box/`).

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

- **A database you already run.** Set `GEO_EXTERNAL_DATABASE_URL` in `.env` (Amazon RDS, Google Cloud SQL or Azure Database for PostgreSQL). `enterprise-install.sh` then does not start its own Postgres.
- **Locked-down containers.** The programs do not run as root (`UID 10001`), cannot write to their own files (read-only root filesystem), have all extra Linux rights removed (`cap_drop: [ALL]`) and cannot gain new ones (`no-new-privileges:true`). Before production, fix each image to one exact `@sha256:...` digest.

## Check the Guard image before you use it {#guard-image}

The Guard image is signed, so you can check where it came from before it enters your network.

<details>
<summary>In technical terms</summary>

`geometer-core` ships `docker/geo-guard.Dockerfile` and an automated multi-arch build workflow (`.github/workflows/guard-image.yml`). It publishes `ghcr.io/geometerlabs/geo-guard` for both **`linux/amd64`** and **`linux/arm64`**, signed with keyless Sigstore **`cosign`** OIDC, with an embedded SPDX SBOM (a list of parts) and SLSA build provenance attestations.

</details>

Check the signature of the exact image digest:

```sh
cosign verify ghcr.io/geometerlabs/geo-guard@sha256:<digest> \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
  --certificate-identity-regexp "^https://github\\.com/GeometerLabs/geometer-core/\\.github/workflows/guard-image\\.yml@"
```

## Kubernetes, with Helm {#helm}

If you already run Kubernetes (Amazon EKS, Google GKE or Azure AKS), use the starter Helm v3 chart in `deploy/enterprise-box/helm/`.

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

## Cloud templates for AWS, Google Cloud and Azure {#terraform}

If you want one private machine without Kubernetes, start from a Terraform template. Terraform is a tool that creates cloud resources from a file. The templates are in `deploy/enterprise-box/terraform/`.

- **`terraform/aws/`**: Private VPC, restricted Security Group (no public Postgres port), encrypted EBS volume, encrypted S3 evidence bucket, optional RDS (`external_database_url`).
- **`terraform/gcp/`**: Private VPC with Private Google Access, scoped firewalls, Shielded VM + encrypted Persistent Disk, encrypted GCS evidence bucket, optional Cloud SQL (`external_database_url`).
- **`terraform/azure/`**: Private VNet + NSG with explicit `DenyInboundPostgres`, encrypted Premium Managed Disk, private encrypted Azure Blob container, optional Azure Database for PostgreSQL (`external_database_url`).

:::caution[Starting points, not finished set-ups]
The AWS, GCP and Azure Terraform modules and the Helm chart have been checked offline only (`terraform fmt`, `helm lint`, YAML checks). They are **starter templates**. Adapt them to your own access rules (IAM), keys (KMS), incoming traffic and network rules. Try them in a test account before you use them for real work.
:::

## The page your team works in {#workspace}

`geo-workspace` is a web page where your team signs in once and sees four things.

1. **Rules.** Each job under control, the Charter (rules file) for it, who signed it off, what the agent may do alone and what needs a person, what is left out, and the level it has reached (`G1` to `G4`). An open unknown never raises the level by itself.
2. **Approvals.** One list of actions that wait for a person, from Guard and from Commerce, Markets, SecOps and Payments. The person sees what would change, when the request runs out and what Guard cannot see, and then approves or refuses. A refusal needs a reason.
3. **Comparisons.** `geo bench` results: candidates beside the plain program, as counts, with the cost of each finished job and what was left out.
4. **Records and permissions.** Signed records that the page can check without a network, receipts for erased data and privacy modes, and the permissions for each job (keeping, replay, training, sharing), which all start as off. One click withdraws and deletes.

<details>
<summary>In technical terms</summary>

`geo-workspace` is a single Go program with no dependencies (a backend for its own web page). The web page is built in, loads nothing from a CDN and has a strict content security policy (no inline scripts or styles). Sessions use HMAC-SHA256 `HttpOnly; SameSite=Strict` cookies and constant-time token comparison. The four tabs are:

1. **Workflows & Charters (`geometer.charter/1`):** active governed workflows, canonical SHA-256 Charter digests, human owner sign-off, autonomy partitions (`allow`, `require_human`, `forbid`, `on_unknown_outcome`), explicit coverage exclusions, and `G1`–`G4` standing.
2. **Cross-Product Approvals Inbox:** a queue bound to each exact action across `geo-guard`, Commerce, Markets, SecOps, and Payments, showing proposed payload diffs, redacted fields, bound SHA-256 payload hashes, expiry timers, declared Guard blind spots, and **Approve / Deny** actions limited by role. A hash mismatch is rejected with `409 Conflict`.
3. **Tests & Comparisons (`geo bench`):** side-by-side candidate and deterministic baseline runs with raw counts, replayable witness IDs, exclusions, and all-in cost per confirmed completion.
4. **Evidence, Privacy & Permissions:** reconciled `geometer.envelope/1` evidence packs with offline SHA-256 verification inside the workspace, Memory erasure receipts, Privacy mode receipts, per-workflow **Permission Worksheets** (`retention`, `replay`, `training`, `sharing`, all `false` at the start, with no pooling between tenants), one-click **Withdraw & Purge**, and an append-only hash-chained **Withdrawal & Deletion Audit Log**.

</details>

AI assistants can also read the workspace over MCP, the way many AI tools connect to other programs. They can only read. Nobody can approve an action or grant a permission over MCP.

<details>
<summary>In technical terms</summary>

`geo-workspace` serves an authenticated, read-only **Streamable HTTP MCP endpoint at `/mcp`** (same role-based Bearer token, `viewer` role at least, no extra container). It offers `setup_charter`, `charter_template`, `charter_validate`, `charter_explain`, and the read-only tools `workspace_workflows`, `workspace_approvals`, `workspace_benchmarks`, and `workspace_evidence`.

</details>

To try it on your own computer with four ready-made examples (`secops.alert-triage`, `payments.refund-agent`, `commerce.margin-guard`, `markets.order-guard`), run:

```sh
go run ./cmd/geo-workspace --demo --addr 127.0.0.1:8090
```

For access for your company, licences or help with set-up in your network, write to [hello@geometer.dev](mailto:hello@geometer.dev).

## Next {#next}

- [Connect Guard to the tools you have](/agents/integrations/) (Connect Temporal, LangGraph, Google ADK, or MCP servers to `geo-guard`.)
- [Compare AI models on your own work](/agents/bench-and-improve/) (`geo bench`, `geo review export`, and `geo improve`.)
- [Put Geometer on your own server](/agents/deploy-on-your-server/) (A shop server that Builders and Operators run themselves.)
