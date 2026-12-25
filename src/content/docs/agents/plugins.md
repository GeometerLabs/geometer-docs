---
title: "Plugins and combined modules"
description: "Install any of Geometer's ten standalone plugins or four pre-built combined modules across GitHub, Claude, Cursor, Antigravity, Slack, PagerDuty, transcripts, LiveKit and ROS 2."
---

Teams rarely replace GitHub, Slack, Cursor, Claude, Zoom or ROS 2 to put rules around AI. Each Geometer plugin drops into one place where human oversight, context or skill breaks down—and **combined modules** pair several plugins under one shared [`geometer.charter/1`](/standard/charter/) rules file.

Browse the interactive overview at [`geometer.dev/plugins/`](https://geometer.dev/plugins/).

## Four ready-made combined modules {#combined-modules}

Every plugin maps an action onto the same three places:

- **Goes ahead** (`allow`) — inside your declared rules, with zero open unknowns.
- **Waits for a person** (`require_human`) — crosses onto the line, carries unchecked agent assumptions, or lacks a prior confirmation.
- **Stopped** (`deny`) — violates a hard rule or has malformed inputs (fails closed).

When you combine plugins, **the strictest place wins** (`stopped` overrides `waits_for_person`, `waits_for_person` overrides `goes_ahead`, and an unknown outcome never promotes to `goes_ahead`).

| Combined module ID | Name | Included plugins | Best for |
| --- | --- | --- | --- |
| `combo.active-oversight` | **Active human oversight** | `legible-handoff` + `calm-oncall` + `operator-flight-check` | SecOps, SRE, platform and finance teams that need fatigue-aware approvals paired with recurring fault drills |
| `combo.software-factory` | **Bounded software factory** | `pr-assumption-lens` + `intent-collision-radar` + `legible-handoff` | Engineering teams running Claude Code, Cursor, Antigravity and GitHub coding agents in parallel |
| `combo.traceable-truth` | **Traceable product and clinical truth** | `bracket-research` + `reality-anchor` + `sovereign-second-brain` | MedTech human-factors researchers, clinical ops, UX discovery and strategy teams |
| `combo.embodied-service` | **Embodied and voice service envelope** | `voice-tempo-guard` + `proxemic-affordance-sim` + `legible-handoff` | Voice desks, clinic/hotel kiosks, wearables, XR builders and service robotics teams |

Install any preset into a project folder with one command (requires Node 22.12+ and no global install):

```sh
npx @geometer/init plugins install combo.active-oversight --out ./.geometer-plugins
```

This writes three files:

1. `geometer.charter.json` — schema-checked `geometer.charter/1` uniting every included plugin's allowed actions, human-handoff rules, disallowed actions, required fault checks and explicit exclusions, with a deterministic SHA-256 digest.
2. `plugin-bundle.json` — manifest listing the active plugins, target surfaces and composition lattice.
3. `mcp.config.json` — ready-to-merge MCP client configuration for Claude Code, Cursor, VS Code or Antigravity.

## All ten standalone plugins {#standalone-plugins}

Install any plugin by itself with `npx @geometer/init plugins install <plugin-id>`, or combine any mix of IDs.

### Coding, pull requests and team branches {#engineering}

- **`pr-assumption-lens` (Assumption and blast-radius PR lens)** — *GitHub, GitLab, Claude Code, Cursor, Antigravity.* Separates mechanical edits from protected paths (`auth/`, `billing/`, `migrations/`, `.github/workflows/`), file-count caps and unchecked agent assumptions so senior reviewers focus on the lines that change system authority.
- **`intent-collision-radar` (Intent drift and collision radar)** — *GitHub, Linear, Jira, multi-agent workspaces.* Detects when two parallel background agent branches modify overlapping schemas, contracts or pinned Charter boundaries before merge.

### Tool handoffs, on-call alerts and reviewer readiness {#delegation}

- **`legible-handoff` (Legible handoff MCP relay)** — *Claude Desktop, Claude Code, Cursor, Antigravity, VS Code MCP.* Displays anchored facts (`world` and `observation` digests) beside unchecked agent assumptions on held calls, and requires explicit consequence confirmation during rapid approval streaks (5+ rapid clicks or sub-1.5s dwell on irreversible actions).
- **`calm-oncall` (Calm on-call supervisor)** — *Slack, Microsoft Teams, PagerDuty, Linear.* Formats high-severity escalations into a 10-second orienting card (*what changed*, *what was ruled out*, *why automation paused*) and throttles lower-priority pings once the hourly interrupt budget is reached.
- **`operator-flight-check` (Operator flight-check)** — *VS Code, JetBrains, Claude Code, Geometer Workspace.* Runs 3-minute fault-injection drills (`timeout_after_effect`, `duplicate_delivery`, `stale_state`, `crash_restart`) and tracks raw unaided completion counts before high-impact approval shifts.

### Customer interviews, documents and private notes {#research}

- **`bracket-research` (Bracket lived-friction extractor)** — *Zoom/Meet transcripts, Dovetail, Linear, Notion, MedTech.* Powered by `geometer-memory`'s phenomenological bracketing kernel (`memory_core::bracket`): anchors verbatim quotes and detected friction markers (hesitations, workarounds, alarm fatigue) in `observation`, isolates interpretations in `opinion`, and preserves minority friction outliers against single-summary collapse.
- **`reality-anchor` (Reality anchor)** — *Google Docs, Notion, Obsidian, Claude & ChatGPT MCP.* Tags every factual claim in an AI-assisted memo by epistemic plane (`world`, `observation`, `opinion` or `unknown`) and flags prompt-echoing sycophancy for human counterfactual review.
- **`sovereign-second-brain` (Sovereign second-brain guard)** — *Browser, Obsidian, Raycast, personal wearables.* Pairs device-held `Vault` (`gtv1.`) encryption and `Masked AI` PII redaction with signed erasure receipts (`forget`).

### Voice desks, kiosks and physical spaces {#embodied}

- **`voice-tempo-guard` (Tempo and relational voice guard)** — *LiveKit, Pipecat, Vapi, WhatsApp Voice, service kiosks.* Slows outbound speech pace when a listener hesitates repeatedly, and blocks clinical dosage directives, financial upsell pressure or claims of human exclusivity.
- **`proxemic-affordance-sim` (Proxemic and affordance simulator)** — *ROS 2, NVIDIA Isaac Sim, Unity, OpenXR / WebXR.* Replays `.mcap` and XR telemetry logs against human peripersonal comfort clearance, approach speed ceilings and stale-sensor stops before hardware ships.

## Build a custom combination {#custom-combinations}

Pass any mix of pre-built `combo.*` IDs and standalone plugin IDs to `compose` (preview only) or `install`:

```sh
# List all 10 plugins and 4 pre-built combined modules
npx @geometer/init plugins list
npx @geometer/init plugins combos

# Preview a custom combination and its canonical SHA-256 Charter digest
npx @geometer/init plugins compose combo.software-factory reality-anchor

# Write the combined Charter, manifest and MCP config to disk
npx @geometer/init plugins install combo.software-factory reality-anchor --out ./.geometer-plugins
```

### Compose remotely over MCP (`mcp.geometer.dev`) {#remote-mcp}

If you use ChatGPT, Claude.ai, Claude Code, Cursor or Antigravity, connect the stateless remote Charter & Plugin MCP server (`https://mcp.geometer.dev/mcp` — zero data retention, zero request-body logging):

- `plugin_catalog` — list all 10 plugins and 4 combined modules (with optional category filtering).
- `plugin_compose` — combine any selection into a `geometer.charter/1` YAML, canonical JSON, SHA-256 digest and MCP config.
- `handoff_preview` — preview where a proposed action lands on the three-place line (`goes_ahead`, `waits_for_person` or `stopped`), separating anchored facts from assumptions and unknowns.
- `ui://geometer/line-hud` — embeddable MCP App HTML HUD showing the three places on the line and active combined modules.

## Stack upgrades in `geo-workspace` and `geometer-packs` {#stack-upgrades}

All plugins compose directly with Geometer's core engine and enterprise workspace:

1. **Pure-Go deterministic plugin kernel (`geometer-packs/packs/plugins`):** Zero-dependency Go implementation of all 10 plugins, `ComposeModules(...)`, and `PrebuiltCombos()`, passing `layercheck` purity gates with explicit `Now time.Time` parameters.
2. **Anti-rubber-stamp `202 Held` approvals (`geo-workspace`):** Every held action displays `boundary_delta` (*why the action crossed onto the line*) and splits `anchored_facts` from `agent_assumptions`. Approving an irreversible call during a rapid streak without `consequence_confirmed: true` returns `409 Conflict` (`consequence_confirmation_required`).
3. **Supervisor cognitive-tax counts in `geo bench`:** Side-by-side candidate benchmarks track raw human-supervision counts (`interrupt_count`, `false_alarm_holds`, `ambiguous_handoffs`, `human_reconstruction_minutes`) alongside confirmed completions—never synthetic grades.
4. **Operator readiness API (`/api/v1/readiness`):** Records raw unaided and assisted fault-drill counts per human reviewer so teams can verify human readiness alongside agent rules.

## Explicit boundaries {#boundaries}

- **Out-of-band actions are not covered:** Manual git pushes, direct SQL queries or console actions that bypass the relay or guard are outside plugin enforcement and are listed under `coverage.exclusions`.
- **Count, never grade:** Readiness drills, vigilance streaks, interview outliers and benchmarks report exact integer counts—never percentage safety scores or letter grades.
- **Private by default:** Retention, replay, training and sharing stay disabled unless separately authorized by the customer, and only the named human owner can widen a Charter limit.
