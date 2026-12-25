---
title: "What Memory keeps, and what it does not"
description: "The data that belongs in Memory, and eight kinds that belong somewhere else."
---

AI projects go wrong when one store has to hold everything. Memory is made for the facts, rules and past results that your AI has to remember. It does not replace your main database, your data warehouse or your file storage. This page shows what belongs where, so that you can decide before you load anything.

## 1. What Memory keeps well {#1-what-geometer-memory-keeps-well}

### Your company’s own trees and rulebooks {#your-companys-own-trees-and-rulebooks}

Lists with levels, such as departments, reporting lines, permission trees, product categories, tax codes, and chapters of a policy or a law. A rule or permission on a higher level counts for every item under it, without guessing. A discount floor on *Electronics* or an access rule on *India Retail* are examples. See [Use your company’s own structure](/memory/taxonomy/).

### Business facts that change over time {#business-facts-that-change-over-time}

Customer tiers, contract terms, credit holds, approved suppliers and policy periods. Each is stored with the dates when it applied in the business, and with the date when it was recorded. You can ask what is true today. You can also ask what was in force at 2.03 pm last Tuesday, when an agent handled an order.

### Facts taken from documents, tickets and chats {#facts-pulled-from-documents-tickets-and-chats-kept-separate-from-database-truth}

These are kept apart from the records of your database. So a customer’s message cannot quietly replace a price or a contract term.

<details>
<summary>In technical terms</summary>

Statements are pulled out of text-layer PDFs, Word files, web pages, Markdown, JSON, support tickets and emails. Each is tied to the exact file fingerprint and page or line span it came from. Claims from a chat or an uploaded file stay in a separate lane from records synced out of your database. See [Who may read and write](/memory/write-guard/).

</details>

### What your agents already tried, and what happened {#what-your-agents-already-tried-and-what-happened}

A list that only grows. It holds the actions an agent tried, which ones worked, which ones failed, and which ones a person or a limit refused. The next time, the agent sees what already failed and does not repeat it.

### User preferences and working notes {#user-preferences-and-working-notes}

A language choice, a delivery instruction, or a short note that an agent writes for itself. These have limits on size and age and pass safety checks. They are never mixed into company rules.

## 2. Eight kinds of data that belong somewhere else {#2-eight-kinds-of-data-and-workloads-geometer-memory-does-not-handle--and-why}

Memory does not handle these. Each part says why, and what to use.

### 1. Streams of sensor readings and server logs {#1-high-frequency-time-series-iot-sensor-streams-and-raw-server-logs}

- **Examples:** Stock-market price feeds, machine or temperature readings many times a second, Prometheus and APM metrics, raw clickstreams, or nginx access logs at 100,000 events a second.
- **Why not:** Every write to Memory also stores dates, history, a fingerprint, a key for the person, and links and search entries. A flood of numbers makes snapshots huge and fills the links with meaningless items. It still cannot work out an average (`AVG`), a `p99` or a Fourier transform over a time window.
- **What to do:** Keep the raw streams in ClickHouse, TimescaleDB or Kafka. Write into Memory only what is worth remembering, with a query link back to the raw data. An example is *"Chiller 4 ran above its thermal ceiling from 14.02 to 14.19"*.

### 2. Totals and averages over millions of rows {#2-totals-averages-and-bi-math-across-millions-of-table-rows}

- **Example:** *"What was our Q3 gross margin variance by postcode across 200 million invoice lines?"*
- **Why not:** Memory brings back a limited set of rules, facts and past events for an agent to read. It cannot add up or group millions of rows. An AI that adds up pieces of text gets the sums wrong.
- **What to do:** Run totals and joins in SQL, DuckDB, Snowflake or BigQuery. Keep in Memory what your measures mean, what your tables mean, your category tree and your exception rules. Then the agent can write a correct SQL query.

### 3. Live stock counts and balance locks {#3-fast-moving-live-stock-counters-and-real-time-balance-locks}

- **Examples:** A flash-sale stock count that drops 1,000 times a second on one item, or a lock on a bank or wallet balance while money is taken (`SELECT ... FOR UPDATE`).
- **Why not:** Memory holds context and records for checking. It is not the ledger that moves your money. A one-second delay in copying is fine for a customer’s contract tier or return window. It is wrong for a stock or balance lock, where the same money or item must never be spent twice.
- **What to do:** Keep the row locks in PostgreSQL, MySQL, your ERP or your checkout service. Copy into Memory the facts that change slowly, such as credit limits, account status and agreed terms.

### 4. Audio, video, drawings, scans and formula spreadsheets {#4-raw-audio-video-cad-drawings-medical-scans-and-live-formula-spreadsheets-without-an-upstream-reader}

- **Examples:** `.mp4` or `.wav` call recordings, `.dwg` CAD drawings, `DICOM` medical images, handwritten scans without OCR, or `.xlsx` financial models with several tabs, live formulas and macros.
- **Why not:** Memory reads plain text, JSON, Markdown, HTML, Word (`.docx`) and PDFs that have a text layer. It has no speech-to-text, no CAD engine, no reader for charts in images and no spreadsheet calculator.
- **What to do:** Keep the raw files in S3, Google Cloud Storage or local object storage. First turn them into text or facts with another tool, such as Whisper for speech, OCR or a spreadsheet parser. Then save that in Memory with the original file’s `SHA-256` fingerprint and the time or page range.

### 5. Networks with loops, and very large fraud-ring searches {#5-cyclic-networks-forced-into-the-taxonomy-tree-or-billion-edge-fraud-ring-scans}

- **Examples:** A network of payments between people, a web of who referred whom, or a workflow that loops back, fed into `geometer-memory taxonomy compile`. Or a search for fraud rings across a billion payments.
- **Why not:** The tree builder needs a real tree, with one top and parents above children, such as departments or product categories. Only then do rules pass down exactly. Its `no_cycles` check refuses loops on purpose.
- **What to do:** Put real hierarchies into [your company’s own structure](/memory/taxonomy/). Put other links into the associative link layer of Memory, for example "Ticket A mentions Vendor X" or "Customer A referred Customer B". It follows several links in a row and needs no tree. For searches across a whole billion-edge network, keep a graph analytics engine.

### 6. Source code that changes all the time {#6-live-source-code-changing-every-minute-across-developer-git-branches}

- **Example:** Indexing every function and variable across fifty git branches that change every minute, to feed editor autocomplete.
- **Why not:** Code changes too fast. Tools that work on the code itself (`ripgrep`, language servers, `tree-sitter`) are better at finding live code than a memory index.
- **What to do:** Use Git, LSP and code search for source files. Use Memory for architecture decisions, which team owns which service, API contracts and what happened in past incidents, so that coding and operations agents follow your rules.

### 7. Passwords, keys and card numbers (refused on purpose) {#7-passwords-private-keys-api-tokens-and-raw-payment-card-numbers-refused-on-purpose}

- **Examples:** PEM private keys, database passwords, API tokens, session cookies, raw 16-digit card numbers and CVVs.
- **Why Memory refuses them:** A memory that AI can search must not also be a store for secrets. A secret there could appear in an agent’s answer that is shared. Memory screens every write and refuses keys, tokens and card numbers (`secret_refused`).
- **What to do:** Keep secrets in AWS or GCP KMS, HashiCorp Vault or your operating system’s keychain. Keep card numbers with your payment gateway.

### 8. Two things to plan before you load data {#8-two-governance-rules-you-must-plan-for-before-loading-data}

#### Details with no name tag cannot be deleted later {#untagged-personal-details-cannot-be-wiped-per-person-later}

A customer can ask to be forgotten under India’s DPDP Act or Europe’s GDPR. Then `geometer-memory forget` destroys that person’s own key, clears every index and signs a record of the deletion (see [Delete a person’s data](/memory/erasure/)). This works because the person’s records were tagged with their `subject_id` when they were saved.

If you load one long text with the details of 500 customers, with no `subject_id` and without hiding names and numbers first, one person cannot be removed from it later.

#### A pile of documents does not make your company tree {#50000-loose-pdfs-with-zero-starter-tree-will-not-auto-invent-your-companys-hierarchy}

Do not expect 50,000 loose PDFs to give you your company’s levels. When an AI guesses a tree from text alone, it puts branches in the wrong place. If you want permissions and rules to pass down, bring a starting tree, even with only 20 to 50 top-level departments, product groups or policy chapters.

Without one you still get full document search, recall over several links, write checks and signed records. You do not get rules that pass down a tree until a person approves branches from the waiting list.

## 3. Where each kind of data goes {#3-quick-routing-table-for-your-architecture-review}

| Data or question | Where the main data lives | What Memory holds |
| --- | --- | --- |
| Org charts, permissions, product trees, policy rulebooks | **Geometer Memory (`taxonomy`)** | The compiled tree and the rules that pass down |
| Customer tiers, contract periods, ticket facts, past agent results | **Geometer Memory (`world` / `experience` / `opinion`)** | Dated facts, source file fingerprints, differences that need a person's review, and receipts |
| High-speed sensor readings, market feeds, server logs | ClickHouse / TimescaleDB / Kafka | Crossed limits and notable events, with a link to the raw data |
| `SUM` / `GROUP BY` across millions of rows | Postgres / DuckDB / Snowflake / BigQuery | What measures and tables mean, and who may query which branch |
| Flash-sale stock locks and live wallet balances | Postgres / MySQL / ERP row locks | Credit limits, account standing and return rules |
| Raw audio, video, CAD drawings, scans, formula sheets | S3 / GCS / object storage | Transcripts or facts made by another tool, and the original file’s `SHA-256` |
| Peer-to-peer networks or hierarchies | Associative links (or graph analytics at billion-edge scale) | Links between items kept next to the tree, never forced inside it |
| Live source code on many branches | Git, `ripgrep`, LSP, `tree-sitter` | Architecture decisions, who owns which service, API rules and incident history |
| Secrets, private keys and card numbers | KMS / Vault / payment gateway | *Refused when written, on purpose (`secret_refused`)* |
