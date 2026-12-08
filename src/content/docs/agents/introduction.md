---
title: "Introduction"
description: "What Geometer does, who it is for, and what this release does and does not do."
---

Geometer helps you give your AI agents the right to act. It finds where an agent breaks your business rules by running it while things go wrong on purpose, then helps you fix it, keep the check and see, one action at a time, how much authority the evidence supports.

## What Geometer does {#what-it-does}

An AI agent that issues refunds, sends emails or changes records is easy to test when everything works. The hard cases are the ones where something goes wrong in the middle: a payment service takes the money but its reply never arrives, a request is cut short, or a process crashes after half of a change. Agents often retry when they do not hear back, and a retry is how a customer gets refunded twice or emailed five times.

Geometer runs your agent on your own computer, inside containers, with outside services such as payments or email simulated, so nothing real is charged or sent. It runs the agent normally, then again with something going wrong on purpose, and it checks each run against your business rules.

- **Find the problem.** Geometer reads your project, works out what your agent can do and which rules apply, and tries the agent with a lost reply, a lost request, a partly applied call, a lost acknowledgement or a crash. When a rule breaks, you get a problem described by what happened to the customer or record, step by step.
- **Replay it.** Geometer repeats the problem exactly, from a clean start, so you can watch it and trust that it is real.
- **Check your fix.** After you change your code, Geometer replays the problem on the new code and tries a few nearby cases.
- **Keep the check.** A fixed problem can become a kept check, stored in your project, so `geo ci` runs it in your continuous integration from then on and the mistake cannot come back unnoticed.
- **Grow authority.** The evidence feeds `geo status`, which shows what each action of your agent may do now and what would make it ready for more. A person, never the evidence, decides on each level.
- **Guard.** Guard sits between your agent and its tools. It first only watches and records what it would have stopped. Later, if you decide, it stops calls that break your rules and holds large ones until a person approves them.
- **Use it where you work.** Your coding assistant can run checks and read problems through `geo mcp serve`, and `geo mcp wrap` puts a small relay in front of your MCP servers so you can try your agent against a simulated service. See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/) and [Put Geometer in front of your MCP servers](/agents/mcp-wrap/).
- **Prove and certificates.** Prove keeps a record of what Geometer checked and found. A certificate is a signed report of what was checked, what held, what broke and what was not checked, which you can hand to a reviewer.

## Who it is for {#who-for}

- **Engineers building agents that act.** Agents that move money, change records or contact customers, starting with refunds and payment exceptions. You get problems you can replay and checks that run in CI.
- **The people who decide what an agent may do.** Product, risk and engineering leads can read the status, see what was and was not tried, and ask for more evidence before they say yes.
- **Reviewers and customers.** A certificate and the open verifier let someone check a record without trusting Geometer.

The wording in Geometer and in these docs is meant for both engineers and non-engineers. Geometer reports what it found and what it did not check. A clean result means nothing broke in the runs that were tried, which is not a promise that nothing can.

## Three ways to use it {#ways-to-use}

- **The terminal.** The `geo` command on macOS and Linux. See the [command reference](/agents/cli/).
- **Your coding assistant.** `geo mcp serve` lets it run checks and read problems. See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/).
- **The CI image.** A Docker image that runs `geo ci` on Linux CI systems. See [Run kept checks in CI](/agents/run-in-ci/).

The terminal and your coding assistant share the same records on your computer; the CI image keeps its own in the CI run. There is no account and no telemetry.

## What this release is and is not {#alpha}

This is `0.1.0`, the current release for builders. Earlier alpha releases stay on GitHub for reference. It has been run on Geometer's sample projects, on small agents Geometer wrote for each framework on [Works with](/agents/works-with/) and on its own open agents, and has so far been used mostly by its own team. Please [report what goes wrong](https://github.com/GeometerLabs/geometer/issues/new/choose).

:::caution[Read the limits]
This release supports only Apple silicon on macOS, runs agents only when it can find and simulate their tools, and Guard has not been qualified for production traffic. Certificates are signed with a key made on your own computer. The full list is on [Limits of this release](/agents/alpha-limits/).
:::

## Where to go next {#next}

- [Install Geometer](/agents/install/) (Install the terminal build and get Docker ready.)
- [Quickstart](/agents/quickstart/) (Check your own project, read a problem, fix it and keep the check, or learn on the practice project first.)
- [Concepts](/agents/concepts/) (The words Geometer uses: rules, situations, problems, replay and kept checks.)
- [Command reference](/agents/cli/) (Every command, grouped as geo --help groups them.)
