---
title: "Verify dual-signed packs"
description: "Verify Ed25519 + ML-DSA-65 signed progress reports and evidence packs completely offline with quantum-verify."
---

Geometer Quantum signs every evidence pack twice — with a current signature (`Ed25519`) and a post-quantum signature (`ML-DSA-65`) — so audit and compliance records stay verifiable over multi-year upgrade timelines.

## Offline verification with `quantum-verify`

`quantum-verify` is a standalone, network-free, database-free binary isolated from the rest of the runtime. Hand the exported evidence pack and your organization's public keys to an auditor or customer reviewer:

```bash
quantum-verify verify ./evidence-pack.json --public-key ./public_key.json
```

Both signatures are required by default, every claim preserves its explicit evidence level (`observed`, `tested`, `declared`, `inferred`, `unknown`), and packs support hostname/path redaction when sharing externally.
