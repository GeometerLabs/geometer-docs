---
title: "Quickstart"
description: "Start Geometer quantum locally in one command, run the 5-step offline Setup Wizard, scan code, endpoints, and cloud key services, export CI gates, and connect read-only MCP."
---

Go from zero to a coloured cryptography Map, regulatory deadline ranking, verified migration plan, and ready-to-commit CI gate in minutes — completely offline on your own machine.

## 1. Install and start

[Install Geometer quantum](/quantum/install/) first. On macOS or Linux it is one line:

```bash
curl -fsSL https://quantum.geometer.dev/install.sh | sh
```

Then start it:

```bash
geometer-quantum start
```

This creates a local `.quantum` workspace if one does not exist, starts the local Console at `http://127.0.0.1:7443` (local access only; use `geometer-quantum serve` for multi-user team deployments), and opens your browser with a one-time sign-in link (cleared from browser history right away; a manual login code is still printed for `--no-open` or SSH sessions).

When your scope has no scans yet, the **5-step Setup Wizard** opens automatically (and you can switch between **Simple** plain-language labels and **Technical** cryptography labels anytime from the top bar):

1. **Welcome (Step 1):** Plain-language summary of what Geometer quantum does and never does (read-only discovery, honest evidence levels, never modifies systems automatically).
2. **Terms (Step 2):** Review, save, or print the combined terms, type your name, and tick to accept — recorded inside your dual-signed evidence packs.
3. **Choose (Step 3):** Pick your regulatory frameworks (such as India DST, EU Roadmap, US Federal, NIST IR 8547, NSA CNSA 2.0, or G7 CEG), set how many years your data and trust must hold (editable anytime under **Settings**), and choose Simple or Technical labels.
4. **Connect (Step 4):** Add read-only connector references for GitHub, GitLab, AWS (KMS/ACM), GCP (KMS/Cert Manager), Azure (Key Vault), or Kubernetes (TLS Secrets) using environment variables or IAM roles (raw secrets are refused), and run your first discovery scan after confirming the target in your scope allow-list.
5. **Finish (Step 5):** Click **Build Plan, Export CI Gate & Sign First Evidence Pack** to build your upgrade plan, download ready-to-commit policy and CI workflow files (`quantum-policy.yaml`, `.quantum-baseline.json`, GitHub Actions, and GitLab CI), and export your first dual-signed evidence pack (`.tar.gz`) with its offline `quantum-verify` command.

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
