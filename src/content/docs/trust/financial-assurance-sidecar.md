---
title: "Financial Assurance Sidecar"
description: "Self-hosted, single-binary middleware for regulated AI and SOC tools: residency pinning, U.S. and India PII masking, multi-upstream MCP guards, zero-LLM citation verification, regulatory clocks, and offline-verifiable WORM evidence packs."
---

**A self-hosted, single-binary middleware layer that sits at the two deterministic boundaries outside the LLM — underneath custom Bedrock, Vertex, or Azure agents, SIEM MCP servers, and SOAR platforms.**

It runs completely inside your own VPC or Kubernetes cluster with zero third-party Go dependencies and sends zero customer data to Geometer. Both **U.S. BFSI (`--profile us-bfsi`)** and **India RBI / DPDP / CERT-In (`--profile india-rbi`)** profiles ship in the same binary.

> **What this does not protect**
> - **Traffic that bypasses the sidecar.** Enforce VPC egress routes or Kubernetes `NetworkPolicy` rules so agent pods can reach LLM endpoints and read-only replicas only through the sidecar.
> - **Closed SaaS-internal AI loops.** Walled-garden AI features that run entirely inside a third-party SaaS vendor's cloud cannot be intercepted internally; the sidecar governs data entering the agent (Boundary A) and verdicts entering your SOAR (Boundary B).
> - **Pattern-based masking is not encryption.** Masking hides detected identifiers and secrets; anything not matched by a detector or custom rule passes as written.
> - **Plain counts, not certification.** Every audit report, replay summary, and evidence pack reports exact counts and explicit untested limits. It is not legal advice or regulatory certification.

## Two hard boundaries outside the LLM {#boundaries}

| Boundary | Where it sits | What it enforces deterministically |
|---|---|---|
| **Boundary A: Inbound Data & Governed Financial Tool Plane** | Between your databases, audit replicas, SIEM mirrors, and the AI agent | Residency & 4th-party route guard (`us-bfsi` / `india-rbi` pinning, blocks prohibited public/cross-border hosts and `global.*` profiles), linear-time `O(n)` PII & secret masking, 90-day Cross-Epoch HMAC correlation, per-case `AES-256-GCM` crypto-shredding, multi-upstream MCP routing, `tenant_id` header binding, SQL DDL/DML & restricted-column blocklists, hard query timeouts, deterministic response truncation, and an immutable per-`case_id` Tool-Execution Ledger. |
| **Boundary B: Outbound Verification, SOAR Gate & WORM Evidence** | Between the AI agent and ServiceNow, Splunk SOAR, Cortex XSOAR, or PagerDuty | Zero-LLM 4-state citation & financial-math verification coupled directly to Boundary A's ledger (`verified_exact`, `inferred`, `unsupported`, `not_in_corpus`, `math_mismatch`, `period_mismatch`), 7-state honest outcome verdicts (`inconclusive_missing_telemetry` whenever a required source times out), Severity-Floor Auto-Close Lock, decoupled regulatory escalation clocks, neutral one-way `FINANCIAL_CRIMES_REFERRAL` SAR/STR airlock, SOAR webhook formatting, and Ed25519-signed WORM bundles with plain-text `SHA256SUMS.txt`. |

## Built-in U.S. and India detectors {#detectors}

All detectors run in linear time (`O(n)` RE2) with checksum verification where defined. Zero raw values are written to logs or receipts.

| Type | Placeholder / Token | Validation & scope |
|---|---|---|
| **U.S. SSN** | `[SSN_1]` or Epoch-HMAC | Requires separator and valid SSA area, group, and serial blocks |
| **U.S. ABA Routing Number** | `[ABA_1]` or Epoch-HMAC | Context-anchored 9-digit routing number validated with the ABA mod-10 checksum |
| **Payment Card & IBAN** | `[CARD_1]`, `[IBAN_1]` | Luhn checksum (13–19 digits) and ISO 13616 mod-97 checksum |
| **India Aadhaar** | `[AADHAAR_1]` or Epoch-HMAC | 12-digit Verhoeff checksum across ASCII and 9 Indian Unicode digit scripts (Devanagari, Bengali, Gurmukhi, Gujarati, Oriya, Tamil, Telugu, Kannada, Malayalam) |
| **India PAN, GSTIN & UPI** | `[PAN_1]`, `[GSTIN_1]`, `[UPI_1]` | Statutory PAN 4th-character entity type, official GSTIN mod-36 checksum, and known NPCI / PSP UPI handles |
| **Phone & Email** | `[PHONE_1]`, `[EMAIL_1]` | E.164, U.S., and Indian phone formats plus dotted-domain emails |
| **Credentials & Keys** | `[SECRET_1]` | PEM private keys, JWTs, AWS access keys, provider API keys, GitHub tokens, and high-entropy `Bearer` tokens |
| **Custom patterns & terms** | `[YOURTYPE_1]` | Operator-defined RE2 patterns (internal account IDs, FIX tags, wire memos) and `also_mask_terms` |

When `epoch_hmac` and `crypto_shredding` are enabled, the sidecar maintains a tenant-scoped dual-epoch equivalence index across 90-day HMAC key rotations and seals per-case token maps under per-case `AES-256-GCM` keys. Calling `POST /v1/vault/shred` zeroes the case key in memory (`clear`) and clears the case ledger, rendering archived ciphertext unrecoverable without rewriting WORM logs.

## Jurisdiction profiles and escalation clocks {#profiles}

| Profile & Entity Type | Residency & Route Pinning | Regulatory Escalation Clocks | Statutory Secrecy Airlock |
|---|---|---|---|
| **`us-bfsi` (`vendor`)** | AWS Bedrock `us.*`, GCP Vertex US, Azure US Data Zone; blocks `global.*` and prohibited public/PRC hosts | 4-hour Bank Service Provider Disruption (`12 CFR 53.4`), 72-hour SEC Reg S-P / Client DPA Breach Notice | Neutral `FINANCIAL_CRIMES_REFERRAL` code; scrubs `SAR` / `FinCEN` / `Suspicious Activity Report` phrases |
| **`us-bfsi` (`bank`)** | Same U.S.-pinned private endpoints with `<24h` failover | Decoupled Immediate GLBA Customer-Information Breach Notice, 36-hour Federal Notification Incident (`12 CFR 53.3`), 72-hour NYDFS (`23 NYCRR § 500.17`) | Same one-way `FINANCIAL_CRIMES_REFERRAL` airlock; blocks `sar_narrative` / `fincen_sar` columns at Boundary A |
| **`us-bfsi` (`brokerage`)** | Same U.S.-pinned private endpoints with `<24h` failover | 30-day SEC Reg S-P Customer Notice (`17 CFR § 248.30`), FINRA Rule 4530 / Reg SCI Screening, 72-hour NYDFS (`23 NYCRR § 500.17`) | Blocks `cat_cais_raw` and `sar_narrative` columns at Boundary A |
| **`india-rbi`** | AWS Mumbai (`ap-south-1`), Hyderabad (`ap-south-2`), GCP `asia-south1/2`, Azure `centralindia` / `southindia`; blocks `global.*`, `us.*`, and `eu.*` | 6-hour CERT-In Cyber Incident Clock, 6-hour RBI CSITE / Bank-Vendor Clock, India DPDP Act 2023 § 8(6) Breach Notice | Neutral `FINANCIAL_CRIMES_REFERRAL` code; scrubs India PMLA `FIU-IND STR` phrases; blocks `fiu_str_narrative`, `raw_aadhaar`, `ekyc_pid` |

## Live HTTP endpoints {#endpoints}

Run the sidecar inside your VPC (`geometer-trust-sidecar serve --config sidecar.json`) or deploy it with the included Kubernetes Helm chart (non-root `65532:65532`, read-only root filesystem, strict egress `NetworkPolicy`):

- `POST /v1/llm/*` — Wall 1 residency pinning + failover, Wall 2 pre-LLM PII and secret masking.
- `POST /v1/mcp` — Multi-upstream MCP JSON-RPC guard (route Sentinel MCP, Google SecOps remote MCP, and read-only audit replicas behind one policy plane), `tenant_id` header binding, SQL/column blocklist, hard query timeout, deterministic truncation, pre-storage masking, and automatic per-`case_id` Tool-Execution Ledger recording (`X-Geometer-Case-ID`).
- `POST /v1/verify` — Zero-LLM 4-state citation & financial arithmetic check coupled directly to Boundary A's ledger (`use_case_ledger: true`).
- `POST /v1/soar/gate` — Coupled verification + Severity-Floor Auto-Close Lock (blocks `close` / `auto_close` / `dismiss` on High/Critical alerts, timed-out sources, truncated evidence, or failed citations) + jurisdiction clocks + WORM bundle emission (`disposition.json`, Ed25519 `receipt.json`, `SHA256SUMS.txt`) + webhook forwarding to **ServiceNow**, **Splunk SOAR**, **Cortex XSOAR**, or **PagerDuty**.
- `POST /v1/alert/route` — Standalone regulatory SLA clock router and SAR/STR airlock.
- `POST /v1/vault/shred` — Per-case `AES-256-GCM` key zeroization and case ledger clearing.
- `GET /v1/case/ledger` and `GET /v1/receipts` — Tenant-scoped metadata-only ledger and hash-chained Ed25519 receipts.

## Offline evaluation before touching production {#offline}

You can evaluate the sidecar against exported staging logs or historical alert snapshots **before opening a VPC or database replica change ticket**:

```bash
# 1. 15-minute read-only audit on staging logs + repo -> JSON, HTML, PDF, and signed TPRM ZIP
geometer-trust-sidecar audit --profile us-bfsi --logs staging-logs.jsonl --repo ./app --out-dir ./out

# 2. Verify the signed TPRM Evidence Pack completely offline (or run sha256sum -c SHA256SUMS.txt)
geometer-trust-sidecar verify ./out/tprm-evidence-pack.zip

# 3. Run the 12-scenario hostile-LLM & prompt-injection CI gate
geometer-trust-sidecar redteam --profile us-bfsi
geometer-trust-sidecar redteam --profile india-rbi

# 4. Run offline snapshot replay & blind scoring over exported SOC cases
geometer-trust-sidecar replay --profile us-bfsi --entity-type bank --cases exported-cases.jsonl --out replay-report.json
```

## Reference architectures & enterprise access {#enterprise}

The Financial Assurance Sidecar is delivered as a private self-hosted enterprise binary and Helm chart, optionally paired with a fixed-scope integration engagement (custom regex patterns and CDE placement, DBA-approved read-only MCP RPCs, 2-week offline snapshot replay, and legal/CCO clock configuration).

Detailed **U.S. Bank** and **U.S. Brokerage** Infosec AI Reference Architectures (v3.0) are available as contact-gated enterprise collateral. Write to [hello@geometer.dev](mailto:hello@geometer.dev?subject=Geometer%20Trust%3A%20Financial%20Assurance%20Sidecar%20%26%20Reference%20Architecture) with your deployment jurisdiction (`us-bfsi` or `india-rbi`), existing SOC/SOAR stack, and review requirements.
