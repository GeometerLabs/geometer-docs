---
title: "What Memory keeps, and what it does not"
description: "The five kinds of data Geometer Memory keeps well, eight data and workload boundaries with technical reasons, two pre-load governance rules, and a stack routing table."
---

AI projects go wrong when one store is asked to hold everything. Geometer Memory is built for the facts, rules, trees, and past outcomes your agents need to remember — not to replace your transactional database, your data warehouse, or your file storage. Stating all eight boundaries on day one stops your team from using a memory layer as a data lake, and shows how each piece of your stack connects.

## 1. What Geometer Memory keeps well

### Your company's own trees and rulebooks

Departments, reporting lines, permission trees, product categories, tax codes, and policy or statute chapters. When a rule or permission is set on a parent branch — such as a discount floor on *Electronics* or an access rule on *India Retail* — every item under that branch inherits it automatically, without guessing. See [Enterprise Taxonomy Compiler](/memory/taxonomy/).

### Business facts that change over time

Customer tiers, contract terms, credit holds, approved suppliers, and policy windows — each stored with the dates it applied in the business and when it was recorded. You can ask what is true today, or replay what was in force at 2.03 pm last Tuesday when an agent handled an order.

### Facts pulled from documents, tickets, and chats (kept separate from database truth)

Statements pulled out of text-layer PDFs, Word files, web pages, Markdown, JSON, support tickets, and emails — each tied to the exact file fingerprint and page or line span it came from. Claims from a chat or an uploaded file stay in a separate lane from records synced out of your database, so a customer message cannot quietly overwrite a price or a contract term. See [Write & Read Guard](/memory/write-guard/).

### What your agents already tried, and what happened

An append-only log of actions an agent attempted, which ones succeeded, which ones failed, and which ones a person or a limit refused. In the next session, the agent sees what already failed instead of repeating the mistake.

### User preferences and working notes

Language choices, delivery instructions, and short session notes an agent writes for itself — held inside size, expiry, and safety checks, and never mixed into company rules.

## 2. Eight kinds of data and workloads Geometer Memory does not handle — and why

### 1. High-frequency time-series, IoT sensor streams, and raw server logs

- **Examples** — Stock-market tick feeds, sub-second temperature or machine readings, Prometheus and APM metrics, raw clickstreams, or nginx access logs running at 100,000 events a second.
- **Why Geometer Memory does not handle it** — Every memory write tracks valid dates, transaction history, cryptographic fingerprints, per-person encryption keys, and multi-hop link and search indexes. Flooding that ledger with raw numeric ticks bloats snapshots, crowds link walks with meaningless number nodes, and still cannot compute rolling window math such as `AVG`, `p99`, or Fourier transforms.
- **How to connect your stack instead** — Keep raw streams in **ClickHouse, TimescaleDB, or Kafka**. Write only the state changes, threshold breaches, or anomalies worth remembering — such as *"Chiller 4 ran above its thermal ceiling from 14.02 to 14.19"* — into Geometer Memory with a query link back to the raw series.

### 2. Totals, averages, and BI math across millions of table rows

- **Examples** — *"What was our Q3 gross margin variance by postcode across 200 million invoice lines?"*
- **Why Geometer Memory does not handle it** — Memory search and multi-hop link walks pull back a bounded set of relevant rules, entities, facts, and past episodes for an agent to read. They cannot sum or group millions of rows, and asking an AI model to add up retrieved text chunks produces wrong arithmetic.
- **How to connect your stack instead** — Run exact totals and joins in **SQL, DuckDB, Snowflake, or BigQuery**. Store your **metric definitions, table meanings, company category tree, and exception rules** in Geometer Memory so the agent writes a valid SQL query against the right columns.

### 3. Fast-moving live stock counters and real-time balance locks

- **Examples** — Flash-sale inventory counters dropping 1,000 times a second on one item, or live bank and wallet debit locks (`SELECT ... FOR UPDATE`).
- **Why Geometer Memory does not handle it** — Geometer Memory is a governed context and audit layer, not your primary settlement ledger. A one-second sync gap is fine for knowing a customer's contract tier or return window, and wrong for atomic balance or stock locks where double-spending must be impossible.
- **How to connect your stack instead** — Keep atomic row locks in **PostgreSQL, MySQL, your ERP, or your checkout service**. Sync slower-changing reference facts — credit limits, account status, agreed terms — into Geometer Memory.

### 4. Raw audio, video, CAD drawings, medical scans, and live formula spreadsheets (without an upstream reader)

- **Examples** — Raw `.mp4` or `.wav` call recordings, `.dwg` CAD blueprints, `DICOM` medical images, un-OCRed handwritten scans, or multi-tab `.xlsx` financial models driven by live formulas and macros.
- **Why Geometer Memory does not handle it** — Geometer Memory directly reads plain text, JSON, Markdown, HTML, Word (`.docx`), and text-layer PDFs. It does not bundle speech-to-text models, CAD geometry engines, vision chart readers, or spreadsheet formula evaluators inside the memory server.
- **How to connect your stack instead** — Keep raw files in **S3, Google Cloud Storage, or local object storage**. Run transcription (such as Whisper), OCR, vision extraction, or a spreadsheet parser upstream first, then save the extracted transcripts or structured facts in Geometer Memory alongside the original file's `SHA-256` fingerprint and timestamp or page range.

### 5. Cyclic networks forced into the taxonomy tree (or billion-edge fraud-ring scans)

- **Examples** — Feeding a peer-to-peer payment graph, a social referral mesh, or a looping workflow state machine into `geometer-memory taxonomy compile` — or running whole-network fraud-ring clustering across a billion payment edges.
- **Why Geometer Memory does not handle it** — The **Enterprise Taxonomy Compiler** mathematically requires a rooted hierarchy (a parent-to-child tree such as departments, permissions, SKU categories, or legal chapters) so rule and permission inheritance stay exact. Its `no_cycles` check rejects loops on purpose, and non-hierarchical meshes distort tree geometry.
- **How to connect your stack instead** — Put **true hierarchies** into the [Taxonomy compiler](/memory/taxonomy/), and put **many-to-many or peer-to-peer links** (Ticket A mentions Vendor X, Customer A referred Customer B) into Geometer Memory's **associative link layer**, which walks multi-hop connections safely without needing a tree. For billion-edge community detection or routing algorithms across an entire network, keep a dedicated graph analytics engine.

### 6. Live source code changing every minute across developer git branches

- **Examples** — Indexing every function and variable across fifty active git branches changing every minute to power editor autocomplete.
- **Why Geometer Memory does not handle it** — Live code syntax changes constantly across branches and commits, and direct syntax and text tools over the git tree (`ripgrep`, language servers, and `tree-sitter`) beat semantic memory indexes for live code lookup.
- **How to connect your stack instead** — Use **Git, LSP, and code search** for live source files. Use Geometer Memory for **architecture decisions, which team owns which service, API contracts, and past incident outcomes** so coding and ops agents follow your engineering rules.

### 7. Passwords, private keys, API tokens, and raw payment card numbers (refused on purpose)

- **Examples** — PEM private keys, database passwords, API tokens, session cookies, and raw 16-digit card numbers or CVVs.
- **Why Geometer Memory refuses it** — Agent memory must never double as a credential vault. Storing live secrets or raw card numbers inside any searchable memory creates unnecessary exposure if an agent output is shared. Geometer Memory screens incoming writes and refuses raw keys, tokens, and card numbers at the door (`secret_refused`).
- **How to connect your stack instead** — Keep credentials in **AWS/GCP KMS, HashiCorp Vault, or your OS keychain**, and keep card numbers inside your **payment gateway**.

### 8. Two governance rules you must plan for before loading data

#### Untagged personal details cannot be wiped per person later

When a customer asks to be forgotten under India's DPDP Act or Europe's GDPR, `geometer-memory forget` destroys that person's unique encryption key, clears every index, and signs a deletion receipt (see [Verifiable right to erasure](/memory/erasure/)). That works because records and episodes were tagged with that person's `subject_id` when saved. If you dump unlabelled bulk text holding 500 customers' personal details with no `subject_id` (and without masking names and numbers first), no system can cryptographically shred one person out of the shared paragraph later.

#### 50,000 loose PDFs with zero starter tree will not auto-invent your company's hierarchy

Asking an AI to invent a clean hierarchy from raw text alone causes guessed trees to drift and place branches in the wrong spot. If you want permissions and rules to inherit down branches, bring at least a **starter tree** (even 20 to 50 top-level departments, product groups, or policy chapters). Without a starter tree, Geometer Memory still gives you full document search, multi-hop link recall, write guards, and signed receipts — simply without tree inheritance until a person approves branches from quarantine.

## 3. Quick routing table for your architecture review

| Data or question | Where primary data lives | What Geometer Memory holds |
| --- | --- | --- |
| Org charts, permissions, product trees, policy rulebooks | **Geometer Memory (`taxonomy`)** | The compiled tree and inherited branch rules |
| Customer tiers, contract windows, ticket facts, past agent outcomes | **Geometer Memory (`world` / `experience` / `opinion`)** | Dated facts, source file fingerprints, quarantine diffs, and receipts |
| High-speed sensor ticks, market feeds, server logs | **ClickHouse / TimescaleDB / Kafka** | Threshold breaches and notable events with a link to the raw window |
| `SUM` / `GROUP BY` across millions of rows | **Postgres / DuckDB / Snowflake / BigQuery** | Metric definitions, schema meanings, and branch query permissions |
| Flash-sale stock locks and live wallet balances | **Postgres / MySQL / ERP row locks** | Credit limits, account standing, and return rules |
| Raw audio, video, CAD blueprints, scans, formula sheets | **S3 / GCS / object storage** | Upstream transcripts or extracted facts + original file `SHA-256` |
| Peer-to-peer meshes vs. hierarchies | **Associative links** (or graph analytics at billion-edge scale) | Multi-hop entity links alongside — never forced inside — the tree |
| Live multi-branch source code | **Git + `ripgrep` / LSP / `tree-sitter`** | Architecture decisions, service ownership tree, API rules, and incident history |
| Secrets, private keys, and card PANs | **KMS / Vault / payment gateway** | *Refused at intake by design (`secret_refused`)* |
