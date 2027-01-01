---
title: "Issue and share a certificate"
description: "Turn a finished check into a certificate, show it to a customer, and see whether it still applies."
---

A certificate says what a check found, and what the check did not cover. It is signed, so anyone can see whether somebody changed it later. This guide goes from a finished check to a folder that you can give to a customer or a reviewer.

## Before you start {#before}

You need a finished check that ran your agent’s tasks. If you have none, start with [Check your agent](/agents/check-your-agent/). The certificate is about the code and the settings at the time of that check.

Your own computer makes the key that signs the certificate. So the signature shows that nobody changed the certificate. It does not show who issued it, and it is not the opinion of somebody else. See [Records and certificates](/agents/evidence/#gauges).

## Create and read it {#draft}

Create the certificate from the newest finished check of the project:

```bash
geo assessment create
```

The command prints an id. Read the certificate before you give it to anyone:

```bash
geo assessment show <id>
```

It shows what the check found, whether the certificate is unchanged, whether it still applies to your code, and then each rule. Add `--html` to see the page that the other person will open. `geo assessment list` shows all your certificates.

<details>
<summary>In technical terms</summary>

- If you run `create` again for the same check, you get the same certificate.
- `--profile hybrid` also signs with a newer, post-quantum method. It is off by default and makes a larger file, and the person who checks it needs both of your public keys.

</details>

## Share it {#share}

This command writes a folder with the page `index.html`. The page opens in a browser without Geometer and without a network.

```bash
geo assessment export <id> --out ./share
```

Private evidence stays on your computer, and anything that looks like a password or a key is left out. Add `--include-private` only when the other person may see the private evidence.

For a copy that anyone may see, add `--public`. That copy has its own name and holds no private evidence at all.

```bash
geo assessment export <id> --out ./share-public --public
```

Give the other person your public key in a different way, for example by phone or on your website. `geo assessment key --out <file>` writes it to a file. With the key they can check the certificate themselves. See [Check a signed record yourself](/agents/verify-records/).

## Share a link {#link}

Geometer does not run a public page for certificates at the moment. If your company has its own address for them, you can publish there:

```bash
geo certificate publish <id> --to <address> --preview
```

With `--preview` you see every file and its size, and nothing is sent. Without it, the command shows the same list and asks you to confirm.

`geo certificate published` lists what you published, and `geo certificate unpublish <id>` removes it. Copies that somebody saved stay with them.

<details>
<summary>In technical terms</summary>

- **What is sent.** The public copy of the certificate, the evidence that may leave your computer, the signed status, your public key with its log, and a random id of this computer. Private evidence, your project folder, file paths and your secret key are never sent.
- **What the link holds.** It ends in `#k=` and the id of your key. A browser does not send the part after `#` to the server. The reader’s browser uses it to confirm that the key is the one that you meant.
- **What the page checks.** That the stored files match the link, and that your key sent them. It does not check the certificate’s own signature. For that, the reader downloads the file and runs `geo-verify assessment` with your key.
- **In a script.** `--yes` confirms, and the list is still printed. If the certificate changed after the list was made, the upload is refused.
- **Removal.** The request to remove a certificate is signed with the key of the certificate. No other key can remove it.

</details>

## See whether it still applies {#track}

When your code changes, the certificate no longer applies to it. Run `geo check` again and create a new certificate. The results in the old one stay as they were.

| You want to | Command |
| --- | --- |
| See the state of a certificate | `geo assessment status <id>` |
| Say that you no longer stand behind it | `geo assessment withdraw <id> --reason "..."` |
| Say that it no longer applies, because something changed | `geo assessment invalidate <id> --because subject_changed --reason "..."` |
| Sign its state again with today’s date | `geo assessment renew <id>` |

To run the check after every change, use `geo ci`. See [Run your checks on every change](/agents/run-in-ci/).

<details>
<summary>In technical terms</summary>

The reasons for `--because` are `subject_changed`, `rule_changed`, `config_changed`, `environment_changed`, `dependency_changed`, `model_changed`, `policy_changed` and `exception_changed`. `renew` makes a new signed status and a new anchor of the record.

</details>

## Evidence for auditors {#audit}

`geo prove export --out <folder>` collects the evidence record in one folder on your computer. Nothing is sent anywhere. Add the folder from `geo assessment export` for the certificate itself.

The record covers what went through Guard. It does not say what happened outside it, or whether the agent always did the right thing.

<details>
<summary>In technical terms</summary>

The folder holds the evidence as JSON, CSV and an OpenTelemetry trace file, and an anchor of the record.

</details>

## Next {#next}

- [Run your checks on every change](/agents/run-in-ci/)
- [Check a signed record yourself](/agents/verify-records/)
