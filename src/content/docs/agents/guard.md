---
title: "Guard, the check before an action"
description: "Guard stands between your agent and its tools. It blocks actions that break a rule, holds large ones for approval, and writes down every decision."
---

Guard sits between your agents and the tools they call, such as a payment service. It checks each call against your rules before the call is sent, and holds a call that needs approval until someone approves or declines it.

## What Guard is {#what}

Guard is a separate program, `geo-guard`, that runs on your computer. Guard keeps running after the command that started it ends. Your agents send their tool calls to Guard instead of straight to the tool, and Guard passes each call on to the real tool. Before it does, it checks the call against the rules you have reviewed.

:::tip[Watch first, then block]
Guard is for production. Start with Guard watching, read what it would have blocked, then switch it to blocking. Guard protects only the calls that go through it. See [what has and has not been tested](/agents/alpha-limits/#guard).
:::

## Watching first, then blocking {#modes}

Guard has two modes, and it starts in the first.

- **Watching.** When you set Guard up, it only watches. Every call to the tools it knows still goes through, and Guard writes down what it would have blocked or held. This shows you the effect of your rules on your agent's calls before anything is refused.
- **Blocking calls.** A separate decision that you confirm yourself, after you have seen what Guard would have blocked. Guard then refuses calls that break your rules before they are sent, and holds large ones until a person approves them. If Guard cannot decide, it refuses the call unless you chose otherwise.

Geometer never switches Guard to blocking on its own. You do it with `geo guard promote --confirm-production`, and then restart Guard to apply it.

## What Guard sees {#sees}

Guard only sees calls that go through it. A call that reaches a tool another way, for example with the tool's own password, is not seen and is not blocked. New setups also refuse calls to tools that are not in your rules' list, even while watching, because Guard cannot tell what they do.

Each tool's policy states what Guard blocks before the call is sent, what needs the tool's help, and what cannot be checked before a call. `geo guard setup` lists the rules Guard cannot cover before they happen.

## Held calls and approvals {#held}

When a rule says a call needs approval, Guard holds it, and `geo guard reviews` lists it. For each held call you see what exactly was asked, which rule held it and how fresh your rules are, when the request runs out and who it is waiting for. You can then:

- **Approve** with `geo guard approve <id>`. The exact call goes through, once. Any change to it needs a new approval.
- **Deny** with `geo guard deny <id>`. The call is declined, and a retrying agent is only held again.
- **Revoke** with `geo guard revoke <id>`. An approval that has not been used yet is taken back.

Editing a call's arguments is not offered, because Guard cannot send edited arguments.

Next to each held call, Guard shows what it knows from its own record: the agent, the rule and policy version, and earlier calls for the same request (the same intent key, meaning the fields that identify it, such as an order) and how they ended. It also says what it cannot see: anything outside Guard, whether the provider already acted unless its reply said so, and anything about the customer beyond the arguments.

## Who can approve {#who}

Only people you name can approve held calls, each for the tools and amounts their role covers. Guard's own admin access never approves. When you confirm blocking calls, you become the approver for that tool. You add others with `geo guard approver-add`, and you can set the highest amount each may approve. `geo guard approvers` shows who may approve. A request goes first to the role with the lowest limit that covers it. If nobody there answers in time, it is passed on to the next role. A person removed later, or whose limit is lowered, cannot have their earlier approval used. A new person's credential is shown once, so you can give it to them. It is not kept on your computer.

## Exceptions {#exceptions}

An approver can let specific calls skip one rule for a while, for example one order's refund up to an amount, for at most seven days. Each exception names who granted it and why, and you can end it at any time. An exception never skips the refund-once check, spending limits, a stop or a changed tool.

## Stopping calls {#stop}

Two controls stop calls quickly. `geo guard kill` makes Guard refuse every new call until you run `geo guard kill --off`. `geo guard agent-stop` stops the new calls of one agent without stopping the others. Anything already sent is not undone. It is listed as still in progress until the tool answers.

You can also stop one kind of action only, for example everything that moves money. Reading and all other work goes on.

<details>
<summary>In technical terms</summary>

Name the kinds of action in `[primitives.categories]` of `guard.toml`, for example `money_movement = ["refund"]`. `POST /admin/categories/revoke` switches one off, and `GET /admin/categories` shows the state of each. A call of a stopped kind is blocked, or it goes to the fallback that you set.

</details>

## More rules for larger set-ups {#primitives}

These rules are optional. They help when one agent gives work to other agents, or when your data changes often.

| Rule | What Guard does |
| --- | --- |
| A permission with an end | An agent gets a permission with its tools, an end time and a budget. When it gives work to a second agent, that agent gets the same limits or smaller ones. You can take the permission back at any time. |
| Fresh data only | Guard refuses a call that rests on old data. The agent must read the data again first. |
| Values from your own system | Guard compares a value in the call, such as an amount or a receiver, with the value that your own system gave. |
| The right order of steps | Guard asks for one step before another, such as a look at the order before a refund. It can also forbid a step after another one. |
| A second way | When a rule stops a call, Guard names the simpler way that you chose. The agent does not have to try again and again. |
| Approval with a hardware key | An approval counts only when the person confirms it with a passkey or a hardware key. |

Permissions, budgets and approvals survive a restart of Guard. Data that an agent read before the restart counts as old.

<details>
<summary>In technical terms</summary>

The settings are in the optional block `[primitives]` of `guard.toml`. Guard checks them in the same program code that `geo kernel eval` runs on a file (the `AuthorityKernel`), and writes a `stage_receipt` into the record for each call.

- **Permissions (authority leases).** `POST /admin/leases` registers one, `GET /admin/leases` lists them, and `POST /admin/leases/{id}/revoke` ends one. A lease limits the tools, operations, categories, end time, age of the input (`max_staleness_ms`) and several budgets at once: `currency_minor_units`, `effect_count`, `llm_tokens`, `compute_ms` and `records_read`. A child lease must be narrower than its parent (`child ⊑ parent`). The agent sends its lease in the header `X-Geometer-Lease`, and can add `X-Geometer-Charges` and `X-Geometer-Snapshot`. `geo lease validate` and `geo lease attenuate` check leases without Guard.
- **Fresh data.** Name the reads in `[[primitives.read_operations]]` and their highest age in `[[primitives.freshness_rules]]`. Guard keeps the answers of reads that ended with `2xx`. A read that is missing, too old or for another snapshot counts as `unknown`, and Guard answers `409` unless you set a fallback.
- **Values from your system (provenance).** A rule in `[[primitives.provenance_rules]]` ties an argument of a write to a field of a fresh read. With `allow_numeric_le = true`, a smaller number is fine too, for example a part of a refund.
- **Order of steps.** Rules in `[[primitives.sequence_rules]]` use `required_prior` or `forbidden_after`. Guard keeps the last calls in a ring of a fixed size (`ring_capacity`). When a call that a rule needs is no longer in the ring, the result is `unknown`.
- **A second way (Simplex fallback).** `[[primitives.simplex_fallbacks]]` ties a fixed handler (`deterministic_handler`, `reduce_only`, `read_only_fallback` or `reconcile_lookup`) to an event such as `stale_context`, `budget_exhausted`, `boundary_breach`, `unknown_outcome`, `model_timeout` or `category_revoked`. Guard then answers `409` with `Guard-Fallback: true`, `Guard-Fallback-Mode`, `Guard-Fallback-Target` and the `stage_receipt`.
- **Hardware keys.** With `required = true` in `[primitives.hardware_approval]`, the person who approves gets a challenge from `GET /admin/approvals/{id}/challenge` (`geo-hw-approval/1`). Their signed answer (`webauthn_es256`, `webauthn_ed25519` or `ed25519_key`) goes with `POST /admin/approvals/{id}/approve`.
- **A test without Guard.** `geo kernel eval <trace.json>` runs rules and calls from a file. Exit code `0` means that every call was allowed, `1` that at least one was refused or sent to a fallback, and `2` that at least one ended in `unknown` or `hold`.
- **Restarts and copies.** Leases, used budgets, stopped categories and hardware approvals are in Guard's database (SQLite or PostgreSQL). Guard charges a budget in the same transaction that admits the call, so two copies of Guard cannot spend it twice. Kept reads and the ring of calls are in memory only.

</details>

## When a tool says OK {#outcome}

A tool answering OK means it accepted the request, not that the money has moved. Guard keeps asking the tool for its own record until it shows the refund finished or failed, and it shows the calls that are not confirmed yet. If an answer is lost, Guard does not send the call again by itself. It asks the tool whether the first call happened. It sends again only when the tool promises to ignore a repeat, and only while that promise still holds. `geo guard reconcile` settles uncertain calls from the provider's own records and sends nothing.

For a call whose result is not known, Guard shows advice. It suggests finding out first by asking the provider, and lists other ways to go on: waiting for the provider's confirmation, checking its records by hand, or asking a person. The advice allows nothing. Whatever you or your agent do next is checked again by Guard against your rules, the current approvals and the exact call. If the call, its approval or your rules change, the advice says it is out of date.

## Tools that change {#pins}

Guard remembers what each tool said it does when it first saw it. If a tool later changes its description or what it accepts, calls to it wait until you look at the change, which `geo guard tools` lists. You then choose to accept the change, so calls go through again, or to keep refusing the tool's calls. The first version Guard saw was not checked by anyone; it is only the starting point. `geo guard tool-review` accepts or rejects a change.

## Run Guard in a container {#container}

You can run Guard as a container instead of a program on your computer.

The image holds only the `geo-guard` program. It runs as an ordinary user, not as root, and has no shell. Your settings, your secrets and your data stay outside it:

- **Settings.** Put `guard.toml` and your policy bundle in a folder and mount it read-only at `/etc/geo-guard`.
- **Secrets.** Keep the tool's key out of `guard.toml`. Write `Authorization = "${env:PROVIDER_API_KEY}"` there, and pass the key when you start the container with `-e PROVIDER_API_KEY`. Or point to a file, such as `${file:/run/secrets/provider_key}`. Guard still reads a key written straight into the file, so older setups keep working, but it warns you each time it starts and on its status.
- **Data.** Mount a volume at `/var/lib/geo-guard`. Guard keeps its store and its record there. If the container is replaced or killed, the next one picks up where it left off.

```text
docker run -d --name guard --read-only \
  -v "$PWD/guard:/etc/geo-guard:ro" -v guard-state:/var/lib/geo-guard \
  -e PROVIDER_API_KEY -p 8080:8080 \
  geo-guard:<version>
```

Point your agents at port 8080. Guard's admin port (approvals, the kill switch, status) is separate; publish it only to places you trust.

**Is it healthy?** Guard answers `/healthz` (is it running) and `/readyz` (should it be sent calls) on a third port, 8081, with no password. They say only "ok", "starting" or "draining". The image checks itself with `geo-guard health`, so you do not need curl inside it. `docker ps` shows the result.

**Stopping.** `docker stop` tells Guard to finish. It reports "draining" for a second, stops taking new calls, lets the calls already running reach the tool and be recorded, and then exits. If a tool can take a long time to answer, start the container with `--stop-timeout` set longer than that, so Docker waits for it. Use `--restart unless-stopped` to bring it back after a crash.

You can also change a few settings with environment variables: `GEO_GUARD_LISTEN`, `GEO_GUARD_ADMIN_LISTEN`, `GEO_GUARD_HEALTH_LISTEN`, `GEO_GUARD_UPSTREAM` and `GEO_GUARD_STATE`. The mode (watching or stopping) is only ever set in the file.

## Guard in front of a tool program on your computer {#mcp-stdio}

Some agents start their tools as a program on the same computer. Guard can stand in front of such a program too. Use this only while you build.

<details>
<summary>In technical terms</summary>

This is for an MCP server that talks over standard input and output. Start the bridge in place of the server: `geo-guard mcp-stdio --config guard.toml -- <the server's command>`, with the agent's Guard credential in `GEO_GUARD_AGENT_TOKEN`.

- The same rules, approvals and tool checks decide about each message as for a call over HTTP. Only an allowed call reaches the server. A refused or held call comes back to the agent as a tool error.
- The server's own secrets go into the table `[child_env]` of `guard.toml` (use `${env:NAME}` or `${file:/path}`). Only the server sees them, never the agent that started the bridge.
- Guard handles the messages one at a time, in the order they arrive. A slow call holds up the ones behind it.

</details>

## What the record keeps about MCP calls {#mcp-evidence}

MCP is the way many AI tools connect to other programs. For each tool call over MCP, the record says which tool was called, what Guard decided and when. It keeps a fingerprint of the call and of the answer, not the content.

<details>
<summary>In technical terms</summary>

Every MCP `tools/call` that Guard decides adds one entry next to the decision it belongs to. This is true over HTTP, through the stdio bridge, and for a server wrapped with `geo mcp wrap` in guard mode. The entry holds:

- the name of the server (`[mcp] server`, or the name of the wrapped server, or the tool name of the deployment) and the tool
- the outcome: allowed, held or refused, or in watching mode would-hold and would-refuse
- a digest of the request, and a digest of the reply (or none, lost, or error)
- the time

To keep the arguments and the reply as well, set `record_values = true` under `[mcp]` in `guard.toml`. Guard then stores them as a locked payload apart from the chain. You can delete or redact them with `geo prove retention`, and the chain stays whole. Guard removes values that look sensitive from the decision's own arguments before it stores them.

</details>

## Your decisions are recorded {#record}

Each step is kept as a separate decision with who made it and when: a rule being proposed, someone accepting what it means, turning it on as a check, and blocking calls in production. Guard's decisions also go into the Prove record. See [Records and certificates](/agents/evidence/). Geometer stores the names as you type them. This computer has no accounts, so Geometer cannot check who you are.

## Next {#next}

- [Let Guard watch first](/agents/watch-with-guard/)
- [Approve or decline a waiting action](/agents/approve-held-calls/)
- [What each tool may do now](/agents/autonomy/)
