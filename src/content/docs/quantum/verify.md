---
title: "Check a signed progress report"
description: "Anyone you choose can check a progress report on their own computer, without a network."
---

Quantum signs each progress report twice. One signature is of the kind that companies use today (`Ed25519`). The other one is made for the time of strong quantum computers (`ML-DSA-65`). So a report that you sign now can still be checked during all the years that the change takes.

## Check a report with `quantum-verify` {#offline-verification-with-quantum-verify}

`quantum-verify` is a separate program. It is free, and it uses no network and no database. Give your customer or your auditor the report, which is one `.tar.gz` file, and your company’s public key from `.quantum/public_key.json`. They unpack the report and run this on their own computer:

```bash
quantum-verify verify --trusted-key ./public_key.json ./evidence-pack
```

Here `./evidence-pack` is the unpacked folder. Both signatures have to be right. Each line of the report says how Quantum knows it (`observed`, `tested`, `declared`, `inferred` or `unknown`). Before you send a report to somebody outside, you can take out the names of your servers and folders.

<details>
<summary>In technical terms</summary>

- Making a signed report needs a [licence](/quantum/install/#licence): `geometer-quantum report make --sign --out-dir ./evidence-pack`. Add `--redact` to take out the names of systems, addresses and files.
- Without `--trusted-key` the check still finds every change, and it does not say whose key signed the report.
- `--accept-classical-only` accepts a report with the `Ed25519` signature alone. Leave it out for a normal check.

</details>
