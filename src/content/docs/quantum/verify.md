---
title: "Check a signed progress report"
description: "Anyone you choose can check a progress report on their own computer, without a network."
---

Quantum signs each progress report twice. One signature is of the kind that companies use today (`Ed25519`). The other one is made for the time of strong quantum computers (`ML-DSA-65`). So a report that you sign now can still be checked during all the years that the change takes.

## Check a report with `quantum-verify` {#offline-verification-with-quantum-verify}

`quantum-verify` is a separate program. It uses no network and no database. Give your customer or your auditor the report file and your company’s public key. They run this on their own computer:

```bash
quantum-verify verify ./evidence-pack.json --public-key ./public_key.json
```

Both signatures have to be right. Each line of the report says how Quantum knows it (`observed`, `tested`, `declared`, `inferred` or `unknown`). Before you send a report to somebody outside, you can take out the names of your servers and folders.
