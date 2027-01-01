---
title: "What Geometer does"
description: "Who it is for, how you use it, and what this release does not do."
---

Geometer shows you where an AI agent breaks your rules, before a customer notices. It runs the agent while things go wrong on purpose. Then it helps you correct the problem, keep the check, and decide how much the agent may do alone.

## What Geometer does {#what-it-does}

An agent that makes refunds or sends emails is easy to test when everything works. The hard cases start when something stops in the middle. For example, the payment service makes the refund, but its answer never arrives. Many agents then try again, and the customer gets the money twice.

Geometer runs your agent on your own computer. Payments, emails and other services are simulated, so nothing real is charged or sent. It compares each run with your rules.

- **Find the problem.** Geometer reads your project, finds out what your agent can do, and tries it with lost answers, lost requests and crashes. You read what happened to the customer, step by step.
- **See it again.** Geometer repeats the same problem from a clean start.
- **Check your correction.** After you change the code, Geometer tries the same problem again, and some similar ones.
- **Keep the check.** The problem becomes a check in your project. It runs on each change, so the same mistake does not come back unnoticed.
- **Decide how much the agent may do.** `geo status` shows what each action may do today, and what is missing before it may do more. A person decides, never the program.
- **Put Guard in front of it.** Guard stands between your agent and its tools. At first it only watches. Later it can block actions that break your rules, and hold large ones until a person approves.
- **Keep a record.** Geometer writes down what it checked and found. A certificate is a signed report that you can give to a reviewer.

## Who it is for {#who-for}

- **Engineers** whose agents move money, change records or write to customers.
- **The people who decide what an agent may do,** such as product and risk leads. They can read what was tried and what was not.
- **Reviewers and customers.** They can check a record without trusting Geometer.

You do not have to be an engineer to read a result. Each one also says what Geometer did not check.

## Three ways to use it {#ways-to-use}

- **The terminal.** The `geo` command runs on macOS and Linux. See the [command reference](/agents/cli/).
- **Your coding assistant.** It can run checks and read the problems. See [Use Geometer from your coding assistant](/agents/use-with-your-coding-assistant/).
- **Your build.** A Docker image runs the same checks on each change. See [Run your checks on every change](/agents/run-in-ci/).

You need no account. [Privacy and security](/agents/privacy/) says what stays on your computer and what leaves it.

## The current release {#alpha}

The current release is `0.3.0`. [Install Geometer](/agents/install/) shows how to get it, with npm or with the installer.

So far, mostly our own team has used Geometer. We ran it on sample projects, on our open example agents, and on a small agent for each framework on [What Geometer works with](/agents/works-with/). Please [tell us what goes wrong](https://github.com/GeometerLabs/geometer/issues/new/choose).

:::caution[Read the limits]
Geometer can check an agent only when it can find and simulate its tools. Guard checks only the calls that go through it. There is no version for Windows. [Limits of this release](/agents/alpha-limits/) has the full list.
:::

## Where to go next {#next}

- [Quickstart](/agents/quickstart/) starts with a demo that needs no set-up.
- [Install Geometer](/agents/install/) gets the program and Docker ready.
- [Checks, rules and problems](/agents/concepts/) explains the words that Geometer uses.
