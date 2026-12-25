---
title: "Quickstart"
description: "Start Quantum on your own computer, look at one project, and see what to upgrade first."
---

In a few minutes you see a map of the encryption in one of your projects, what to change first, and why. Everything stays on your own computer, and it also works without internet.

## 1. Install and start

[Install Geometer Quantum](/quantum/install/) first. On macOS or Linux it is one line:

```bash
curl -fsSL https://quantum.geometer.dev/install.sh | sh
```

Then start it:

```bash
geometer-quantum start
```

Your browser opens with a sign-in link that works once. The first time, a set-up in five steps follows. At the top of the page you choose between **Simple** words and **Technical** words, and you can change this at any time.

1. **Welcome.** What Quantum does, and what it never does. It only reads, and it changes nothing in your systems.
2. **Terms.** Read them, type your name and accept. Your acceptance becomes part of your signed reports.
3. **Choose.** Pick the rules that apply to you, such as India DST, the EU Roadmap, US Federal, NIST IR 8547, NSA CNSA 2.0 or G7 CEG. Say for how many years your data has to stay secret.
4. **Connect.** Add a project or an account with read access: GitHub, GitLab, AWS, Google Cloud, Azure or Kubernetes. Then say yes to the target, and start the first look.
5. **Finish.** Quantum writes your upgrade plan, a check for new code and your first signed report.

<details>
<summary>In technical terms</summary>

- `geometer-quantum start` makes a `.quantum` workspace and serves the Console at `http://127.0.0.1:7443`, for this computer only. For several people, use [`geometer-quantum serve`](/quantum/enterprise-setup/).
- The one-time link is cleared from the browser history. With `--no-open`, or over SSH, a login code is printed instead.
- The connectors read AWS KMS and ACM, Google Cloud KMS and Certificate Manager, Azure Key Vault and Kubernetes TLS Secrets. They take credentials from environment variables or IAM roles, and refuse raw secrets.
- The last step exports `quantum-policy.yaml`, `.quantum-baseline.json`, workflow files for GitHub Actions and GitLab CI, and the report as a `.tar.gz` with its `quantum-verify` command.

</details>

## 2. Look at a cloud account from the terminal {#2-run-read-only-cloud--kubernetes-scans-from-the-cli}

These commands only read.

```bash
geometer-quantum scan --cloud aws --cloud-region ap-south-1
geometer-quantum scan --cloud gcp --cloud-project my-gcp-project
geometer-quantum scan --cloud azure --cloud-vault-url https://my-vault.vault.azure.net
geometer-quantum scan --cloud k8s --cloud-namespace production
```

## 3. Connect Claude, Cursor or VS Code {#3-connect-claude-cursor-or-vs-code-read-only-mcp}

Your coding assistant can then read what Quantum found and how to fix it. It cannot change your rules. The old settings file is kept as a `.bak` copy.

```bash
geometer-quantum connect claude --dry-run
geometer-quantum connect claude    # or: cursor | vscode | print
```
