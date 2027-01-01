---
title: "Limits of this release"
description: "What Geometer 0.2.5 does not do, what has been tested and what has not, and where to find the downloads."
---

This page lists the limits of Geometer 0.2.5. It lists what it does not do, what has been tested and what has not, so you can decide how far to rely on it.

## Platforms {#platforms}

- **No Windows.** On Windows, use Linux in WSL2.
- **Intel Macs through npm only.** The installer has files for Apple silicon, Linux x86_64 and Linux arm64.
- **macOS versions.** Tested on macOS 26. It is built for macOS 12 and later, which has not been tested.
- **No automatic updates.** There is no update check. To upgrade, run the newer installer. See [Install](/agents/install/#upgrade).

## What has and has not been tested {#tested}

Geometer has so far been used mostly by its own team. Your reports decide what is fixed first.

- The files of release 0.2.5 were installed, upgraded from 0.2.4, rolled back and uninstalled on a Mac with Apple silicon, and in containers for Linux arm64 and Linux x86_64. The x86_64 files ran under emulation.
- On the Mac, a check of the practice agent ran with the released files. The Linux containers had no Docker, so no check was run in them. Checks on Linux have so far been run from source builds and not from the released files.
- Starting a stopped Docker Desktop or Colima with `geo doctor --fix`, installing Colima with Homebrew, and downloading Ollama and its model on a computer without them have not been tested for real.
- The framework support listed on [What Geometer works with](/agents/works-with/) was tested on small agents written for the purpose, one for each framework, and on Geometer's own open agents. Most public example projects of those frameworks that were tried could not run for their own reasons, such as an old dependency that does not install, and the check said so instead of passing them.
- `geo mcp wrap`, `geo mcp try`, `geo mcp record` and `geo mcp twin` were tried against the simulated services and small agents, never against the real services. Recording a model's answers through an `https` provider was tested only against a local stand-in, not against a real provider.
- The setting for your coding assistant was tried with Claude Code. The Cursor setting follows Cursor's documentation and has not been tried in Cursor itself.
- The cases were written and run by the people who built Geometer. They show that the checked behaviour worked on that machine on that day.

## Which agents it can check {#agents}

- Geometer checks agents whose tools it can find and simulate. When it cannot, it says what is missing instead of reporting a clean result.
- Outside services are simulated. A check shows how your agent behaves against those stand-ins, not against the real services.
- Your agent's model is answered by a stand-in, so a check shows how your application behaves, not how a real model behaves. `geo model-upgrade` and `geo stability` can use a real model you choose.
- For agents whose tools run inside the agent's own process, Geometer observes and controls the tool calls through the framework's hooks. Their effects stay unconfirmed unless they reach a service that Geometer's simulated tools answer.
- [What Geometer works with](/agents/works-with/) lists each framework as Supported, Partial or Not yet. Supported means a real agent of that kind was checked from start to finish, not that every agent of that kind works. Java, .NET and Go frameworks are Not yet, and MCP servers started with `npx` or `uvx` are Partial.
- Hosted tools (a provider's web search or code execution) and the built-in tools of the Claude Code process behind the Claude Agent SDK are not observed. A turn's parallel tool calls are let through one at a time, so behaviour that depends on tools running together is not reproduced.
- A framework version the hooks were not tested with still runs, and the report says it was not tested.

## Faults and situations {#faults}

- The fault kinds are a lost reply, a lost request, a partial effect, a lost acknowledgement, and a crash and restart. Duplicate delivery of a request is not modelled, and the report names the other things it does not model.
- A crash is tried at most once for each run and only where the agent is waiting at a call, and the agent restarts at once with the same command.
- A partial effect applies only to a call that declares its parts, and is simulated by the recording tool double.
- A lost request is seen by the agent as a closed connection.
- The faults-tried summary and the conditions are summaries of what was stored. Each says what it did not look at. Coverage is shown as lists, never as a score.

## MCP, simulated services and twins {#mcp}

- The ready-made simulated services are the payments pack (Stripe and Adyen). Each is a simulation modelled on the provider's public documentation, never the real service, and it covers only part of what the provider offers. The report says "simulated" wherever the provider appears.
- A try uses one pack at a time, and a call to a tool the pack does not simulate gets an error that says so. The partial-effect fault is not available in `geo mcp try`, because no tool of the payments pack takes a list of parts.
- A try is a live look. Your agent and your model are not controlled, so a second try can go differently. A kept try replays the recorded model answers exactly, so an agent whose prompt holds a value that changes from run to run (a time, a random id) will not match its recording, and the replay says so.
- A mode is read when a wrapped server starts, so restart your agent or assistant after wrapping, trying or recording.
- A twin knows only what the recorded session showed. A call it never saw gets "not simulated: not in the recording", and a check with such a call says it could not tell. In `geo check` a twin answers an MCP server reached by an `http` address, not a stdio server. Recording hides secrets by their shape (keys, tokens, card numbers, email addresses), so read a recording before you share it. While recording, the real server is called, with real effects.
- Servers defined in code (`MCPServerStdio`, `MCPClient`, `MultiServerMCPClient`) are not edited by `geo mcp wrap`, which prints the change to make by hand. See [Put Geometer in front of your MCP servers](/agents/mcp-wrap/).

## Guard {#guard}

- Guard is for production. It protects only the calls that go through it.
- Start with Guard watching, read what it would have blocked, then switch it to blocking.
- No outside company has reviewed Guard yet, and no result of a long load test is published.
- `geo guard stop` waits for Guard to finish the calls it holds and says so if one does not exit. It cannot stop a Guard it did not start (a login item or a container); it says that too.
- **The Guard in the shop image needs Geometer's licence.** It refuses to start a shop's configuration that has no `[licence]` block. A server you pair gets one trial of 30 days for up to three client businesses; after a lease ends or when none lists a shop, Guard takes no new work for it but still lets refunds, cancellations and reads through. The `geo-guard` in the terminal download has no licence check and is for trying agents on your own computer.
- It runs as its own program. It starts again after a crash only if you started it with `--supervise` or as a login item.
- Evidence of Guard from one computer does not show that it works with a provider or at production scale.

## Authority and certificates {#authority}

- Names you type, such as an approver's, are stored as typed. This computer has no accounts, so Geometer cannot verify who you are.
- Certificates are signed with a key made on your computer, so they show integrity, not who issued them. Nobody else has checked them.
- Geometer's hosted models are not available yet. Certificate links are built but not switched on (no service is set up yet). A hosted trust page, shared sign-offs, reviewer comments and questionnaire answers are not part of this release.
- The browser verifier on this site checks the integrity of evidence packs. For certificates, use the open `geo-verify`. See [Check a signed record yourself](/agents/verify-records/).

## Terms {#terms}

`geo`, `geo-guard` and `geo-verify` 0.2.5 and their container images are open source under the [Apache License, Version 2.0](https://github.com/GeometerLabs/geometer-core/blob/main/LICENSE). Release 0.1.0 and its container images are free to use under the [Geometer terms, Version 1.0](https://github.com/GeometerLabs/geometer/blob/main/TERMS.md). Keep copies of anything important elsewhere, because records can be lost if a version changes or a computer fails. A finding, a clean result or a certificate from Geometer is evidence about what was checked. It does not promise anything about your agent's behaviour.

## Release notes and downloads {#notes}

Earlier releases stay on the releases page.

- [Release notes on GitHub](https://github.com/GeometerLabs/geometer/releases) (Every release, with its files and checksums.)
- [The download page](https://agents.geometer.dev/downloads/) (Files, digests and install steps for the latest release.)
- [Report a problem](https://github.com/GeometerLabs/geometer/issues/new/choose) (Tell us what goes wrong.)
