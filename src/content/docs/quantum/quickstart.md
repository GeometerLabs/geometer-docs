---
title: "Quickstart"
description: "Start Geometer quantum locally in one command, run the 4-step offline Setup Wizard, scan code/endpoints/cloud KMS, export CI gates, and connect read-only MCP."
---

Go from zero to a coloured cryptography Map, regulatory deadline ranking, verified migration plan, and ready-to-commit CI gate in minutes — completely offline on your own machine.

## 1. Start in one command

```bash
geometer-quantum start
```

This initializes a local `.quantum` project if one does not exist, launches the embedded localhost-only zero-CDN Console at `http://127.0.0.1:7443` (strictly refusing non-loopback `--listen` addresses; use `geometer-quantum serve` for multi-user OIDC TLS deployments), and opens your browser signed in automatically via a single-use `#launch=` fragment handshake (cleared immediately from browser history; manual login code remains printed for `--no-open` / SSH sessions).

When your scope has no scans yet, the **5-step Setup Wizard** opens automatically (and you can switch between **Simple** plain-language labels and **Technical** cryptography labels anytime from the top bar):

1. **Welcome (Step 1):** Plain-language summary of what Geometer quantum does and never does (read-only discovery, honest evidence levels, never modifies systems automatically).
2. **Terms (Step 2):** Review, save, or print the combined terms, type your name, and tick to accept — persisted and attested inside your generated dual-signed (`Ed25519` + `ML-DSA-65`) evidence packs.
3. **Choose (Step 3):** Pick applicable regulatory frameworks (`india-dst`, `eu-roadmap`, `us-federal`, `nist-ir-8547`, `nsa-cnsa-2`, `g7-ceg`), save your `data_lifetime_years` and `trust_lifetime_years` defaults (also editable anytime under **Settings**), and pick Simple or Technical labels.
4. **Connect (Step 4):** Save non-secret connector references for GitHub, GitLab, AWS (KMS/ACM), GCP (KMS/Cert Manager), Azure (Key Vault), or Kubernetes (TLS Secrets) using environment variable or IAM role references (raw secrets are rejected) and run your First Discovery scan with inline human-confirmed **Add target to scope allow-list & scan**.
5. **Finish (Step 5):** Click **Build Plan, Export CI Gate & Sign First Evidence Pack** to generate your upgrade plan, download ready-to-commit `quantum-policy.yaml`, `.quantum-baseline.json`, GitHub Actions, and GitLab CI workflows, and produce your **First Dual-Signed Evidence Pack (`Ed25519` + `ML-DSA-65`)** with `.tar.gz` download and offline `quantum-verify` command.

## 2. Run read-only cloud & Kubernetes scans from the CLI

```bash
geometer-quantum scan --cloud aws --cloud-region ap-south-1
geometer-quantum scan --cloud gcp --cloud-project my-gcp-project
geometer-quantum scan --cloud azure --cloud-vault-url https://my-vault.vault.azure.net
geometer-quantum scan --cloud k8s --cloud-namespace production
```

## 3. Connect Claude, Cursor, or VS Code (read-only MCP)

Wire the read-only local MCP server so coding assistants can read findings and fix recipes without weakening policies or baselines (creates `.bak` backups automatically):

```bash
geometer-quantum connect claude --dry-run
geometer-quantum connect claude    # or: cursor | vscode | print
```
