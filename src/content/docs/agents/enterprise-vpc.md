---
title: "Run it in your company’s own network"
description: "Put Guard, a workspace for your team and a daily record inside your own cloud account."
---

Many companies want everything inside their own cloud account. This set-up puts three programs there. **Guard** checks each action. The **shared workspace** is the page where your team approves actions. The **exporter** saves a signed record every day. None of them sends usage data to Geometer.

You start them on one machine with Docker Compose, on Kubernetes with Helm, or on a private cloud machine that a Terraform template prepares. All three ways read the same three settings files. The files come with the company bundle. To get it, write to [hello@geometer.dev](mailto:hello@geometer.dev).

## How it fits your agents {#tiers}

Your agents send their calls to Guard, on port 8080, not to your tool. Each call goes ahead, needs approval, or is blocked. Your team decides about held calls in the workspace, on port 8090.

| You have | What you change |
| --- | --- |
| Agents of your own, in any framework | The address of the tool. The agent gets a token for Guard, and Guard alone keeps the key of the tool. |
| Jobs on Temporal, Restate or DBOS | The same address, in the activity that calls the tool. No connector is necessary. |

[Connect Guard to the tools you have](/agents/integrations/) shows examples.

## Start it with Docker Compose {#compose}

You need Docker with Compose v2, and `openssl`. In the bundle, go to `deploy/enterprise-box/`.

1. **Make the settings.** This writes three files and gives every secret a value of its own. It never overwrites a file.

   ```sh
   ./enterprise-install.sh --init
   ```

2. **Edit the three files.**

   | File | What you write |
   | --- | --- |
   | `.env` | The key of your tool, in `UPSTREAM_API_KEY`. Never put this file into version control. |
   | `config/guard/guard.toml` | The address of your tool, in `upstream`. |
   | `config/guard/limits.json` | Your limits: which calls go ahead, which ones need approval, and which ones are blocked. Guard refuses every call that is not listed. |

3. **Check, then start.** The check changes nothing. Guard itself reads your limits and names what it does not accept.

   ```sh
   ./enterprise-install.sh --check
   ./enterprise-install.sh
   ```

4. **Read, then enforce.** At first Guard only watches (`mode = "shadow"`): every listed call goes ahead, and Guard records what it would have done. You need no licence for that. When those decisions are right, put your company's licence into the file `config/guard/licence`, write `mode = "enforce"` in `guard.toml` and start again.

To look at the workspace with example data first, run `./enterprise-install.sh --demo`. It needs no settings.

- **The licence.** Geometer sends you a file: write to [hello@geometer.dev](mailto:hello@geometer.dev). Guard checks it on your machine and tells nobody. Without a licence, or after it ends, Guard refuses new work in "enforce". Refunds, cancellations and reads still follow your limits.
- **HTTPS.** Put your own HTTPS proxy in front of the workspace. Both ports listen on the machine itself until you change them in `.env`.
- **New limits.** Give `limits.json` a higher `version` and run the same command. When Guard does not accept the new limits, the old ones stay in force.
- **A database you already run.** Guard keeps its records in a file. To keep them in your own PostgreSQL (for example Amazon RDS, Cloud SQL or Azure Database for PostgreSQL), set `GEO_EXTERNAL_DATABASE_URL` in `.env` and switch on `database_url` in `guard.toml`.
- **Locked-down containers.** The programs do not run as root, cannot write to their own files (read-only root filesystem), have all extra Linux rights removed (`cap_drop: [ALL]`) and cannot gain new ones (`no-new-privileges:true`). Guard's admin port is on no network. Before production, fix each image to one exact `@sha256:...` digest.

## The daily record {#record}

The exporter saves Guard's signed record every day, and once at each start. Each copy has the record (`evidence-pack.json`), a note of where it ended (`anchor.json`) and their SHA-256 sums. It never copies Guard's private keys.

Anybody can check a copy without a network and without Geometer:

```sh
geo-verify evidence-pack.json --anchor anchor.json
```

A match shows that nobody changed the record since that time. It does not show that the record is complete. Keep the `anchor.json` files on another machine. [Check a signed record yourself](/agents/verify-records/) says more.

## Check the Guard image before you use it {#guard-image}

GitHub built the Guard image from the public source, and signed a statement of the source, the commit and the digest. You can check that statement before the image enters your network.

<details>
<summary>In technical terms</summary>

The image is `ghcr.io/geometerlabs/geo-guard`, for **`linux/amd64`** and **`linux/arm64`**. It has the static program on a small base without a shell, and it runs as user 65532. The workflow `.github/workflows/images.yml` in `geometer-core` builds it from `docker/geo-guard.Dockerfile`. The statement is a SLSA build provenance attestation, signed with Sigstore through GitHub's identity. The licences and the parts list (SBOM) are inside the image, in `/usr/share/doc/geo-guard/`. The images before 0.2.3 have no such statement.

</details>

You need the [GitHub command line](https://cli.github.com) for the check:

```sh
gh attestation verify oci://ghcr.io/geometerlabs/geo-guard:0.2.4 --repo GeometerLabs/geometer-core
```

## Kubernetes, with Helm {#helm}

The chart runs the same programs in one pod, from the same three files. Build the image of the workspace from the bundle and push it to a registry that your cluster can read.

```sh
./enterprise-install.sh --init      # then edit the three files

docker build --platform linux/amd64 -t registry.example.com/geo-workspace:0.2.0 ../../workspace
docker push registry.example.com/geo-workspace:0.2.0

kubectl create namespace geometer
kubectl -n geometer create secret generic geometer-enterprise --from-env-file=.env
helm upgrade --install geometer ./helm --namespace geometer --wait \
  --set-file guard.config=config/guard/guard.toml \
  --set-file guard.limits=config/guard/limits.json \
  --set workspace.image.repository=registry.example.com/geo-workspace
```

For "enforce", add the licence with `--set-file guard.licence=config/guard/licence`.

One Guard runs at a time. During an upgrade the old pod stops first, so calls fail for some seconds. They do not go past Guard.

## Cloud templates for AWS, Google Cloud and Azure {#terraform}

If you want one private machine without Kubernetes, start from a Terraform template. Terraform is a tool that creates cloud resources from a file. The templates are in `deploy/enterprise-box/terraform/`.

Each template makes a private network, one machine without a public address, an encrypted data disk for Guard's records, and a private bucket. The machine installs Docker and makes the settings. It starts nothing, because Guard needs your limits first. You sign in, edit the three files and start it.

:::caution[Starting points, not finished set-ups]
We start the Compose set-up and the Helm chart for real and send calls through them. We check the Terraform templates only for form, and have not applied them in a cloud account. Adapt them to your own access rules (IAM), keys (KMS), incoming traffic and network rules. Try them in a test account before you use them for real work. Set `GEO_EVIDENCE_BUCKET_URI` (`s3://`, `gs://` or a signed `https://` address) or `GEO_EVIDENCE_MIRROR_DIR` on the exporter to copy each daily record off the machine automatically.
:::

## The page your team works in {#workspace}

`geo-workspace` is a web page where your team signs in once and sees four things.

1. **Rules.** Each job under control, the Charter (rules file) for it, who signed it off, what the agent may do alone and what needs a person, what is left out, and the level it has reached (`G1` to `G4`). An open unknown never raises the level by itself.
2. **Approvals.** One list of the actions that Guard holds. The person sees what would change, when the request runs out and what Guard cannot see, and then approves or declines. Declining needs a reason.
3. **Comparisons.** `geo bench` results: candidates beside the plain program, as counts, with the cost of each finished job and what was left out.
4. **Records and permissions.** Signed records that you put into its folder and the daily copies saved by the exporter, which the page checks without a network. Also the permissions for each job (keeping, replay, training, sharing), which all start as off. One click withdraws them and asks connected Memory and Trust services to purge matching records.

<details>
<summary>In technical terms</summary>

`geo-workspace` is a single Go program with no dependencies (a backend for its own web page). The web page is built in, loads nothing from a CDN and has a strict content security policy (no inline scripts or styles). Sessions use HMAC-SHA256 `HttpOnly; SameSite=Strict` cookies and constant-time token comparison. The four tabs are:

1. **Workflows & Charters (`geometer.charter/1`):** active governed workflows, canonical SHA-256 Charter digests, human owner sign-off, autonomy partitions (`allow`, `require_human`, `forbid`, `on_unknown_outcome`), explicit coverage exclusions, and `G1`–`G4` standing.
2. **Approvals Inbox:** a queue bound to each exact action that `geo-guard` holds, showing proposed payload diffs, redacted fields, bound SHA-256 payload hashes, expiry timers, declared Guard blind spots, and **Approve / Deny** actions limited by role. A hash mismatch is rejected with `409 Conflict`. Guard's signed record names the signed-in person who decided, using an expiring per-person approver credential.
3. **Tests & Comparisons (`geo bench`):** side-by-side candidate and deterministic baseline runs with raw counts, replayable witness IDs, exclusions, and all-in cost per confirmed completion.
4. **Evidence, Privacy & Permissions:** reconciled `geometer.envelope/1` evidence packs with offline SHA-256 verification inside the workspace, per-workflow **Permission Worksheets** (`retention`, `replay`, `training`, `sharing`, all `false` at the start, with no pooling between tenants), a one-click withdrawal, and an append-only hash-chained **Withdrawal & Deletion Audit Log**.

</details>

### Enterprise governance controls in `geo-workspace` {#governance-controls}

Beyond single-workflow approvals, `geo-workspace` brings multi-agent and multi-environment governance into the same self-hosted console:

- **Central Agent Registry.** Keeps one authoritative inventory of governed agents, each with plain-English **6-boundary profiles** (Spatial, Temporal, Material, Informational, Economic, and Cognitive), version history, and fail-closed pause or retire controls.
- **Environments, promotion, drift and rollback.** Tracks snapshots across five ordered environments (`development` → `testing` → `staging` → `shadow` → `production`) with deterministic `ConfigSHA256` digests. Promotions require **maker-checker** sign-off (the proposer cannot self-approve, and paused, retired, or expired agents are blocked), runtime configuration drift is flagged whenever the observed digest differs from the approved digest, and prior approved snapshots support atomic rollback.
- **4-state Runtime Enforcement.** Connects governance decisions in `geo-workspace` to `geo-guard` with explicit confirmation states instead of assuming a console click took effect: **Requested** → **Accepted by governance** → **Applied by runtime** → **Independently confirmed**. When Guard or the target runtime cannot be reached, the change stays visibly marked **Enforcement pending**.
- **Multi-Agent Delegations.** Issues bounded parent-to-child authority grants with **monotonic attenuation** — a child agent can never widen allowed actions, per-action spend limits, delegation depth, data restrictions, or expiry beyond its parent — and recursive **cascading revocation** that revokes every descendant grant whenever a parent grant is revoked.
- **6-Boundary Multi-Resource Budgets.** Tracks shared authority and spend limits across four separated buckets — reserved, consumed, unreconciled, and remaining. Timed-out or uncertain operations stay held in unreconciled until explicitly settled rather than quietly returning capacity to remaining.
- **Policy-Aware Routing.** Routes requests across models, human review, or a paused state by operational condition and **fails closed on fallback widening**: a fallback route can never widen data scope (`private_only` → `vpc_only` → `hosted_allowed`) or authority tier (`read_only` → `draft_only` → `bounded_action`).
- **Continuous Assurance CLI imports.** Imports JSON reports directly from [`geo assurance`](/agents/continuous-assurance/) so offline drift checks and incident-loop denominators appear alongside workspace schedules and weekly reports.
- **Verified fresh-machine DR export and restore.** Exports full workspace state alongside daily signed Guard evidence packs and restores cleanly onto a fresh machine, keeping quorum records, governance platform state, and deletion tombstones intact across cold restarts.

<details>
<summary>In technical terms</summary>

- **Continuous Assurance import endpoints:** `POST /api/v1/assurance/import-drift` accepts `geo assurance drift --json` output and `POST /api/v1/assurance/import-incident-loop` accepts `geo assurance incident-loop --json` output (requiring `approver` role or higher).
- **MCP read-only surface:** `geo-workspace` serves 13 read-only tools over `/mcp`, including `workspace_agents`, `workspace_assurance`, `workspace_memory`, and `workspace_integrations` in addition to workflow, approval, benchmark, and evidence reads.
- **Delegation and budget accounting:** Parent-child grants share a single `SharedBudgetID` so delegating work never duplicates spending authority, and cascading revocation traverses the full descendant tree atomically.

</details>

AI assistants can also read the workspace over MCP, the way many AI tools connect to other programs. They can only read. Nobody can approve an action or grant a permission over MCP.

<details>
<summary>In technical terms</summary>

`geo-workspace` serves an authenticated, read-only **Streamable HTTP MCP endpoint at `/mcp`** (same role-based Bearer token, `viewer` role at least, no extra container). It offers `setup_charter`, `charter_template`, `charter_validate`, `charter_explain`, and the read-only tools `workspace_workflows`, `workspace_approvals`, `workspace_benchmarks`, and `workspace_evidence`.

</details>

To try it on your own computer with four ready-made examples (`secops.alert-triage`, `payments.refund-agent`, `commerce.margin-guard`, `markets.order-guard`), run `./enterprise-install.sh --demo` and open `http://127.0.0.1:8090`.

For access for your company, licences or help with set-up in your network, write to [hello@geometer.dev](mailto:hello@geometer.dev).

## Next {#next}

- [Keep your agent checked after launch](/agents/continuous-assurance/) (`geo assurance drift`, `incident-loop`, `report`, and `schedule`.)
- [Connect Guard to the tools you have](/agents/integrations/) (Connect Temporal, LangGraph, Google ADK, or MCP servers to `geo-guard`.)
- [Compare AI models on your own work](/agents/bench-and-improve/) (`geo bench`, `geo review export`, and `geo improve`.)
- [Put Geometer on your own server](/agents/deploy-on-your-server/) (A shop server that Builders and Operators run themselves.)
