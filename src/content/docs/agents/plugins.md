---
title: "Plugins and combined modules"
description: "Install any of Geometer's ten standalone Legible Agency plugins or four pre-built combined modules across GitHub, Claude, Cursor, Antigravity, Slack, PagerDuty, transcripts, LiveKit, and ROS 2."
---

Teams rarely replace GitHub, Slack, Cursor, Claude, Zoom, or ROS 2 to put rules around AI. Each Geometer plugin drops into one surface where human comprehension, attention, trust, or diagnostic skill breaks down—and **pre-built combined modules** unite multiple plugins under one shared [`geometer.charter/1`](/standard/charter/) specification.

Browse the interactive catalog at [`geometer.dev/plugins/`](https://geometer.dev/plugins/).

## Four pre-built combined modules {#combined-modules}

Every plugin maps an action onto the same three places on the line:

- **Goes ahead** (`allow`) — inside your declared limits, with zero open unknowns.
- **Waits for a person** (`require_human`) — lands on the line, carries unchecked agent assumptions, or lacks confirmation of a prior effect.
- **Stopped** (`deny`) — violates a hard invariant or carries malformed inputs (fails closed).

When plugins are combined, **the strictest place wins** (`stopped` overrides `waits_for_person`, `waits_for_person` overrides `goes_ahead`, and an unknown outcome never promotes to `goes_ahead`).

| Combined module ID | Name | Included plugins | Target workflows |
| --- | --- | --- | --- |
| `combo.active-oversight` | **Active Human Oversight** | `legible-handoff` + `calm-oncall` + `operator-flight-check` | SecOps, SRE, platform, and finance teams pairing fatigue-aware approvals with recurring fault drills |
| `combo.software-factory` | **Bounded Software Factory** | `pr-assumption-lens` + `intent-collision-radar` + `legible-handoff` | Engineering teams running Claude Code, Cursor, Antigravity, and GitHub coding agents in parallel |
| `combo.traceable-truth` | **Traceable Product & Clinical Truth** | `bracket-research` + `reality-anchor` + `sovereign-second-brain` | MedTech human-factors researchers, clinical ops, UX discovery, and strategy teams |
| `combo.embodied-service` | **Embodied & Voice Service Envelope** | `voice-tempo-guard` + `proxemic-affordance-sim` + `legible-handoff` | Voice desks, clinic/hotel kiosks, wearables, XR builders, and service robotics OEMs |

Install any pre-built combined module in one command:

```sh
npx @geometer/init plugins install combo.active-oversight --out ./.geometer-plugins
```

This generates:

1. `geometer.charter.json` — schema-checked `geometer.charter/1` uniting every selected plugin's `allow`, `require_human`, `forbid`, `required_faults`, `covered_paths`, and `exclusions`, with a canonical SHA-256 digest.
2. `plugin-bundle.json` — portable bundle manifest listing constituent plugins, target surfaces, and composition lattice.
3. `mcp.config.json` — MCP client configuration ready for Claude Code, Cursor, VS Code, or Antigravity.

## All ten standalone plugins {#standalone-plugins}

Install any plugin individually (`npx @geometer/init plugins install <plugin-id>`) or combine arbitrary IDs.

### Coding, pull requests & team branches {#engineering}

- **`pr-assumption-lens` (Assumption & Blast-Radius PR Lens)** — *GitHub, GitLab, Claude Code, Cursor, Antigravity.* Separates routine edits from protected paths (`auth/`, `billing/`, `migrations/`, `.github/workflows/`), file-count caps, and unchecked agent assumptions.
- **`intent-collision-radar` (Intent Drift & Collision Radar)** — *GitHub, Linear, Jira, Multi-Agent Workspaces.* Holds merges when parallel background agent branches touch overlapping schemas, contracts, or pinned Charter digests.

### Tool handoffs, on-call alerts & reviewer readiness {#delegation}

- **`legible-handoff` (Legible Handoff MCP Relay)** — *Claude Desktop, Claude Code, Cursor, Antigravity, VS Code MCP.* Shows anchored facts (`world` and `observation` digests) beside agent assumptions on held calls, and requires explicit consequence confirmation during rapid approval streaks.
- **`calm-oncall` (Calm On-Call Supervisor)** — *Slack, Microsoft Teams, PagerDuty, Linear.* Structures urgent escalations into a 10-second orienting card and throttles lower-priority pings once the hourly responder interrupt budget is reached.
- **`operator-flight-check` (Operator Flight-Check)** — *VS Code, JetBrains, Claude Code, Geometer Workspace.* Runs 3-minute fault-injection drills (`timeout_after_effect`, `duplicate_delivery`, `stale_state`, `crash_restart`) and tracks raw unaided drill counts for human approvers.

### Customer interviews, documents & private notes {#research}

- **`bracket-research` (Bracket — Lived-Friction Extractor)** — *Zoom/Meet transcripts, Dovetail, Linear, Notion, MedTech.* Backed by `geometer-memory`'s `memory_core::bracket` module: anchors verbatim quotes and detected friction signals (hesitation, workaround, alarm fatigue) in `observation`, isolates interpretations in `opinion`, and preserves minority friction outliers against single-summary collapse.
- **`reality-anchor` (Reality Anchor)** — *Google Docs, Notion, Obsidian, Claude & ChatGPT MCP.* Tags every claim in an AI-assisted brief by epistemic plane (`world`, `observation`, `opinion`, or `unknown`) and flags prompt-echoing agreement for human counterfactual review.
- **`sovereign-second-brain` (Sovereign Second-Brain Guard)** — *Browser, Obsidian, Raycast, Personal Wearables.* Protects saved notes under device-held `Vault` (`gtv1.`) keys or `Masked AI` PII redaction with signed erasure receipts (`forget`).

### Voice desks, kiosks & physical spaces {#embodied}

- **`voice-tempo-guard` (Tempo & Relational Voice Guard)** — *LiveKit, Pipecat, Vapi, WhatsApp Voice, Service Kiosks.* Slows outbound speech pace when a speaker hesitates and blocks clinical dosage directives, financial upsell pressure, or human-exclusivity claims.
- **`proxemic-affordance-sim` (Proxemic & Affordance Sim)** — *ROS 2, NVIDIA Isaac Sim, Unity, OpenXR / WebXR.* Replays `.mcap` and XR telemetry logs against human peripersonal comfort clearance, approach speed ceilings, and stale-sensor stops before hardware ships.

## Custom composition & remote MCP {#custom-combinations}

Combine any preset with additional plugins offline from the CLI:

```sh
npx @geometer/init plugins list
npx @geometer/init plugins combos
npx @geometer/init plugins compose combo.software-factory reality-anchor
npx @geometer/init plugins install combo.software-factory reality-anchor --out ./.geometer-plugins
```

Or connect any Streamable HTTP MCP client to `https://mcp.geometer.dev/mcp` (stateless, zero data retention) to call:

- `plugin_catalog` — inspect all 10 plugins and 4 combined modules.
- `plugin_compose` — generate a combined `geometer.charter/1` YAML, canonical JSON, SHA-256 digest, and MCP config.
- `handoff_preview` — evaluate where an action lands on the three-place line (`goes_ahead`, `waits_for_person`, `stopped`).
- `ui://geometer/line-hud` — interactive MCP App boundary HUD.

## Workspace & benchmark upgrades {#stack-upgrades}

- **Pure-Go kernel (`geometer-packs/packs/plugins`):** Stdlib-only deterministic evaluation for all 10 plugins and 4 combined modules (`ComposeModules`, `PrebuiltCombos`), verified by `layercheck`.
- **Anti-rubber-stamp `202 Held` cards (`geo-workspace`):** Surfaces `boundary_delta`, splits `anchored_facts` vs. `agent_assumptions`, records raw `VigilanceTelemetry` counts, and requires `consequence_confirmed: true` on irreversible calls during rapid streaks.
- **Supervisor load counts in `geo bench`:** Reports raw `interrupt_count`, `false_alarm_holds`, `ambiguous_handoffs`, and `human_reconstruction_minutes` alongside confirmed completions (*count, never grade*).
- **Operator readiness (`/api/v1/readiness`):** Tracks raw unaided and assisted fault-drill counts per human reviewer.

See [Orchestrator-agnostic integrations](/agents/integrations/) for connecting `geo-guard` and `geo-mcp-relay` to your runtime.
