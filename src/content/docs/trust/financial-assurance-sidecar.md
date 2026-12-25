---
title: "Financial Assurance Sidecar"
description: "For banks and security teams. A program in your own network that checks what goes into an AI and what comes out of it."
---

Banks and security teams use AI to read alerts and to write reports. Two moments matter there.

- **Before the AI reads something.** This program hides names, numbers and secrets, and keeps the data in the country that you chose.
- **After the AI answers.** It compares each statement with its source before the answer reaches your other systems.

It runs inside your own network and sends no customer data to Geometer.

<details>
<summary>In technical terms</summary>

It is a single program that stands at two fixed checkpoints outside the AI model, underneath custom Bedrock, Vertex or Azure agents, SIEM MCP servers and SOAR platforms. It uses no third-party Go packages. The profiles for **U.S. BFSI (`--profile us-bfsi`)** and **India RBI / DPDP / CERT-In (`--profile india-rbi`)** are in the same binary.

</details>

> **What this does not protect**
> - **Traffic that goes around the program.** You must set your network rules (VPC egress routes or Kubernetes `NetworkPolicy`) so that agent pods can reach AI models and read-only database copies only through it.
> - **AI inside another company's product.** An AI feature that runs entirely inside a software vendor's own cloud cannot be intercepted inside it. This program controls only the data that goes into the agent (Boundary A) and the verdicts that go into your SOAR, the system that acts on security alerts (Boundary B).
> - **Hiding by pattern is not encryption.** It hides the identifiers and secrets that it detects. Anything that no detector or rule of yours matches passes as written.
> - **Counts only, not a regulator's approval.** Every audit report, replay summary and evidence pack gives exact counts and says what was not tested. It is not legal advice or regulatory certification.

## The two checkpoints {#boundaries}

The program checks at two places, and neither relies on the AI model to judge. The first is on the way in: what the AI may see and which tools it may use. The second is on the way out: whether the answer matches the sources, and what may happen next.

| Checkpoint | Where it sits | What it enforces by fixed rules |
|---|---|---|
| **Boundary A: Inbound Data & Governed Financial Tool Plane** | Between your databases, audit replicas, SIEM mirrors, and the AI agent | Residency & 4th-party route guard (`us-bfsi` / `india-rbi` pinning, blocks prohibited public/cross-border hosts and `global.*` profiles), linear-time `O(n)` PII & secret masking, 90-day Cross-Epoch HMAC correlation, per-case `AES-256-GCM` crypto-shredding, multi-upstream MCP routing, `tenant_id` header binding, SQL DDL/DML & restricted-column blocklists, hard query timeouts, deterministic response truncation, and an immutable per-`case_id` Tool-Execution Ledger. |
| **Boundary B: Outbound Verification, SOAR Gate & WORM Evidence** | Between the AI agent and ServiceNow, Splunk SOAR, Cortex XSOAR, or PagerDuty | 4-state citation and financial-math (no LLM) verification coupled directly to Boundary A's ledger (`verified_exact`, `inferred`, `unsupported`, `not_in_corpus`, `math_mismatch`, `period_mismatch`), 7-state honest outcome verdicts (`inconclusive_missing_telemetry` whenever a required source times out), Severity-Floor Auto-Close Lock, decoupled regulatory escalation clocks, neutral one-way `FINANCIAL_CRIMES_REFERRAL` SAR/STR airlock, SOAR webhook formatting, and Ed25519-signed WORM bundles with plain-text `SHA256SUMS.txt`. |

## What it finds and hides {#detectors}

It finds personal numbers, account numbers and keys used in the United States and India, and puts a label in their place before the AI reads the text. Where a number has a built-in check digit, that is checked too. The real values are never written to logs or receipts. All detectors run in linear time (`O(n)` RE2).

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

You can also erase the labels of one case later. The stored copies of that case can then no longer be read, and you do not have to rewrite records that cannot be changed.

<details>
<summary>In technical terms</summary>

When `epoch_hmac` and `crypto_shredding` are enabled, the sidecar keeps an index for each tenant that matches the same value across two key periods (90-day HMAC key rotations), and seals each case's token map under its own `AES-256-GCM` key. Calling `POST /v1/vault/shred` zeroes the case key in memory (`clear`) and clears the case ledger, which leaves archived ciphertext unrecoverable without rewriting WORM (write once, read many) logs.

</details>

## Settings for each country and kind of firm {#profiles}

You pick a profile for your country and kind of firm. It fixes where data may go, which reporting deadlines are tracked and which words about suspected financial crime are removed.

| Profile & Entity Type | Residency & Route Pinning | Regulatory Escalation Clocks | Statutory Secrecy Airlock |
|---|---|---|---|
| **`us-bfsi` (`vendor`)** | AWS Bedrock `us.*`, GCP Vertex US, Azure US Data Zone; blocks `global.*` and prohibited public/PRC hosts | 4-hour Bank Service Provider Disruption (`12 CFR 53.4`), 72-hour SEC Reg S-P / Client DPA Breach Notice | Neutral `FINANCIAL_CRIMES_REFERRAL` code; scrubs `SAR` / `FinCEN` / `Suspicious Activity Report` phrases |
| **`us-bfsi` (`bank`)** | Same U.S.-pinned private endpoints with `<24h` failover | Decoupled Immediate GLBA Customer-Information Breach Notice, 36-hour Federal Notification Incident (`12 CFR 53.3`), 72-hour NYDFS (`23 NYCRR § 500.17`) | Same one-way `FINANCIAL_CRIMES_REFERRAL` airlock; blocks `sar_narrative` / `fincen_sar` columns at Boundary A |
| **`us-bfsi` (`brokerage`)** | Same U.S.-pinned private endpoints with `<24h` failover | 30-day SEC Reg S-P Customer Notice (`17 CFR § 248.30`), FINRA Rule 4530 / Reg SCI Screening, 72-hour NYDFS (`23 NYCRR § 500.17`) | Blocks `cat_cais_raw` and `sar_narrative` columns at Boundary A |
| **`india-rbi`** | AWS Mumbai (`ap-south-1`), Hyderabad (`ap-south-2`), GCP `asia-south1/2`, Azure `centralindia` / `southindia`; blocks `global.*`, `us.*`, and `eu.*` | 6-hour CERT-In Cyber Incident Clock, 6-hour RBI CSITE / Bank-Vendor Clock, India DPDP Act 2023 § 8(6) Breach Notice | Neutral `FINANCIAL_CRIMES_REFERRAL` code; scrubs India PMLA `FIU-IND STR` phrases; blocks `fiu_str_narrative`, `raw_aadhaar`, `ekyc_pid` |

## The web addresses it offers {#endpoints}

This part is for the engineers who connect it. Run the sidecar inside your VPC (`geometer-trust-sidecar serve --config sidecar.json`) or deploy it with the included Kubernetes Helm chart (non-root `65532:65532`, read-only root filesystem, strict egress `NetworkPolicy`):

- `POST /v1/llm/*`: Wall 1 residency pinning + failover, Wall 2 pre-LLM PII and secret masking.
- `POST /v1/mcp`: Multi-upstream MCP JSON-RPC guard (route Sentinel MCP, Google SecOps remote MCP, and read-only audit replicas behind one policy plane), `tenant_id` header binding, SQL/column blocklist, hard query timeout, deterministic truncation, pre-storage masking, and automatic per-`case_id` Tool-Execution Ledger recording (`X-Geometer-Case-ID`).
- `POST /v1/verify`: 4-state citation and financial arithmetic check, with no LLM, coupled directly to Boundary A's ledger (`use_case_ledger: true`).
- `POST /v1/soar/gate`: Coupled verification + Severity-Floor Auto-Close Lock (blocks `close` / `auto_close` / `dismiss` on High/Critical alerts, timed-out sources, truncated evidence, or failed citations) + jurisdiction clocks + WORM bundle emission (`disposition.json`, Ed25519 `receipt.json`, `SHA256SUMS.txt`) + webhook forwarding to **ServiceNow**, **Splunk SOAR**, **Cortex XSOAR**, or **PagerDuty**.
- `POST /v1/alert/route`: Standalone regulatory SLA clock router and SAR/STR airlock.
- `POST /v1/vault/shred`: Per-case `AES-256-GCM` key zeroization and case ledger clearing.
- `GET /v1/case/ledger` and `GET /v1/receipts`: Tenant-scoped metadata-only ledger and hash-chained Ed25519 receipts.

## Try it on old data before you touch production {#offline}

You can test the program on exported logs or old alerts first. You do not need to ask for a change to your network or database copies (**before opening a VPC or database replica change ticket**).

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

## How to get it {#enterprise}

You get a program and a Helm chart that you run yourself. It is private, for companies. You can also add set-up help with a fixed scope.

That help covers your own detection patterns and where the program sits next to card data (CDE), read-only database calls approved by your database administrator (MCP RPCs), a 2-week replay of old data without a network, and setting the reporting deadlines with your legal and compliance staff (CCO).

Detailed reference designs for information security teams (**U.S. Bank** and **U.S. Brokerage**, v3.0) are sent on request. Write to [hello@geometer.dev](mailto:hello@geometer.dev?subject=Geometer%20Trust%3A%20Financial%20Assurance%20Sidecar%20%26%20Reference%20Architecture) with your deployment jurisdiction (`us-bfsi` or `india-rbi`), existing SOC/SOAR stack, and review requirements.
