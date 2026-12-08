---
title: "Quickstart"
description: "Start Geometer quantum locally in one command, run the 4-step offline Setup Wizard, scan code/endpoints/cloud KMS, export CI gates, and connect read-only MCP."
---

Go from zero to a coloured cryptography Map, regulatory deadline ranking, verified migration plan, and ready-to-commit CI gate in minutes — completely offline on your own machine.

## 1. Start in one command

```bash
geometer-quantum start
```

This initializes a local `.quantum` project if one does not exist, launches the embedded zero-CDN Console at `http://127.0.0.1:7443`, prints your one-time login code in the terminal, and opens the browser.

When your scope has no scans yet, the **4-step Setup Wizard** opens automatically (and you can switch between **Simple** plain-language labels and **Technical** cryptography labels anytime from the top bar):

1. **Connectors (Step 1):** Save non-secret connector references for GitHub, GitLab, AWS (KMS/ACM), GCP (KMS/Cert Manager), Azure (Key Vault), or Kubernetes (TLS Secrets) using environment variable or IAM role references (raw secrets are never stored) and run a live read-only preflight test.
2. **Deadlines & Lifetimes (Step 2):** Pick applicable regulatory frameworks (`india-dst`, `eu-roadmap`, `us-federal`, `nist-ir-8547`, `nsa-cnsa-2`, `g7-ceg`) and save your `data_lifetime_years` and `trust_lifetime_years` defaults (also editable anytime under **Settings**).
3. **First Discovery (Step 3):** Scan a local folder, live TLS/SSH endpoint, container `.tar` image, existing CycloneDX CBOM, or configured Cloud/K8s connector. Check **Add target to scope allow-list & scan** to approve a new target cleanly in one step.
4. **Build Plan & Export CI Gate (Step 4):** Click **Build Plan & Export CI Gate** to generate a verified upgrade plan and download ready-to-commit `quantum-policy.yaml`, `.quantum-baseline.json`, GitHub Actions, and GitLab CI workflows.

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
