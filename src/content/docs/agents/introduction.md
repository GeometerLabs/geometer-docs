---
title: "What Geometer does"
description: "Who it is for, how you use it, and what this release does not do."
---

Geometer shows you where an AI agent breaks your rules, before a customer finds out. It runs the agent while things go wrong on purpose. Then it helps you fix the problem, keep the check, and decide how much the agent may do alone.

## What Geometer does {#what-it-does}

An AI agent that issues refunds, sends emails or changes records is easy to test when everything works. The hard cases are the ones where something goes wrong in the middle: a payment service takes the money but its reply never arrives, a request is cut short, or a process crashes after half of a change. Agents often retry when they do not hear back, and a retry is how a customer gets refunded twice or emailed five times.

Geometer runs your agent on your own computer, inside containers, with outside services such as payments or email simulated, so nothing real is charged or sent. It runs the agent normally, then again with something going wrong on purpose, and it checks each run against your business rules.

- **Find the problem.** Geometer reads your project, works out what your agent can do and which rules apply, and tries the agent with a lost reply, a lost request, a partly applied call, a lost acknowledgement or a crash. When a rule breaks, you get a problem described by what happened to the customer or record, step by step.
- **Replay it.** Geometer repeats the problem exactly, from a clean start, so you can watch it and trust that it is real.
- **Check your fix.** After you change your code, Geometer replays the problem on the new code and tries a few nearby cases.
- **Keep the check.** A fixed problem can become a kept check, stored in your project, so `geo ci` runs it in your continuous integration from then on and the mistake cannot come back unnoticed.
- **Grow authority.** The evidence feeds `geo status`, which shows what each action of your agent may do now and what would make it ready for more. A person, never the evidence, decides on each level.
- **Guard.** Guard sits between your agent and its tools. It first only watches and records what it would have blocked. Later, if you decide, it blocks calls that break your rules and holds large ones until a person approves them.
- **Use it where you work.** Your coding assistant can run checks and read problems through `geo mcp serve`, and `geo mcp wrap` puts a small relay in front of your MCP servers so you can try your agent against a simulated service. See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/) and [Put Geometer in front of your MCP servers](/agents/mcp-wrap/).
- **Records and certificates.** Geometer keeps a record of what it checked and found. A certificate is a signed report of what was checked, what held, what broke and what was not checked, which you can hand to a reviewer.

## Who it is for {#who-for}

- **Engineers building agents that act.** Agents that move money, change records or contact customers, starting with refunds and payment exceptions. You get problems you can replay and checks that run in CI.
- **The people who decide what an agent may do.** Product, risk and engineering leads can read the status, see what was and was not tried, and ask for more evidence before they approve more.
- **Reviewers and customers.** A certificate and the open verifier let someone check a record without trusting Geometer.

The wording in Geometer and in these docs is meant for both engineers and non-engineers. Geometer reports what it found and what it did not check. A clean result means nothing broke in the runs that were tried, which is not a promise that nothing can.

## Three ways to use it {#ways-to-use}

- **The terminal.** The `geo` command on macOS and Linux. See the [command reference](/agents/cli/).
- **Your coding assistant.** `geo mcp serve` lets it run checks and read problems. See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/).
- **The CI image.** A Docker image that runs `geo ci` on Linux CI systems. See [Run your checks on every change](/agents/run-in-ci/).

The terminal and your coding assistant share the same records on your computer; the CI image keeps its own in the CI run. There is no account and no telemetry.

## What this release is and is not {#alpha}

The current release for builders is `0.1.0`. npm has a newer `geo` command, `0.2.2`, which adds [Studio](/agents/studio/). [Install Geometer](/agents/install/) compares the two. Earlier alpha releases stay on GitHub for reference.

Geometer has been run on its sample projects, on small agents Geometer wrote for each framework on [What Geometer works with](/agents/works-with/) and on its own open agents, and has so far been used mostly by its own team. Please [report what goes wrong](https://github.com/GeometerLabs/geometer/issues/new/choose).

:::caution[Read the limits]
This release supports only Apple silicon on macOS, runs agents only when it can find and simulate their tools, and Guard protects only the calls that go through it. Certificates are signed with a key made on your own computer. The full list is on [Limits of this release](/agents/alpha-limits/).
:::

## Where to go next {#next}

- [Quickstart](/agents/quickstart/) starts with a demo that needs no set-up.
- [Install Geometer](/agents/install/) gets the program and Docker ready.
- [Checks, rules and problems](/agents/concepts/) explains the words that Geometer uses.
- [Command reference](/agents/cli/) lists every command.
