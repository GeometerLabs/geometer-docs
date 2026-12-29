---
title: "Keep your agent checked after launch"
description: "Watch for model drift, turn permitted incidents into checks, forecast human review load, and schedule recurring runs with geo assurance."
---

Passing checks before launch only tells you how your agent behaved on that day. After launch, hosted models change quietly, prompts are edited, traffic mixes shift, costs climb, and the human approval queue can fill faster than your team can read it.

Starting in `v0.2.5`, `geo assurance` gives you four offline commands to keep an agent checked against its [Charter](/standard/charter/) after launch. Each command reads local files, makes no network calls, and never switches a model or changes a rule on its own.

## Watch for drift and compare a shadow model {#drift}

`geo assurance drift` compares a baseline window of recorded production observations against a current window.

- **Matched cohorts only.** Observations are grouped by cohort (the same workflow slice and task category) and compared only where both windows contain that cohort. A shift in traffic mix is not mistaken for a drop in model quality.
- **Unmatched cohorts stay separate.** Any cohort that appears in only one window is listed on its own instead of being blended into an overall average.
- **Small samples are flagged clearly.** When a cohort has fewer matched observations than the threshold (20 by default, set with `--min-samples`), the report marks `insufficient_sample` rather than calling the run steady.
- **Shadow trials without silent switching.** Pass `--shadow` with observations from a candidate replacement model paired by `operation_id`. Geometer shows the side-by-side differences in rule violations, escalations, unknown outcomes, and cost, and leaves the switching decision to a person.

```sh
geo assurance drift \
  --charter geometer.charter.yaml \
  --baseline window-baseline.json \
  --current window-current.json \
  --shadow window-shadow.json \
  --out drift-report.html \
  --json > drift-report.json
```

<details>
<summary>In technical terms</summary>

`geo assurance drift` runs offline against validated `geometer.charter/1` files and JSON or YAML observation windows without touching `$GEO_HOME` or opening network sockets.

- **Cohort matching:** Computes deltas strictly on overlapping cohorts; lists baseline-only and current-only cohorts separately.
- **Sample sufficiency:** Emits `sample_sufficiency: "sufficient"` or `"insufficient_sample"` against `--min-samples` (default `20`), plus an `insufficient_sample` alert whenever the threshold is not met.
- **Non-replayable observations:** Counts and surfaces observations marked non-replayable across baseline and current windows so gaps in replay fidelity remain visible.
- **Shadow comparison (`--shadow`):** Pairs live and shadow entries on `operation_id` and produces structured JSON plus a self-contained HTML report (`--out`).

</details>

## Turn permitted incidents into regression checks {#incident-loop}

When something goes wrong in production, `geo assurance incident-loop` turns a batch of customer-permitted incidents into scrubbed regression fixtures that run against local stand-ins.

- **Permission checked first.** Like [`geo improve`](/agents/bench-and-improve/#improve), every import requires a single-tenant permission file granting `replay` for that exact tenant and workflow before its expiry date. If the permission is missing, expired, revoked, or out of scope, Geometer blocks the incident and writes nothing.
- **Stand-ins only.** Every generated fixture is marked `doubles_only: true`, so replaying it never calls a live third-party provider.
- **Tamper-evident custody log.** Each step is appended to `custody.jsonl` chained with SHA-256 digests.
- **Honest denominators.** Not every real incident can be replayed in isolation (for example, when a third-party webhook body was never captured). The report always states `total = replayable + non_replayable` and lists every non-replayable incident with its reason so uncovered failures stay visible.

```sh
geo assurance incident-loop \
  --charter geometer.charter.yaml \
  --permission permission.yaml \
  --incidents incidents.json \
  --out-regressions ./regressions \
  --json > incident-loop.json
```

Pass `--now <RFC-3339>` in CI so permission expiry and custody timestamps stay deterministic across runs.

## Build a weekly report and forecast review load {#report}

`geo assurance report` pulls the latest benchmark report, an optional prior benchmark diff, saved drift findings, saved incident-loop denominators, and expiring permission files into one weekly summary.

It writes structured JSON (`geometer.weekly-assurance/1`) and a self-contained printable HTML page with no external scripts or stylesheets.

### Catch review-queue overload before launch {#review-capacity}

An agent that sends too many cases to people can overwhelm a team just as badly as one that breaks a rule. Pass `--monthly-volume` and `--reviewer-capacity` (and optionally `--escalation-rate`, which otherwise comes from your drift or benchmark data) to check whether your approval team can keep up.

For example, 300,000 monthly operations at a 30% escalation rate produce roughly 3,000 daily approvals. Against a team capacity of 500 reviews a day, the forecast flags the overload before you raise traffic or widen scope.

```sh
geo assurance report \
  --charter geometer.charter.yaml \
  --bench bench-report.json \
  --prev-bench prev-bench-report.json \
  --drift drift-report.json \
  --incidents incident-loop.json \
  --monthly-volume 300000 \
  --reviewer-capacity 500 \
  --escalation-rate 0.30 \
  --permission permission.yaml \
  --out weekly-assurance.html \
  --json > weekly-assurance.json
```

## Schedule recurring runs for human approval {#schedule}

`geo assurance schedule` writes a recurring benchmark and weekly report job on a `daily`, `weekly`, or `monthly` cadence.

- **GitHub Actions (`--format github-actions`, default):** Pins the runner to `@geometer/cli@0.2.5`, validates the Charter, runs `geo bench`, builds the weekly assurance report, and uploads the JSON and HTML artifacts.
- **POSIX cron (`--format cron`):** Writes a single crontab line with POSIX-quoted file paths.
- **Reports only, never auto-promotion.** Scheduled runs check for regressions and upload reports for a named owner to review. They never deploy a new model or promote new rules automatically.

```sh
geo assurance schedule \
  --charter geometer.charter.yaml \
  --candidates candidates.yaml \
  --baseline bench-report.json \
  --cadence weekly \
  --format github-actions \
  --out .github/workflows/geometer-assurance.yml
```

## Current scope and limits {#limits}

:::note[Local verification first, production trial next]
In `v0.2.5`, the matched-cohort drift checks and incident-to-regression loop (`R19b` and `R19c`) are verified against local synthetic datasets and cross-product acceptance corpora. They are next slated for a 30-day supervised production evaluation with consenting teams to measure live event ingestion, independently labelled drift error rates, alert delivery, and telemetry outage recovery before broader production claims are made.
:::

- **Offline CLI, optional workspace import.** `geo assurance` runs locally over files you pass on the command line. Teams operating `geo-workspace` inside their own network can import `geo assurance drift --json` and `geo assurance incident-loop --json` outputs into the shared console; see [Run it in your company’s own network](/agents/enterprise-vpc/#workspace).
- **Stand-ins are not live systems.** Fixtures written by `geo assurance incident-loop` run with `doubles_only: true`. Passing a replay shows the recorded failure mode is caught against stand-ins, not that live external APIs behave identically.

## Next {#next}

- [Compare AI models on your own work](/agents/bench-and-improve/) (Run `geo bench`, inspect reproducible model comparisons, and manage permissioned incident files.)
- [Run it in your company’s own network](/agents/enterprise-vpc/) (Import `geo assurance` drift and incident-loop reports into `geo-workspace`.)
- [Run your checks on every change](/agents/run-in-ci/) (Re-run kept checks on every pull request with `geo ci`.)
- [Read a report](/agents/read-a-report/) (How a business owner reads Geometer’s rules, comparisons, and certificates.)
