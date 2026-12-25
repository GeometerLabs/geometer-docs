---
title: "Plugins"
description: "Ready-made rules for one kind of job, such as code changes, alerts at night or customer interviews."
---

A plugin is a ready set of rules for one kind of job. The rules say what AI does on its own, what needs approval and what is blocked. You install a plugin as a few files in your project, and then you change the rules to fit your team.

A plugin does not sign in to GitHub, Slack or any other tool, and it does not stop anything by itself. [What plugins do not do](#boundaries) says more.

If you do not know where to begin, take [Alerts and approvals](#alerts-and-approvals). It is the set to start with.

## Find your plugin {#find}

| Tool you use | Plugin |
| --- | --- |
| GitHub, GitLab, Claude Code, Cursor, Antigravity | [Code changes](#pr-assumption-lens) |
| GitHub, Linear, Jira, with several AIs at work | [Two AIs on one project](#intent-collision-radar) |
| Claude, Cursor, VS Code, with MCP tools | [Steps AI takes in your tools](#legible-handoff) |
| Slack, Microsoft Teams, PagerDuty, Linear | [Alerts at night](#calm-oncall) |
| VS Code, JetBrains, Claude Code, Geometer Workspace | [Practice for approvers](#operator-flight-check) |
| Zoom and Meet transcripts, Dovetail, Linear, Notion | [Customer interviews](#bracket-research) |
| Google Docs, Notion, Obsidian, Claude, ChatGPT | [Reports and memos](#reality-anchor) |
| Browser, Obsidian, Raycast, wearables | [Private notes](#sovereign-second-brain) |
| LiveKit, Pipecat, Vapi, WhatsApp Voice, kiosks | [Calls and kiosks](#voice-tempo-guard) |
| ROS 2, NVIDIA Isaac Sim, Unity, OpenXR | [Robots near people, in a simulation](#proxemic-affordance-sim) |

## Start with a set {#combined-modules}

A set is several plugins in one rules file. It holds all of their rules, and the strictest answer wins. When something is not known, the action needs approval.

### Alerts and approvals {#alerts-and-approvals}

For teams whose AI raises alerts and asks people to approve steps. It is made of [Alerts at night](#calm-oncall), [Steps AI takes in your tools](#legible-handoff) and [Practice for approvers](#operator-flight-check).

- **Goes ahead** Collecting alert details, labelling minor alerts, and steps you can undo that rest on checked facts.
- **Needs approval** Serious alerts, steps that cannot be undone or rest on a guess, and sign-off by a person who still has to practise.
- **Blocked** Closing a serious alert alone, trying again blindly, and counting practice that nobody did.

```sh
npx @geometer/init plugins install combo.active-oversight
```

### Software {#software}

For teams whose AI writes code. It is made of [Code changes](#pr-assumption-lens), [Two AIs on one project](#intent-collision-radar) and [Steps AI takes in your tools](#legible-handoff).

- **Goes ahead** Small changes with nothing guessed, where each AI keeps to its own part.
- **Needs approval** Changes to sign-in, billing or the database, two AIs on the same part, and steps that cannot be undone.
- **Blocked** Skipping the automatic checks, reading live passwords, replacing another job's rules, and trying again blindly.

```sh
npx @geometer/init plugins install combo.software-factory
```

### Research and writing {#research-and-writing}

For teams that turn interviews and notes into reports. It is made of [Customer interviews](#bracket-research), [Reports and memos](#reality-anchor) and [Private notes](#sovereign-second-brain).

- **Goes ahead** Exact quotes with their source, text where every claim has a source, and notes that are locked or have the names hidden.
- **Needs approval** A summary that leaves out what a few people said, claims without a source, and notes about a person whose deletion is not confirmed.
- **Blocked** Quotes without a source, an opinion shown as a fact, and plain notes or names sent to an outside AI.

```sh
npx @geometer/init plugins install combo.traceable-truth
```

### Calls and robots {#calls-and-robots}

For voice desks, kiosks and service robots. It is made of [Calls and kiosks](#voice-tempo-guard), [Robots near people](#proxemic-affordance-sim) and [Steps AI takes in your tools](#legible-handoff).

- **Goes ahead** Answers at the caller's pace, robot movement with enough space, and steps you can undo.
- **Needs approval** A caller who hesitates, a robot that comes close or moves fast, and steps that cannot be undone.
- **Blocked** Naming a medicine dose, pushing a sale, moving on an old sensor reading, and trying again blindly.

```sh
npx @geometer/init plugins install combo.embodied-service
```

## The ten plugins {#standalone-plugins}

Each plugin has a short id, such as `calm-oncall`. You type that id to install it.

### Code {#engineering}

#### Code changes {#pr-assumption-lens}

`pr-assumption-lens` is for GitHub, GitLab, Claude Code, Cursor and Antigravity.

- **Goes ahead** Small changes with nothing guessed.
- **Needs approval** Changes to sign-in, billing, the database or the automatic checks. Also changes to more files than your limit, and anything the AI guessed.
- **Blocked** Skipping the automatic checks, reading live passwords, or reaching outside the project.

#### Two AIs on one project {#intent-collision-radar}

`intent-collision-radar` is for GitHub, Linear and Jira.

- **Goes ahead** Each AI works on its own part, under the agreed rules.
- **Needs approval** Two of them change the same part or the same rules. Both owners agree first.
- **Blocked** Quietly replacing the rules that another job uses.

### Steps, alerts and practice {#delegation}

#### Steps AI takes in your tools {#legible-handoff}

`legible-handoff` is for Claude Desktop, Claude Code, Cursor, Antigravity and VS Code.

- **Goes ahead** Steps you can undo, within your limits and based on checked facts.
- **Needs approval** Steps you cannot undo, and steps based on a guess. After many quick approvals in a row, the person must also confirm what will happen.
- **Blocked** Trying again when nobody knows whether the first try worked.

#### Alerts at night {#calm-oncall}

`calm-oncall` is for Slack, Microsoft Teams, PagerDuty and Linear.

- **Goes ahead** Collecting details and labelling minor alerts, within the number of interruptions you allow in an hour.
- **Needs approval** Serious alerts, as one short card for the person on duty. Past the hourly number, minor alerts are grouped together.
- **Blocked** Closing a serious alert without a person's decision.

#### Practice for approvers {#operator-flight-check}

`operator-flight-check` is for VS Code, JetBrains, Claude Code and Geometer Workspace. A practice is a short exercise in which something goes wrong on purpose.

- **Goes ahead** A person who has done the required practice passes the check.
- **Needs approval** A person who still has to practise gets a short exercise before signing off large actions.
- **Blocked** Counting a practice that nobody did, or giving the AI more room on its own.

### Research, reports and notes {#research}

#### Customer interviews {#bracket-research}

`bracket-research` is for Zoom and Meet transcripts, Dovetail, Linear and Notion.

- **Goes ahead** Exact quotes with their source, kept apart from what somebody thinks they mean.
- **Needs approval** A summary that leaves out what a few customers said.
- **Blocked** Quotes without a source, or opposite experiences merged into one claim.

#### Reports and memos {#reality-anchor}

`reality-anchor` is for Google Docs, Notion, Obsidian, Claude and ChatGPT.

- **Goes ahead** Text in which every claim has a source.
- **Needs approval** Claims without a source, open questions, and answers that only agree with you.
- **Blocked** Showing an opinion or an unchecked reference as a fact.

#### Private notes {#sovereign-second-brain}

`sovereign-second-brain` is for a browser extension, Obsidian, Raycast and wearables.

- **Goes ahead** Notes that are locked (encrypted) or have the names hidden.
- **Needs approval** Reading notes about a person while their deletion is not confirmed.
- **Blocked** Plain notes where locking is required, or names sent to an outside AI.

### Calls, kiosks and robots {#embodied}

#### Calls and kiosks {#voice-tempo-guard}

`voice-tempo-guard` is for LiveKit, Pipecat, Vapi, WhatsApp Voice and kiosks.

- **Goes ahead** Answers at the caller's pace that keep to the speech rules.
- **Needs approval** A caller who hesitates while the AI talks fast. The AI slows down and offers a person.
- **Blocked** Naming a medicine dose, pushing a sale, or claiming that only the AI can help.

#### Robots near people {#proxemic-affordance-sim}

`proxemic-affordance-sim` is for ROS 2, NVIDIA Isaac Sim, Unity and OpenXR. It is for a simulation or a replay, before there is a real machine.

- **Goes ahead** Enough space and a fresh sensor reading.
- **Needs approval** Coming close or moving fast. The robot slows down and a person reviews it.
- **Blocked** An old sensor reading, or coming closer to a person than the stop distance.

## Install a plugin {#install}

You need [Node.js](https://nodejs.org/) 18 or newer. Go to your project folder and run the command with the id of a set or a plugin.

```sh
npx @geometer/init plugins install combo.active-oversight
```

It prints this. The digest is a fingerprint of the rules, so yours is different if the rules are different.

```text wrap
Installed Active Human Oversight — Combined Geometer Plugin Module into .geometer-plugins/
  Active Plugins (3): legible-handoff, calm-oncall, operator-flight-check
  Charter Digest: sha256:a3c38a1ab6ab84ffc75cb46dc1d02855689c0b21ad79d2f410ea2c1739a32335
  Files written: geometer.charter.json, plugin-bundle.json, mcp.config.json
Next: confirm limits and owner details in geometer.charter.json before rollout.
```

The folder `.geometer-plugins` now holds three files. Add `--out <dir>` to choose another folder.

| File | What it holds |
| --- | --- |
| `geometer.charter.json` | The rules, written as plain sentences in the [Charter format](/standard/charter/). |
| `plugin-bundle.json` | Which sets and plugins you chose. |
| `mcp.config.json` | Settings for AI tools that speak MCP, a common way to connect AI tools to other programs. |

Then do these three things.

1. **Make the rules yours.** Open `geometer.charter.json`. Replace the example owner and the address `assurance-owner@example.com`, and change any sentence that does not fit. Running `install` again replaces the three files, so keep a copy of your changes.
2. **Check the file.** If you have [Geometer installed](/agents/install/), run `geo charter validate .geometer-plugins/geometer.charter.json`. It says whether the file has the right form.
3. **Connect your AI tool.** Copy the `geometer-charter` entry from `mcp.config.json` into the tool's MCP settings. Leave out the entry `geometer-local-relay`: the current `geo` program does not accept the option that it uses.

## Combine your own {#custom-combinations}

Name any mix of sets and plugins. `compose` only shows the result, and `install` writes the files.

```sh
npx @geometer/init plugins list
npx @geometer/init plugins combos
npx @geometer/init plugins compose combo.software-factory reality-anchor
npx @geometer/init plugins install combo.software-factory reality-anchor
```

`list` shows the ten plugins and `combos` shows the four sets. `compose` prints the whole rules file with its digest, so you can read it before anything is written.

## Use it from an AI assistant {#remote-mcp}

You can ask an assistant such as Claude or Cursor to put the rules together for you. Add Geometer's MCP server to it. In Claude Code, run this.

```sh
claude mcp add --transport http geometer-charter https://mcp.geometer.dev/mcp
```

Other tools take the address `https://mcp.geometer.dev/mcp`. The server writes no files, and it does not store or log what you send.

| Tool | What it does |
| --- | --- |
| `plugin_catalog` | Lists the ten plugins and the four sets. |
| `plugin_compose` | Combines your choice and returns the rules file, its digest and the MCP settings. |
| `handoff_preview` | Takes what is checked, guessed and unknown about one step, and whether it can be undone. It answers with a place, `goes_ahead` or `waits_for_person` (goes ahead or needs approval), and the reason. |

`handoff_preview` is a preview. It does not read the sentences in your rules file, so it never answers `stopped` (blocked).

## What else supports plugins {#stack-upgrades}

This part is for your technical team.

<details>
<summary>In technical terms</summary>

- **A Go version of the ten rule sets.** It is in [`packs/plugins`](https://github.com/GeometerLabs/geometer-packs/tree/main/packs/plugins). Your code gives it the facts of one action, and it answers `allow`, `require_human` or `deny`. With several plugins the strictest answer wins, and an unknown never becomes `allow`. The install commands on this page do not run it. Its robot rules use 45 cm as the stop distance and 90 cm as the comfort distance, unless you give others.
- **Held approvals in Geometer Workspace.** A held action can show why it was held, with checked facts apart from the AI's guesses. In the Workspace demo, approving a step that cannot be undone is refused with `409 consequence_confirmation_required` if the reviewer is rushing and has not confirmed the result.
- **Counts about the people who approve.** Workspace benchmark records can carry the number of interruptions, false alarms, unclear handovers and minutes spent working out what happened.
- **Practice records.** Workspace keeps the number of practices for each reviewer at `/api/v1/readiness`.

</details>

## What plugins do not do {#boundaries}

- **They do not connect to your tools.** A plugin does not log in to GitHub, Slack, PagerDuty or any other service.
- **They do not stop anything by themselves.** The rules are sentences for people and AI tools to follow. [Guard](/agents/guard/) can hold or block an action, but it does not turn these sentences into its limits. You [set Guard's limits](/agents/guard-limits-spec/) yourself.
- **They do not see around a check.** A manual git push, a direct database query or a change in a web console passes by. Each rules file lists such gaps under `coverage.exclusions`.
- **They do not check that a source is right.** A claim with a source can still be wrong.
- **The robot rules do not control a real machine.** They are for a simulation or a replay.

## Where the source is {#source}

The code is open under the Apache-2.0 licence.

| Part | Where it is |
| --- | --- |
| The rules of the plugins and sets | [`geometer-sdk/plugins`](https://github.com/GeometerLabs/geometer-sdk/tree/main/plugins) |
| The `plugins` commands | [`geometer-sdk/packages/init`](https://github.com/GeometerLabs/geometer-sdk/tree/main/packages/init) |
| The MCP server | [`geometer-sdk/mcp-charter-worker`](https://github.com/GeometerLabs/geometer-sdk/tree/main/mcp-charter-worker) |
| The Go version | [`geometer-packs/packs/plugins`](https://github.com/GeometerLabs/geometer-packs/tree/main/packs/plugins) |
