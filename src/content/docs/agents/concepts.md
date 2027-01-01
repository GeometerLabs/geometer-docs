---
title: "Checks, rules and problems"
description: "The words that Geometer uses, each explained once."
---

Geometer uses a few words again and again. This page explains each one with an example.

## How the pieces fit {#overview}

Your **agent** calls **tools**, such as a payment service. Some calls change something. Those are **actions**. A **rule** says what must always be true about the actions. A **check** runs your agent, makes things fail on purpose, and tests the rules. When a rule breaks, you get a **problem**. You change your code and keep the check, so that the same mistake does not come back.

| Word | Example |
| --- | --- |
| Agent | A program that answers customers and can give refunds |
| Task | “Refund order 1042” |
| Tool | The payment service |
| Action | To pay the money back |
| Rule | One refund for each request |
| Fault | The payment service does its work, but its answer gets lost |
| Problem | The customer got the money twice |

## Project {#project}

A project is the folder on your computer that holds your agent. Geometer reads it. When you open a project, Geometer does not run, install or change anything in it. It keeps its own records in [another folder](/agents/install/#records).

`geo onboard` shows what Geometer found: the agents and their tasks, the outside services, your own tests and the rules. If something is not clear, it asks one question with a suggested answer, and it remembers your answer.

<details>
<summary>In technical terms</summary>

Geometer reads files such as `package.json`, `pyproject.toml`, `go.mod`, `compose.yaml` and Dockerfiles. You can also write the tools, tasks, rules, workloads and conversations yourself, in a `.geometer/` folder. You can keep those files outside the project and name their folder with `--declarations`. What you wrote wins over what Geometer worked out.

</details>

## Agent and task {#agent-task}

An **agent** is a program that uses an AI model to decide what to do, and then calls tools. A **task** is one thing that Geometer asks the agent to do, such as to answer a customer who wants a refund. You can write the tasks yourself. If you have none, Geometer takes examples from your project, and it sends the same request twice to see what the agent does then.

During a check, a stand-in answers in the place of the AI model. So a check needs no model and gets the same answers every time. It shows how your program behaves, not how a real model behaves. To try a real one, see [Connect an AI model](/agents/choose-a-model/).

## Tool and action {#tool-action}

A **tool** is something that your agent calls to do work, such as a payment service, an email service or a database. Each tool has **operations**, such as `payments.refund`. An operation that changes something is an **action**.

During a check, Geometer simulates the outside services. Nothing real is charged, sent or changed. Geometer writes down what the agent asked for, and separately what each simulated tool did.

## Rules {#rules}

A **rule** is something that must always be true, for example “a refund is paid at most once for each request”. Geometer tests the rules in every run.

You can write rules yourself. Geometer also **suggests** rules that it reads in your code, such as in the database schema, the API description and your tests. `geo rules propose` lists the suggestions. You decide about each one with `geo rules review <ID>`:

- **`--accept`** means that the rule counts from now on. A run that breaks it is a confirmed problem. Add `--enable-ci` if it should also stop your CI.
- **`--reject`** means that Geometer puts the rule aside and does not suggest it again.

## Keep a number inside a range {#number-bounds}

A rule can keep a number inside a range, for example “a shop price is between 1.00 and 1000.00”. Write it in `.geometer/rules.toml`:

```toml
[[rule]]
id = "price-range"
family = "argument_bound"
tool = "shop"
operation = "set_price"
field = "price"
min = "1.00"
max = "1000.00"
```

Both ends are allowed, so a price of exactly 1000.00 passes. In a check, a call outside the range is a problem. Guard refuses such a call before it is sent, and says which limit it broke.

<details>
<summary>In technical terms</summary>

- `field` is the name of the call’s argument. For a number inside another object, join the names with a dot, such as `amount.value`. Give `min`, `max` or both.
- Write money as text, such as `"80.00"`, or as a whole number. Geometer compares it exactly, without rounding.
- In a check, the agent may send the number as text or as a number. Guard is stricter. It lets the number through only as a JSON number (`80.00`, not `"80.00"`). When both ends of the range are whole numbers, it lets only a whole number through, because the service may read text or a fraction in another way.
- A call without the argument, or with a value that is not a number, does not count as fine. The result is “cannot tell”, and Guard refuses the call unless you chose otherwise.
- If your tool’s own description has a `minimum` or a `maximum`, Geometer suggests the rule. It counts after you accept it.

</details>

## Checks {#checks}

A **check** is one run of Geometer on your project. `geo check` starts it. There are three ways to check a project. The output says which of them work for yours, and why the others do not.

- **Test the AI agent while things go wrong.** Geometer runs your agent’s tasks and makes things fail on purpose. This finds mistakes such as a customer who is charged twice.
- **Send requests to your app’s API.** Geometer starts your app and sends requests that create, read, change and delete, each time with an empty database. This finds requests that stop the app or leave wrong data.
- **Run your own tests.** Geometer runs them in a container. This shows whether they pass in a clean place.

Geometer keeps the record of every check, also of one that you stopped.

Two more checks use a real model. `geo model-upgrade` compares a new model with the old one, and `geo stability` looks at whether an agent keeps its rules in a long conversation. See [Connect an AI model](/agents/choose-a-model/) and [Check your agent](/agents/check-your-agent/).

## What goes wrong on purpose {#situations}

A **fault** is one kind of failure at one action. `geo status` lists, for each action, which kinds of fault are possible and which were tried.

| Kind | What happens |
| --- | --- |
| Normal run | Nothing goes wrong. Every other run is compared with this one. |
| Reply lost | The service did its work, but its answer does not arrive. Agents often try again, and that can repeat a payment or an email. |
| Request lost | The request does not reach the service, so nothing happens there. |
| Partial effect | A call makes several things, and only some of them are made. |
| Acknowledgement lost | For a queue, the message “I did this” does not arrive, so the queue delivers the work again. |
| Crash and restart | The agent stops while it waits for an answer, and starts again without its memory. |

The report says which combinations were tried, and which were not. It gives no percentage, because a percentage would hide what nobody tried.

<details>
<summary>In technical terms</summary>

- A combination counts as tried when a run reached it within the budget of the check.
- To try one combination, run `geo check --fault <kind> --at <tool>`.
- A crash happens at most once in a run, and only while the agent waits at a call. A partial effect is possible only for a call that names its parts.
- In a crash, the simulated tools and the container’s disk stay. The agent’s memory does not.
- Some things are not modelled, such as a request that the network delivers twice. The report names them.

</details>

## Problems {#problems}

A **problem** is a run in which a rule broke. Geometer describes it by what happened to a customer or a record. There are two kinds.

- **Confirmed** means that a rule of yours broke. Fix these first.
- **Possible** means that a suggested rule broke. Decide first whether the rule is right, with `geo rules review`.

<details>
<summary>What the full record of a problem holds</summary>

You see it with `geo ci --json`, or with `explain_problem` in your coding assistant. It holds:

- the rule, with what was expected and what happened
- each step that your agent or app took
- the effects that the simulated tools recorded, and which of them the tool itself confirmed
- what the run did not cover

Geometer also compares the runs in which the rule broke with the runs in which it held. It may find, for example, that the reply to the refund was lost in every broken run. With fewer than three runs on one side it says that it cannot tell.

</details>

## Replay {#replay}

**Replay** repeats a problem from a clean start, with the same answers as the first time. A problem that you can repeat is a problem that you can fix and check again. Run `geo replay <finding>`.

The model’s answers come from a recording. So a replay checks your program, not the model.

<details>
<summary>In technical terms</summary>

- **Exact.** Geometer repeats the recorded run with its faults, from a clean reset. With `--clean-worker` it does so on a second clean worker, with a new records folder, new containers and a copy of the project at the recorded version. The result is exact, property reproduced, diverged or incompatible.
- **Bounded.** A search for one kind of fault at one tool, within the usual budget. It can find new problems.
- **Checking a fix.** The recorded run on your code as it is now, and some cases that are close to it. See the next part.

If a run cannot be repeated, the command says so before anything starts.

</details>

## Checking a fix {#verify}

`geo verify <finding>` runs the same problem on your changed code, and tries a few cases that are close to it. The answer is one of four: the problem came back, it did not come back, Geometer could not tell, or the recording does not fit your code any more.

The answer also says how many cases were tried. It is not a statement about every situation.

<details>
<summary>In technical terms</summary>

The four answers are `reproduced`, `no_longer_reproduced`, `inconclusive` and `incompatible`. Geometer first confirms that the run really reached the place where the rule broke.

</details>

## Kept checks {#kept-checks}

`geo regression keep <finding>` keeps a problem as a check. Geometer writes a file into `.geometer/regressions/` in your project. Commit that file together with your fix. From then on, `geo ci` tries the same situation again on every version of your code.

<details>
<summary>In technical terms</summary>

- A kept check that finds the problem again is a confirmed failure. One that cannot decide is missing evidence, and one that cannot run is an infrastructure failure.
- Sometimes a fix gives another result than the first run, for example when it refuses a repeated request with a 409. Then allow that result with `geo regression keep --allow node=outcome`. Geometer records your decision.

</details>

## Next {#next}

- [Guard](/agents/guard/) checks each action before it happens.
- [What each tool may do now](/agents/autonomy/) shows what Guard does with each action.
- [Fix a problem and keep the check](/agents/fix-and-keep-a-check/) has the steps.
