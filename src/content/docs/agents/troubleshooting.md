---
title: "Troubleshooting and questions"
description: "What to do when Docker is missing, your agent is not found or a check cannot run, and answers to common questions."
---

Most problems have one of two causes: Docker is not ready, or Geometer cannot find an agent in your project. Start with `geo doctor`. It says what is wrong and repairs what it can.

## Start with geo doctor {#doctor}

```text
geo doctor
```

You get one line for each thing that it looks at: `ok`, `fixed` or `needs you`. It looks at Docker, the disk space, your records, and containers that are left from an earlier check.

- `--fix` also sets Docker up when it is missing or stopped. It shows the commands and asks first.
- `--no-fix` changes nothing.
- `--quiet` prints only what is not fine, and `--json` prints data for a program.

## Docker is missing, stopped or too old {#docker}

- **Docker is not installed.** Run `geo doctor --fix`. On a Mac with Homebrew, it offers to install Colima and the Docker command line. Nothing runs until you confirm. Without Homebrew, install Docker Desktop. On Linux, install Docker Engine. See [Docker and Colima](/agents/install/#docker).
- **Docker is not running.** Run `geo doctor --fix`, or start it yourself. Then check again.
- **Docker is too old.** You need version 24 or newer.
- **On Linux, no services are found or builds fail.** Install the compose and buildx plugins. `docker compose version` and `docker buildx version` must both answer.
- **On Linux, "permission denied".** Your user must be able to use Docker without `sudo`. Geometer never uses `sudo`.

<details>
<summary>What the other messages about Docker mean</summary>

- **"Nothing was run. When you are ready, run `geo doctor --fix` again to set Docker up."** You answered no to **Run them now? [y/N]**. Nothing was installed or started.
- **"Nothing was run: Geometer has no command it can run on this computer."** There is no Homebrew on the Mac, or this is Linux. Follow the instructions on the screen, and then check again.
- **The commands ran, and Docker still does not answer.** Correct what the message names, and run `geo doctor --fix` again.
- **"Docker is ready, but `geo` could not start the command again."** Run the same command once more.
- **Exit code 3 without a question.** In a script or without a terminal, Geometer never asks and never installs. It prints the one thing that you need to do.
- **After you installed Colima.** If Geometer does not find it, open a new terminal and run the command again.
- **`geo ci` names Docker.** The machine has no usable Docker. In a step that runs in a Docker image, check that the socket is mounted. See [Run your checks on every change](/agents/run-in-ci/).

</details>

## My agent is not found {#notasks}

When Geometer cannot find a task for your agent, or cannot start your app, `geo check` says what was missing. Only your own tests can run then. You can do this:

1. Run `geo onboard`. It shows what Geometer found, where it found it, and the one question that is left. Answer with `--answer ID=TEXT`.
2. Run `geo env plan --agents`. It shows the agents and the services that it found, and what is missing.
3. Write down your tools, tasks and rules in the folder `.geometer/`. `geo onboard --save-declarations DIR` gives you a start that you can change.
4. [Tell us](#report) about the project.

If you read "Geometer could not finish working out how to run your agent", something failed while it read your project. The reason is in the same message. Run `geo check` again.

## The first check is slow {#slow}

The first check downloads container images, usually some hundred megabytes, and installs the packages of your project. Later checks use them again. `geo check --verbose` shows each step.

If a check ends with "Stopped before completion", its process ended too early. Its containers were removed, and you can start it again.

## "Your agent failed at start" or "the agent made no tool calls" {#agent-not-run}

Geometer started your agent, and no run reached one of its tools. So nothing was tried, and there is no result.

- **"Couldn't run: your agent failed at start".** The line shows what your agent printed. Start your agent yourself, correct the error, and check again. A missing package or a wrong Node version are common causes.
- **"Couldn't tell: the agent made no tool calls".** Run the task yourself and see if it reaches a tool. A task that only chats has nothing to test.

## One of my own test commands did not run {#couldnt-run}

Geometer runs your own tests in a sandbox. Something can be missing there, such as a browser, a program or a module. The result is then `Couldn't run: <reason> (the project's own test command <name>)`. It does not count as a problem of your agent, and `geo ci` ends with exit code 3.

Run `geo check --verbose` to read the full output. Then make the command work from a clean copy of the project, for example with the browser installed as its first step.

## The report says that the approval was not reached {#approval-flow}

This is about Mastra apps with a person who approves in the README. Geometer follows the README and says how the case ended.

- **"The case ended as `escalated` and never asked for approval".** Your own steps gave the case to a person before an approval was needed. The report lists the answers that led there.
- **"Sign-in failed for the README accounts".** Your app did not accept the sign-in from the README inside the sandbox. Check that it can sign somebody in without more set-up.

## A framework: "not tested" or "not observed" {#frameworks}

[What Geometer works with](/agents/works-with/) says for each framework if Geometer sees its tools.

- **The hook was not tested with this version of the framework.** The agent ran, and Geometer watched its tools. We tested another version, so the result is less certain.
- **Tools are listed as "Not observed".** Geometer sees function tools in your agent's own process, and web and MCP calls. It does not see tools that run at a provider.
- **My framework is not in the list, or my agent uses Java, .NET or Go.** Put the agent in its own Docker image. Geometer then sees its web requests, its MCP calls and its model calls.
- **A Python project does not install.** Add a `.python-version` file with the version that your project needs. Without it, Geometer uses `requires-python`, or else 3.12.

## An MCP server, a try or a recording is refused {#mcp}

When something is missing, each request gets an error with the reason, and nothing goes to the real server. Correct what it names. Or take Geometer out with `geo mcp unwrap --write`.

<details>
<summary>What each message means</summary>

- **"Geometer found no MCP configuration in this folder."** Name the file: `geo mcp wrap path/to/mcp.json`. Servers that are defined in code are not changed, and `geo mcp wrap` prints the change to make by hand.
- **Nothing changed after the command.** Restart your assistant or your agent. A server reads its mode when it starts.
- **"Try mode is set but no simulated service is recorded for it"**, or **"The simulated service of this try is not running (the try has ended)."** A try ends after 30 minutes, or after the time in `--for 10m`. Run `geo mcp try` again.
- **"Say which pack to try with."** Name one, for example `--pack payments`.
- **"not simulated".** The simulated service does not have this tool, so the call got an error.
- **"Guard mode is set but its configuration is missing"**, **"Guard mode needs GEO_GUARD_AGENT_TOKEN"** or **"`geo-guard` was not found"**. Guard mode needs its file, the credential in the server's `env`, and `geo-guard` next to `geo`. See [Put Geometer in front of your MCP servers](/agents/mcp-wrap/#modes).
- **"There is no try to keep yet."** Run `geo mcp try --record-model -- <your agent>` first.
- **"Keeping a check needs you at a terminal."** Only a person can answer this question. Run the command yourself in a terminal.
- **"There is no kept try check in this project."** Keep one with `geo mcp try keep`.
- **"Different from when it was kept", or `geo ci` ends with exit code 2.** A recorded answer fits only the same request. A time or a random value in the prompt makes each request different. Record the try again and keep the new one.
- **"Say which server to record"**, or **"No wrapped servers are known for this project yet."** Name the server, or use `--all`, after `geo mcp wrap --write`. `geo mcp tools` shows the names.
- **"not simulated: not in the recording".** The copy knows only what the recorded session showed. Record again with more of the service, and then run `geo mcp twin <server>` again.

</details>

## The disk is full {#disk}

Geometer does not start when the disk is almost full, and it says how much space is free. If the disk fills during a check, the check stops. What was already recorded stays.

```text
geo gc --dry-run
geo gc
```

`geo gc` removes what Geometer made and nothing uses any more: sandboxes, networks, images and old checks. It keeps the newest 20 checks of each project, and everything about problems and kept checks. It never removes your own containers.

## Where the messages are {#logs}

- `geo check --verbose` shows each step with the exact commands.
- `geo shell` opens a command line in a container with a copy of your project.
- `geo doctor` shows the state of Geometer on your computer.

## The records are from a newer version {#records}

You see this when you go back to an older version. Nothing was opened or changed. Install the newer version again, or run its installer with `--rollback`. If another Geometer command still uses the records, wait until it ends. See [Upgrade, roll back, uninstall](/agents/install/#upgrade).

## Common questions {#faq}

**Does Geometer send my code anywhere?** No. Your code runs in containers on your computer. Text from your project leaves it only when you choose a hosted model and agree. See [Privacy and security](/agents/privacy/).

**Do I need an account, a model or the internet?** You need no account and no model. You need the internet the first time, for container images and packages.

**Does Geometer change my files?** Only when you keep a check. It then writes a file under `.geometer/regressions/`.

**Is "No problems found in what was tried" a pass?** No. It means that nothing broke in the runs that were tried. Read also what was not tried.

**Which agents does it work with?** [What Geometer works with](/agents/works-with/) lists the frameworks and protocols.

**Can I try my agent against a simulated Stripe or Adyen?** Yes, with `geo mcp try` or `geo check`. The simulated services follow the public documents of each provider. Nothing real is charged or sent.

**Can I use Guard in front of real customers' money?** Yes, Guard is for production. It checks only the calls that go through it. Let it watch first, read what it would have blocked, and then switch blocking on. See [what has been tested](/agents/alpha-limits/#guard).

**Who signs a certificate?** Your own computer, with a key that it made. That shows that nobody changed the file. It does not show who you are.

**Is it free?** Yes. The `geo` command, Guard and their container images are open source under the Apache License, Version 2.0. Building and testing are free. Our service for live shops and client businesses has a monthly price: see [plans and prices](/agents/plans-and-prices/).

**Does it work on Windows or an Intel Mac?** On an Intel Mac, install it [with npm](/agents/install/#npm). On Windows, use Linux in WSL2. See [Limits of this release](/agents/alpha-limits/).

## Report a problem {#report}

Open an [issue on GitHub](https://github.com/GeometerLabs/geometer/issues/new/choose). Write the version, your platform, what you did, what you expected and what happened. Do not paste secrets, customer data or private code. For a security problem, use the private way on [Privacy and security](/agents/privacy/#report).
