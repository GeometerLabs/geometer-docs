---
title: "Quickstart"
description: "Start Quantum on your own computer, look at one project, and see what to upgrade first."
---

In a few minutes you see a map of the encryption in one of your projects, what to change first, and why. Everything stays on your own computer, and it also works without internet. Steps 1 and 2 are free. Steps 3 and 4 need a [licence](/quantum/install/#licence).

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
2. **Terms.** Read them, type your name and accept.
3. **Choose.** Pick the rules that apply to you, such as India DST, the EU Roadmap, US Federal, NIST IR 8547, NSA CNSA 2.0 or G7 CEG. Say for how many years your data has to stay secret.
4. **Connect.** Choose a folder on your computer or a server in your network, approve it, and start the first scan. With a licence you can also read GitHub, GitLab, AWS, Google Cloud, Azure and Kubernetes.
5. **Finish.** Quantum writes your upgrade plan. With a licence it also writes a check for new code and your first signed report.

<details>
<summary>In technical terms</summary>

- `geometer-quantum start` makes a `.quantum` workspace and serves the Console at `http://127.0.0.1:7443`, for this computer only. For several people, use [`geometer-quantum serve`](/quantum/enterprise-setup/).
- The one-time link is cleared from the browser history. With `--no-open`, or over SSH, a login code is printed instead.
- The connectors read AWS KMS and ACM, Google Cloud KMS and Certificate Manager, Azure Key Vault and Kubernetes TLS Secrets. They take credentials from environment variables or IAM roles, and refuse raw secrets.
- With a licence, the last step exports `quantum-policy.yaml`, `.quantum-baseline.json`, workflow files for GitHub Actions and GitLab CI, and the report as a `.tar.gz` with its `quantum-verify` command.

</details>

## 2. Look at a project from the terminal {#scan-a-project}

You can do the same without the browser. Go to the folder of one of your projects, and scan it:

```bash
cd my-project
geometer-quantum scan .
```

You get one line for each place where encryption is used, with the file and the line number. The word at the start of a line says what to do:

| Word | What it means |
| --- | --- |
| `weak-now` | Weak today. Change it first, and do not wait for quantum computers. |
| `vulnerable` | Good today. A strong quantum computer could break it. |
| `reduced` | Keep it for now. For data that stays secret for many years, choose the 256-bit form. |
| `unknown` | Quantum cannot tell. A person has to look. |

Now let Quantum put the changes in order, and save the result as a PDF:

```bash
geometer-quantum model build
geometer-quantum plan propose
geometer-quantum report export --format pdf --out quantum-report.pdf
```

<details>
<summary>In technical terms</summary>

- `scan` takes files, folders and `host:port`. It keeps the findings in `.quantum/quantum.db` in the folder where you run it.
- `plan propose` checks every step with an exhaustive search, and also with Z3 when it is installed. A plan that would cut a connection is refused.
- `report export` also writes `xlsx`, `csv` and a questionnaire as JSON. `geometer-quantum inventory --format cbom` writes a CycloneDX list of everything that was found.
- `quantum-scan .` gives the same table and stores nothing.

</details>

## 3. Look at a cloud account {#2-run-read-only-cloud--kubernetes-scans-from-the-cli}

This step needs a licence. These commands only read.

```bash
geometer-quantum scan --cloud aws --cloud-region ap-south-1
geometer-quantum scan --cloud gcp --cloud-project my-gcp-project
geometer-quantum scan --cloud azure --cloud-vault-url https://my-vault.vault.azure.net
geometer-quantum scan --cloud k8s --cloud-namespace production
```

## 4. Connect Claude, Cursor or VS Code {#3-connect-claude-cursor-or-vs-code-read-only-mcp}

This step needs a licence. Your coding assistant can then read what Quantum found and how to fix it. It cannot change your rules. The first command shows the change and writes nothing:

```bash
geometer-quantum connect --dry-run claude
```

The second one makes the change, and keeps the old settings file as a `.bak` copy. Write `cursor` or `vscode` in place of `claude` for another program.

```bash
geometer-quantum connect claude
```
