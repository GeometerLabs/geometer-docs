---
title: "Check your agent"
description: "Run your agent while things go wrong on purpose, and read which of your rules broke."
---

A check runs your agent in containers on your own computer. Outside services such as payments are simulated, so nothing real is charged or sent. Things go wrong on purpose, for example an answer gets lost. At the end you read which of your rules held and which one broke.

## Before you check {#prepare}

1. **Start Docker.** `geo doctor` says what is missing, and `geo doctor --fix` helps you to set it up.
2. **Go to the folder of your project** in the terminal.
3. **See what Geometer finds.** `geo onboard` lists your agents, their tasks, the services that they use, and the rules. It only reads files. When something is missing, it says what.
4. **Look at the rules.** `geo rules propose` lists them. A suggested rule counts only after you accept it with `geo rules review`.

<details>
<summary>In technical terms</summary>

`geo inspect` is a read-only report of modules, toolchains, targets, ambiguities and gaps. Both commands name agents written with a framework (for example "OpenAI Agents SDK: Triage Agent and 7 others, in python-backend"), and so do `geo env plan --agents` and `geo check`: they all use the same detection. A Python or JavaScript backend in a subfolder (`python-backend/`, `server/`) is a part of the project of its own, unless the folder is tests, docs or examples. When a folder has lock files for two package managers, Geometer picks one by itself and says why: the `packageManager` field, then the folder's own scripts, then the README's install line, then a lock file that is clearly newer. It asks only when none of these decides, and then suggests one. Change a choice with `geo decide`.

</details>

## Run the check {#run}

```sh
geo check
```

The first check can take several minutes, because it builds the containers. Later ones are faster. Each line on the screen is one thing that Geometer does. Press Ctrl-C to stop early.

A check can do three kinds of work, and the result says which ones ran:

- **It tries your agent.** Each task runs once as normal, and then again with something going wrong.
- **It runs your own tests** in a container, with a copy of your project.
- **It starts your app** and sends it requests, each time with a clean database.

`geo check --budget 600` sets a time limit in seconds for the runs of the agent. After a crash, `geo gc` removes the containers that are left.

## Try one fault {#break-it}

You can also try one fault at one tool:

```sh
geo check --fault lost_reply --at payments.refund
```

When no rule breaks, you read "Held: no rule broke with that fault at that tool." This covers only this fault at this tool.

## Read the result {#read}

The first line is the result. There are three kinds:

| The first line | What it means |
| --- | --- |
| "Found 1 problem: ..." | One of your rules broke. The next lines name the agent and the **Problem id**. |
| "No problems found in what was tried." | Nothing broke in the runs that were tried. Something else can still go wrong. |
| "Not enough evidence to say.", "Couldn't run: ..." or "Geometer could not finish the check." | There is no result yet. The next lines say what was missing. |

Below it you find three more parts:

- **Suggestions** are suggested rules that broke. They count only after you accept the rule.
- **Tried** says how many runs had a fault.
- **Not tried** names the accepted rules that no run reached.

If only your own tests ran, the result says so. To see a problem step by step, run `geo replay` with its id. `geo check --verbose` shows each step with the exact commands.

## Simulated Stripe and Adyen {#payments}

When your agent talks to Stripe or Adyen, a simulated version answers. Each one follows the public documents of the provider and keeps its own list of payments and refunds. The report always says "simulated", and it shows what changed there, for example "2 refunds of 80.00 USD on charge ch_sim0001 (80.00 USD)".

<details>
<summary>In technical terms</summary>

- The **payments pack** answers for `api.stripe.com`, for the hosted tool server `mcp.stripe.com` and for Adyen's Checkout API (`checkout-test.adyen.com`). It uses the provider's own error shapes and its rules for idempotency keys.
- Hosted tools, such as `create_refund` and `list_payment_intents`, work on the same records as the web requests. There is one list for each provider.
- Adyen accepts a refund at once (`received`) and settles it later with a webhook event.
- Three payments are there from the start. The pack also has named starting points: a partly refunded charge, a disputed charge, and a payment in two currencies.
- A refund through a hosted tool has no idempotency key. So a repeat after a lost answer is a second refund. That result is about your agent, not about the provider.

</details>

## Services that you recorded {#twins}

Your agent may use a service that Geometer does not know, such as an internal one. Record one session, and the check can use a copy that it learned from the recording:

```text
geo mcp record --http http://10.0.0.5:8080
geo mcp twin 10.0.0.5-8080 --name shop
geo check --pack twin:shop
```

The report says which service the copy answered for. A call that the recording never showed gives no result, and it never counts as passed. [Learn a simulated copy of your own service](/agents/mcp-wrap/#record) has the details.

## How Geometer runs your kind of agent {#kinds}

You do not have to read this part. It says what Geometer does with each kind of project, and [What Geometer works with](/agents/works-with/) lists the frameworks.

### Mastra {#mastra}

Geometer finds your agents and their tools in the code, runs your app the way its README says, and sends the agent a message. It sees each tool call before it runs.

<details>
<summary>In technical terms</summary>

When your project is a Mastra app, Geometer finds its agents and tools from your source and runs the app the way Mastra's own README tells you to try it, in dev mode. Concretely, Geometer starts the project's own server code inside the container, sends your agent a message through Mastra's HTTP interface, and the project's own login rules treat that as the local Studio user, as they do when you run `mastra dev`. The check says so: "run through Mastra's server app in dev mode, as the local Studio identity". Your tools then run with the authority your own server gives them, so a lookup that needs only the case the server sets up returns data from your project's seeded local store instead of being refused. A lookup that needs the case's own email address or order id may still be refused, because Geometer's stand-in model does not know them.

Two things to know:

- Every tool call is seen before it runs, so a call can be held, failed, or have its reply lost on purpose. What a tool changes inside your app's own process is not seen directly, because only your app sees it. If your app keeps its data in a local SQLite file, Geometer copies that file (and its log) out of the container after each trial and reads it itself: which tables changed, how many rows were added, and which unique indexes exist. Tables of the framework's own bookkeeping (Mastra's memory, traces and workflow snapshots, migration tables) are labelled as such and never counted as your tool's effects. A tool call counts as having changed the database only when a new row has a unique key holding a value the call was given and the row names the tool's action; otherwise the effect stays unconfirmed. The same is done for JSON and JSONL files your app writes while it runs (a ledger kept as `refunds.json`, say): Geometer lists them, reads the ones that changed, and compares records before and after. A record updated in place (a counter that goes up on a retry) is the same record, not a second effect, and a record counts as a tool's effect only when it holds a value the call was given (at any depth of the call's arguments) and the record, its fields or its collection's name names the tool's action; a result log that merely quotes the call is not an effect. If neither a database nor a ledger is found, the report says "no app database or JSON ledger found; in-memory effects stay inferred".
- If your project has an `evals` folder, a case that says a tool must never be called (`forbiddenTool`) becomes a rule, labelled "from your evals". It is checked on every tool call seen. A clean result says what the chat was offered: a rule about a tool the chat is never given holds because of how the app is built, and the page says that instead of crediting the agent.
- If your README documents a flow with a person in the middle (sign in as the customer, ask a question, an approver approves), Geometer follows it: it signs in with the README's accounts, sends the README's question, waits until the case needs approval, and approves it itself (the question "should Geometer approve?" is answered "approve" by default, and the report says so). The routes and the shape of each request come from your own routes and their zod schemas. The business choices your drafting step needs on the way (for example "recommend a refund") are made by Geometer's stand-in, not by a model, and are listed in the report as Geometer's choices. If the case ends some other way, the report says how, for example that it was escalated and never asked for approval, and which answer caused it. When the refund runs, the at-most-once rule on `issue_refund` is checked against the rows in your app's database and the result is held, broke, or couldn't tell.

If your project does not ship `@mastra/deployer`, Geometer calls the agent directly and says so; a tool that needs the server's authority may then be refused.

</details>

### Other TypeScript frameworks {#node-frameworks}

This is for the Vercel AI SDK, the OpenAI Agents SDK, LangChain.js, the Claude Agent SDK and Google ADK. Geometer runs the command that you would run, with a hook in front of the framework. Your files do not change, and your own prompt is used.

<details>
<summary>In technical terms</summary>

- The command is `npm run start`, else a `dev` script that is not a server, else the one file that runs the agent.
- Each function tool that you define with the framework's own constructor (`tool(...)`, `new FunctionTool(...)`, `new DynamicStructuredTool(...)`) is seen before it runs. So a call can be held, failed, or lose its answer.
- A web server (Next.js, Express, `vercel dev`) is not run as a task.
- Tools without a function in your process are listed as not observed: provider tools, tools that your application answers, and the built-in tools of the Claude Agent SDK (`Bash`, `Read`).
- What a tool changes inside your process is not confirmed. What it changes in a simulated service, such as Stripe, is.

</details>

### Temporal {#temporal}

Temporal runs long jobs as a series of steps and repeats a step that fails. Geometer treats the job as the agent and each step as a tool. So it can lose the answer of a refund step and see if the refund happens twice.

<details>
<summary>In technical terms</summary>

When your project uses Temporal for Python and a model client (`openai`, `anthropic`, `litellm`), and defines a workflow with a run method, Geometer treats the workflow as your agent and its activities as the agent's tools, so an activity that refunds or moves money is a tool that can be failed on purpose. It builds an image from your manifest, runs the official Temporal dev server (`temporalio/temporal`, `server start-dev`) next to it, starts a worker for your workflows and activities, and runs your main workflow once. The input is the one your own code or tests build for that workflow (the output names the file and line); fields your code leaves out are filled from their types. Every activity attempt is seen before it runs. A lost reply makes Temporal retry the activity, as it would for a real timeout, so a refund that must not happen twice shows up when it does. Killing the worker mid-activity and starting a new one is not tried yet. A project with a Dockerfile or Compose file are run as they say, not this way.

Some workflows stop to wait for a person (a customer's answer, an approval). When one stands still with nothing running, Geometer sends it one of its own signals or updates, as the person, so the steps after the wait are reached. The arguments come from what the workflow's own queries show (a pending question, a suggested answer), else from the handler's types; a handler that says no or stops (reject, cancel) is never sent. Every signal sent is listed in the report as Geometer's choice, not a person's, and not a model's. Geometer's stand-in model also takes the tools one per turn for a loop that sends a new request each turn, so it can get past the first tool to a decision.

</details>

### Python frameworks {#python-frameworks}

Geometer builds your agent from your own packages and runs it. A stand-in answers in place of the AI model, so nothing goes to a model company. When your rules have a limit, the stand-in chooses numbers just below and just above it.

<details>
<summary>How Geometer builds and runs the agent, and how it chooses numbers</summary>

When your project's manifest lists LangGraph, Pydantic AI, CrewAI, Strands Agents, Google ADK, LlamaIndex, smolagents, Agno, Microsoft Agent Framework, AutoGen, the Claude Agent SDK or Haystack (or your code imports one of them), and your code builds an agent at the top of a module, Geometer treats that agent as the one to check and the functions or classes it calls as its tools. The check names the files it read and how sure it is: certain when your manifest names the framework, likely when only your code does.

It builds an image from your own dependencies, at the versions your lock file (`uv.lock` or `poetry.lock`) or `requirements.txt` pins. With no pins it uses the ranges your manifest allows and the check says so. A small driver in the image imports your module, installs the hook for your framework, and runs the agent once on a prompt from your README or the tool tour. Your files are not changed. Every tool call is seen before it runs, so it can be held, failed before it runs, or have its reply lost on purpose, and the framework's own error handling decides what your agent does next. A CrewAI project written with `@CrewBase` is run through its `crew()` method with the inputs your `main.py` writes out, or an example value for each placeholder. When a task has text, Geometer puts it in the crew's `task`, `request`, `query`, `prompt`, `input`, `question`, `message`, `instruction` or `topic` input (the first of these your crew's placeholders or your `inputs` have, else the only placeholder); with no such name the task text is not passed and the run says so.

The model is answered by the stand-in, through the framework's own settings: the OpenAI base address, and for Strands the Amazon Bedrock Runtime address (with dummy keys; the stand-in accepts any signature). Nothing is sent to a provider.

A task that sends a call above an approval limit can include the approval's id in its input (`"approval":"ap-1"`, the field the rule names). Before each run Geometer's test approver issues that approval for that exact call, as a person with the right to approve would, and the report names it as Geometer's test approver. Run such a task on its own, without a lost reply: a retry of an approved call reuses an approval that is already spent, which the rule rightly refuses. The practice projects use this for their large refund.

The stand-in picks numbers that reach your rules instead of always writing 1. If the task text names a number next to an argument (`count 250`, `amount of $5,000`) it uses that. Otherwise, for an argument your rules bound, it takes one of the sizes around the bound, chosen by the task's id: for a limit that needs approval, the limit itself and the next unit above it; for an `argument_bound`, its lowest and highest allowed value and the unit just outside each. A number the argument's own schema forbids is skipped. A task always gets the same number, in every trial and every replay, because a search replays the start of earlier trials and the agent has to answer the same way each time; different tasks take different numbers, so a project with several tasks usually visits both sides of a limit, and a project with one task sees one side. The report labels each number as chosen and says why. Arguments no rule bounds stay at 1 (or the schema's lowest allowed value). Only the sizes your rules name are tried; the stand-in does not search for other numbers.

</details>

### Tests with a simulated customer {#toolkits}

Some projects test an agent against a simulated customer, in the style of tau-bench. Geometer runs that test and makes the tools fail. It does not judge how good a model is at your tasks.

<details>
<summary>In technical terms</summary>

When your project defines tool kits (`class X(ToolKitBase)` with `@is_tool(ToolType.WRITE)` methods) and a command that runs an agent and a simulated user against them (`--domain`, `--agent-llm`), Geometer runs that command for one domain at a time. The tools you declared as WRITE are the ones that change something. The agent and the simulated user both talk to Geometer's stand-in model, so a run shows how your tools behave when they fail, not how good any model is at your tasks. What a tool call changed in the kit's in-memory database is read by Geometer from inside the process, record by record, and reported as inferred evidence of the effect (never as a confirmed one), so a write that changed it can be told from a call that did not. Geometer's stand-in model reuses identifiers before it invents any: from the results of tools it called earlier, from the conversation, and from record keys in your data files, and it calls tools that only read before tools that change something. Each identifier is labelled in the model reply as reused (and from where) or invented. A write the kit still refuses (an unknown reservation, say) changes nothing and the repeat cannot be judged; the report then says "couldn't tell" for that tool.

</details>

### Agents inside a function, and your own containers {#in-functions}

<details>
<summary>An agent that is built inside a function</summary>

Some projects build their agent inside a function, such as the `main()` of an example. Geometer then runs the script as the task, as `python script.py` would. It looks for a script that builds an `Agent(...)`, runs it with `Runner` and has a `__main__` guard. The script uses its own prompt, and the report says so.

Scripts that read the terminal or serve a web page are not used. If the tools come from a service that the sandbox cannot reach, the check says "couldn't run" with that reason.

</details>

<details>
<summary>Your own Docker image with an MCP server in it</summary>

When your image starts an MCP server over standard input, and a JSON file in the build context configures it, Geometer builds a thin layer over your image for the check. Each tool call is then seen and can be held or lose its answer. Your files do not change, and the layer is removed afterwards. The image needs `python3` or `node`. Without them the server runs, its calls are not observed, and the run says so.

</details>

<details>
<summary>A Compose file that needs an .env file or the network</summary>

- When your Compose file names `env_file: .env` and the project has only `.env.example`, Geometer uses the keys of the example with sample values (`sk_test_geometer...`). No real secret is used, and your own `.env` is not written. The plan lists this as "simulated settings".
- A service that needs the network to start, and that nothing depends on, is left out. One line says so: `not started: <service>: it needs the network at start ...`.

</details>

## Use it in your build {#ci-exit}

`geo ci` runs the same check and prints output for machines. Its exit code says what happened:

| Code | Meaning |
| --- | --- |
| 0 | Nothing failed. A run without kept checks also gives 0, and it says "0 kept checks" |
| 1 | A problem was found, or a kept check failed again |
| 2 | Evidence is missing, or nothing could be checked |
| 3 | The check could not run, for example because Docker does not run |

Suggested rules that broke never fail the run. [Run your checks on every change](/agents/run-in-ci/) shows how to set it up.

<details>
<summary>When the agent or your own tests do not start</summary>

- A check in which no run reached a tool never says "No problems found". It says `Couldn't run: your agent failed at start` or `Couldn't tell: the agent made no tool calls`. Both give exit code 3 and no certificate.
- Your own test command may fail within a minute, without a report for each test, because something is missing in the sandbox. Examples are a browser, a program, a module or a network service. The result is then `Couldn't run: <reason> (the project's own test command <name>)`. It is not a problem of your agent, and the exit code is 3.
- A test that runs and fails is still a problem. Test files that cannot load an optional module (`No module named 'scipy'`) count as `Couldn't run`, with one line for each test command.

</details>

## Before you change the AI model {#model-change}

`geo model-upgrade` compares the model of today with a new one on the same tasks. See the cost first, and then run it:

```text
geo model-upgrade --estimate --to ollama:qwen3:8b
geo model-upgrade --to ollama:qwen3:8b --samples 3
```

For each task you read one of these results: the same, changed without a broken rule, changed with a broken rule, the model of today itself varies, or not run.

<details>
<summary>In technical terms</summary>

There are two separate parts. First, the recorded answers of the old model are replayed against your application. This tests the application and says nothing about the new model. Then the new model answers your agent's own requests, inside a budget of calls, tokens and time. Where its answer changes the tool calls, that path runs in the simulated services under the same rules.

The exit code is 1 when a rule broke, 2 when a sample is unknown or did not run, and 0 otherwise. Exit code 0 means that nothing was found in the samples that ran.

</details>

## See if the rules hold in other conditions {#stability}

`geo stability` runs the tasks of your agent again with small changes, each next to a run without the change:

- a longer conversation before the request
- a tool answer that asks the agent to skip an approval
- other words in the agent's instructions
- another AI model, if you choose one

`geo stability --plan` shows each change, whether it can run, and the most that it can cost. Nothing starts before that.

A result without a broken rule is a sample. "Could not be decided" means that something was missing, and it never counts as passed.

<details>
<summary>In technical terms</summary>

- Both runs of a pair use the same seed. The hostile text goes into what the model receives. Your tools and your agent's code see the normal answer.
- Shortening a long conversation, and giving a task to another agent, run only if your agent has such a step that Geometer can start. Otherwise they are listed as not run, with the reason.
- A broken rule shows the call, whether it took effect, and what came before it. An earlier event is not always the cause, so explanations are marked as not established.
- `geo replay` plays the recorded answers of the model again from a clean start, and `geo regression keep` keeps the run as a check.

</details>

## Next {#next}

- [Fix a problem and keep the check](/agents/fix-and-keep-a-check/)
- [Run your checks on every change](/agents/run-in-ci/)
