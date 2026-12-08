---
title: "Verify dual-signed packs"
description: "Verify Ed25519 + ML-DSA-65 signed progress reports and evidence packs completely offline with quantum-verify."
---

Geometer quantum signs evidence packs twice — with **Ed25519** and post-quantum **ML-DSA-65** (`quantum:v1:` JCS canonical digest) — so compliance and audit records remain verifiable over multi-year migration timelines.

## Offline verification with `quantum-verify`

`quantum-verify` is a standalone, network-free, database-free binary isolated from the rest of the runtime. Hand the exported evidence pack and your organization's public keys to an auditor or customer reviewer:

```bash
quantum-verify verify ./evidence-pack.json --public-key ./public_key.json
```

Both signatures are required by default, every claim preserves its explicit evidence level (`observed`, `tested`, `declared`, `inferred`, `unknown`), and packs support hostname/path redaction when sharing externally.
