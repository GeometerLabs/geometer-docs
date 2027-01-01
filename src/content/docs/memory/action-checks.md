---
title: "Check the rule again before acting"
description: "A price, a limit or an approval can change while AI is still working. Memory checks it once more at the last moment."
---

An AI reads a rule, works for a minute and then acts. In that minute the rule can change. Take a support credit of $2,500. Your finance team may lower the limit, another ticket may use up what was left, or a manager may take the approval back.

Memory checks the rule, the limit and the approval once more at the last moment. If one of them changed, the action stops, and a signed record says why. Some tools cannot wait for such a check, and [this page says what happens with them](#legacy-tools-without-conditional-writes).

The check is part of [GeometerDB](/memory/geometerdb/), the open-source database under Memory. [Install it](/memory/geometerdb/#install-locally) to follow the steps below on your own computer. In your own program, [one line](#in-your-own-program) does all of them.

## Make a small example {#example}

These commands make a file with one rule and one customer. The rule says that a credit may be at most 5000. The agent `support_bot` may see this customer only.

```bash
geometerdb put policy_credit max_credit 5000 --branch billing --db credit.db
geometerdb put customer_418 remaining_credit 5000 \
  --customer customer_418 --branch billing --db credit.db
geometerdb allow support_bot --branch billing --for customer_418 --db credit.db
```

## The two steps: check, then record {#bound-prepared-actions--commit-time-safety}

Your program asks Memory before it calls the tool that acts. After the tool ran, or did not, your program tells Memory what happened.

### 1. Check before the tool runs {#1-prepare-and-bind-the-action-prepare_action--post-v1actionsprepare}

Say what you want to do, for whom, and which facts it depends on, such as the credit limit. If one of those facts is missing or the agent may not see it, Memory refuses here. The check is valid for one minute, unless you give another time with `--ttl-ms`.

```bash
geometerdb check-action --db credit.db \
  --agent support_bot --for customer_418 --branch billing \
  --action billing.issue_credit --target customer_418 \
  --ask "May I give a credit of 2500?" \
  --require policy_credit:max_credit \
  --require customer_418:remaining_credit \
  --args-json '{"amount":2500}' \
  --enforcement enforced_cas
```

The answer starts with an ID. You need it in step 3:

```text
Prepared Action ID: prep_107b2b866c8141b795aeca890173801c
```

<details>
<summary>In technical terms</summary>

The prepared action holds:

- **`prepared_action_id`**: the handle that you give back at commit time.
- **`context_receipt`**: a signed `ContextReceipt` with the exact facts returned for that agent, branch and customer.
- **`args_digest`**: the SHA-256 digest of the canonical JSON (RFC 8785) of `args`. The same arguments have to come back at commit time.
- **`acl_revision_prepared`**: the revision of the access rights at this moment.
- **`valid_until_ms`**: the end of the check, `prepared_at_ms + ttl_ms`.
- **`preconditions[]`**: one entry for each fact that the action depends on, with its `fact_digest` and its `validity_scope`.

Add `:case` to a `--require` entry, for example `policy_credit:max_credit:case`, to check the version that applied on the day of the case. Without it, the fact has to be still active at the moment of the action (`execution_time`).

With `--idempotency-key`, a retry of the same request returns the same prepared action, also when a policy changed in the meantime. The same key with a changed request fails with a conflict.

</details>

### 2. Let the tool act only if nothing changed {#2-run-the-downstream-tool-conditionally}

Some billing systems can refuse a write when the data changed in the meantime. If yours can, give it what the check returned, and say `--enforcement enforced_cas` in step 1. If it cannot, leave that option out. The record then says so.

<details>
<summary>In technical terms</summary>

Conditional writes are, for example, SQL `WHERE version = ?`, HTTP `If-Match` with ETags, or optimistic concurrency tokens. Pass the returned preconditions into that write transaction. For a tool that cannot do this, the value is `advisory_only` (the default) or `unknown`. See [Older tools](#legacy-tools-without-conditional-writes).

</details>

### 3. Write down what happened {#3-record-the-commit-atomically-by-prepared_action_id-commit_action--post-v1actionscommit}

Suppose that finance lowers the limit to 2000 just now:

```bash
geometerdb put policy_credit max_credit 2000 --branch billing --db credit.db
```

The billing tool sees the change and does not pay. Report that it stopped:

```bash
geometerdb commit-action --db credit.db \
  --id <prepared action id> \
  --outcome aborted --reason "the limit changed" \
  --out ./action_receipt.json
```

Memory checks the rule, the limit and the approval again, and signs a record with the reason:

```text
Outcome:  aborted_stale_precondition
Verdict:  ABORTED (STALE PRECONDITION): Action 'billing.issue_credit' was blocked because
          state changed between read and commit
```

When the tool did pay, report `--outcome committed --ref <number in the other system>` in the same way. If you send the same report twice, you get the same record, and not a second one.

<details>
<summary>In technical terms</summary>

The commit runs inside one database transaction, so two reports at the same moment count once. It checks, in this order: an earlier result for the same ID, the end time, the access rights, the arguments, and every precondition.

The record keeps two times apart: when the report arrived (`received_at_ms`) and when the other system acted (`executed_at_ms`). For a delayed report, add `--connector-id <id> --executed-at <unix milliseconds>`.

</details>

### 3b. Close a case that is still open {#3b-settle-awaiting_reconciliation-atomically-reconcile_action--post-v1actionsreconcile}

Sometimes the other system does not answer, and nobody knows whether it acted. Report that with `--outcome reconciling`. The case stays open, as `awaiting_reconciliation`. Look into the other system before you try again, and then close the case:

```bash
geometerdb reconcile-action --db credit.db \
  --id <prepared action id> \
  --outcome committed --ref ledger_tx_1001 \
  --out ./settled_receipt.json
```

If nothing happened there, use `--outcome aborted`.

<details>
<summary>In technical terms</summary>

This makes a new signed `ActionReceipt`. Its `supersedes_receipt_id` names the first record. Both records stay in the chain, and `explain-action` shows them together.

</details>

### 4. Look back at a disputed action {#4-reconstruct-any-disputed-action-get-v1actionsreceipt_idexplain}

A week later, a customer or an auditor asks about the credit. One command shows which rule applied, what balance the agent saw and what happened:

```bash
geometerdb explain-action --db credit.db <action receipt id>
```

## What each result means {#plain-english-terms-and-api-mapping}

| Result | What it means |
| --- | --- |
| `committed` | The tool acted, and nothing had changed. |
| `aborted_stale_precondition` | The tool did not act, because a fact changed or ran out. |
| `aborted_revoked_acl` | The tool did not act, because somebody took the permission away. |
| `aborted_expired` | The tool did not act, because the time of the check ran out. |
| `committed_unconditional_warning` | The tool acted after a passed check, but it could not check again as it wrote. |
| `awaiting_reconciliation` | The other system may have acted, or it acted after a change. A person has to look. |

## In your own program {#in-your-own-program}

In Python and TypeScript, you put the check in front of the function that acts. The library does the check, looks again just before the call, runs your function and writes the record. See [Put a check in front of a tool](/memory/geometerdb/#guard-a-tool).

In any other language, use the web addresses of `geometerdb serve`:

```bash
curl http://127.0.0.1:7432/v1/actions/check \
  -H "Authorization: Bearer $GEOMETERDB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "agent": "support_bot",
    "customer": "customer_418",
    "branch": "billing",
    "action": "billing.issue_credit",
    "targets": ["customer_418"],
    "ask": "May I give a credit of 2500?",
    "args": { "amount": 2500 },
    "rules": [
      { "arg": "amount", "op": "lte", "entity": "policy_credit", "predicate": "max_credit" },
      { "arg": "amount", "op": "lte", "entity": "customer_418", "predicate": "remaining_credit" }
    ]
  }'
```

With `rules`, GeometerDB also compares the numbers. An amount over a limit is refused with `RULE_DENIED`, and your tool never runs.

| Address | What you send | When |
| --- | --- | --- |
| `POST /v1/actions/check` | the request above | before the action |
| `POST /v1/actions/recheck` | `id` and `args` | just before your tool acts |
| `POST /v1/actions/commit` | `id`, `outcome`, `ref` and `args` | after the action |
| `POST /v1/actions/reconcile` | `id`, `outcome` and `ref` | when an open case is clear |
| `GET /v1/actions/{receipt_id}` | nothing | to look back |

## The same check for an AI assistant {#mcp-tools-geometer_prepare_action-and-geometer_commit_action}

An AI assistant connected through MCP can ask for the check itself. It gets no more rights than you gave it:

```bash
geometerdb mcp --db credit.db --agent support_bot
```

The assistant can search, ask for a check and suggest a change. It cannot change an official fact or give itself more access.

<details>
<summary>In technical terms</summary>

The server runs over stdio and binds every call to the identity in `--agent`. The profile `--admin` adds tools that write official facts, grant access and erase data. Keep it for people and programs that you trust.

</details>

## Older tools that cannot check again as they write {#legacy-tools-without-conditional-writes}

Many billing and ticket tools cannot refuse a write when the data changed. Memory still does its own checks, but it cannot stop a change that happens in the last moment. It says so in the record, as `committed_unconditional_warning`.

<details>
<summary>In technical terms</summary>

- If the enforcement is `advisory_only` or `unknown`, the result is `committed_unconditional_warning`, also when all checks passed.
- The offline verifier refuses a record that says `committed` with an enforcement other than `enforced_cas`, and the other way round.
- The report of the verifier names what it cannot rule out: a change in the other system between the check and the write.

</details>

## Check the record, and what it cannot show {#offline-actionreceipt-verification-and-honest-boundaries}

The record of an action is called an `ActionReceipt`. You can check it on your own computer, without a network:

```bash
geometerdb verify ./action_receipt.json
```

Add `--pubkey <your public key>` to check that your own database signed it. `geometerdb status` shows that key.

<details>
<summary>What the checker looks at</summary>

An `ActionReceipt` (`kind = "action_receipt"`, schema `geometer-memory-attest/1`) is canonical JSON (RFC 8785), signed with `Ed25519`. The checker looks at:

- the signature, and the public key when you give one
- the digests of the `ContextReceipt`, the snapshot and the record before it
- the order of the access-right revisions and of the times
- whether the result fits the enforcement of the other system
- with `--context <file>`, the exact match with the `ContextReceipt` of step 1

</details>

### What a signed record does not show {#receipt-honesty-boundaries}

A signed record shows what Memory gave out or wrote down. It does **not** show:

- what else the AI read, outside Memory
- that no record is missing, or that the signing key was not withdrawn later
- that the other system refused a late change, when that system cannot do so (`advisory_only` or `unknown`)
- that old backups, made before a deletion, were erased too

## How an agent suggests a change {#task-scoped-proposed-agent-writes-post-v1tasks-and-merge}

An agent may learn something new, such as a promise that support made in a ticket. It cannot write that into your official facts. It sends a suggestion with its source:

```bash
geometerdb propose --db credit.db --as support_bot --for customer_418 \
  --branch billing --source "ticket 8841" \
  customer_418 promised_credit 500
```

The suggestion becomes a note, and not an official fact. With `--official`, it waits for a person's approval. You see what is waiting in the Studio page of `geometerdb serve`, under **Quarantine**.

When you delete a customer, suggestions about that customer are deleted too.

<details>
<summary>In technical terms: several suggestions in one task</summary>

`geometerdb task open`, `task propose` and `task merge` collect suggestions in a task and merge them in one transaction. The merge checks the access rights, the facts that a suggestion refers to, and conflicts with official facts:

| Result of a merge | When |
| --- | --- |
| `rejected_revoked` | The access rights changed after the task was opened. |
| `rejected_stale` | A fact that the suggestion refers to has changed. |
| `quarantined` | The suggestion touches an official fact or has no source. A person decides. |
| `accepted` | It is a new note with a source and without a conflict. |

</details>

## Related docs {#related-docs}

- [GeometerDB](/memory/geometerdb/): install it, put a check in front of a tool, and see measured read speeds.
- [Who may read and write](/memory/write-guard/): the four kinds of facts, and who may replace what.
- [Check a signed record](/memory/verify/): the checker for records of answers and deletions.
