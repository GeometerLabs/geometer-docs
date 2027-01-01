---
title: "Keep your agent checked after launch"
description: "See when your agent changes after launch, repeat the test on a schedule, and plan how many reviews your team can do."
---

A test before launch tells you how your agent behaved on that day. After launch, things change. A company updates its model, somebody edits a prompt, and different work comes in. Costs can rise, and your team can get more requests for approval than it can read.

Four commands help you to notice this in time. They read files on your computer and call nobody. They never change a model or a rule by themselves.

| Command | The question it answers |
| --- | --- |
| [`geo assurance drift`](#drift) | Does the agent still decide as it did before? |
| [`geo assurance incident-loop`](#incident-loop) | Would we find a mistake again that happened once? |
| [`geo assurance report`](#report) | What changed this week, and can our team keep up with the reviews? |
| [`geo assurance schedule`](#schedule) | How do we repeat the test every week? |

## See if the agent has changed {#drift}

Keep a file with what your agent decided, for example one for each month. `geo assurance drift` compares an earlier file with a newer one.

```sh
geo assurance drift \
  --charter geometer.charter.yaml \
  --baseline december.json \
  --current january.json \
  --out drift-report.html
```

The report shows what moved, for example more broken rules, more questions to people or a higher cost.

- **It compares the same kind of work.** You sort the work into groups, such as small refunds and large refunds. A group counts only when both files have it. So a month with more large refunds does not look like a worse agent.
- **It says when there is too little data.** With fewer than 20 decisions in a group, the report says that the sample is too small. You change that number with `--min-samples`.

### Try a new model beside the old one {#shadow}

You can let a second model decide about the same work without acting on it. Add its decisions with `--shadow new-model.json`. The report puts both models side by side. A person decides if you switch.

<details>
<summary>In technical terms</summary>

A file is JSON or YAML. This is the smallest one that works:

```json
{
  "window_id": "december",
  "charter_id": "payments.refund-triage",
  "observations": [
    { "operation_id": "refund-1041", "cohort_key": "small refunds", "decision": "allow", "confirmed_outcome": true },
    { "operation_id": "refund-1042", "cohort_key": "large refunds", "decision": "require_human", "human_reviewed": true, "review_cost_usd": 4.5 }
  ]
}
```

- `cohort_key` is the group. `decision` is `allow`, `require_human`, `forbid` or `unknown`.
- Each decision can also have `rule_violation`, `unknown_outcome`, `latency_ms`, `model_cost_usd`, and `replayable` with a `non_replayable_reason`.
- A file can name the model and the prompt with `model_version` and `prompt_digest`, and the time with `started_at` and `ended_at`.
- Groups that only one file has are listed on their own. Too little data is marked `insufficient_sample`.
- The decisions of a shadow model are matched by `operation_id`.
- `--json` prints the report as data.

</details>

## Turn real mistakes into tests {#incident-loop}

When something goes wrong in real work, you want a test that finds the same mistake again. `geo assurance incident-loop` makes such tests from a list of events.

```sh
geo assurance incident-loop \
  --charter geometer.charter.yaml \
  --permission permission.yaml \
  --incidents incidents.json \
  --out-regressions ./regressions
```

- **Only with permission.** It needs the same permission file as [`geo improve`](/agents/bench-and-improve/#improve). When the permission is missing, has ended or belongs to another customer, Geometer stops and writes nothing for that event.
- **Nothing real happens.** The tests run against stand-ins and never call a live service.
- **You see what it could not use.** Some events cannot be repeated, for example when nobody saved the message from another company. The report counts them and gives the reason for each one.

<details>
<summary>In technical terms</summary>

Each test carries `doubles_only: true`. The report always satisfies `total = replayable + non_replayable`. Each step goes into `custody.jsonl`, a log that only grows, chained with SHA-256. In CI, pass `--now <RFC-3339>`, so that the end of a permission is checked against a fixed time.

</details>

## Read one page each week {#report}

`geo assurance report` puts the latest comparison, the changes, the events and the permissions that end soon on one page. You can open the page in a browser or print it. It loads nothing from the internet.

### Plan the reviews for your team {#review-capacity}

An agent that asks people too often can stop a team. Say how many actions you expect in a month, and how many reviews your team can do in a day. The report tells you if that is too many.

An example: 300,000 actions a month, and a person looks at 30 of every 100. That makes about 3,000 reviews a day. A team that can do 500 falls behind on the first day, and you know it before you give the agent more work.

```sh
geo assurance report \
  --charter geometer.charter.yaml \
  --bench bench-report.json \
  --monthly-volume 300000 \
  --reviewer-capacity 500 \
  --escalation-rate 0.30 \
  --out weekly-assurance.html
```

<details>
<summary>In technical terms</summary>

- `--bench` is the report of the latest `geo bench` run, and the only file that you must give. `--prev-bench` is an earlier one to compare with.
- `--drift` and `--incidents` take the `--json` output of the two commands above. `--permission` takes a permission file, so that the page names its last day.
- Without `--escalation-rate`, the share of actions for a person comes from the drift report or from the comparison.
- The data format is `geometer.weekly-assurance/1`, with `--json`.

</details>

## Repeat the test on a schedule {#schedule}

`geo assurance schedule` writes the file for a job that repeats the comparison and the weekly page. You choose every day, every week or every month. The job tests and reports, and a person reads the result. It never changes a model or a rule.

```sh
geo assurance schedule \
  --charter geometer.charter.yaml \
  --candidates candidates.yaml \
  --baseline bench-report.json \
  --cadence weekly \
  --out .github/workflows/geometer-assurance.yml
```

This writes a job for GitHub Actions. For a server of your own, add `--format cron`, and you get one line for its timetable.

<details>
<summary>In technical terms</summary>

The GitHub job installs the version of `@geometer/cli` that wrote the file, checks the Charter, runs `geo bench` and `geo assurance report`, and stores the JSON and HTML files with the run. If your plan asks a hosted model, add `--allow-live-providers` to the `geo bench` line and the key of the provider to the job.

</details>

## What these commands do not do {#limits}

- **They do not collect data.** They read the files that you give them. Your own system writes those files.
- **A test against a stand-in is not the real service.** It shows that the same mistake would be found. It does not show how the live service behaves.
- **No alert is not a promise.** The report counts differences. A rare mistake can still be missing from your data.
- **We have tested them on sample data.** They have not yet run for weeks on a live system.

If your company runs the [workspace](/agents/enterprise-vpc/#workspace), your team can read the drift and event reports there.

## Next {#next}

- [Compare AI models on your own work](/agents/bench-and-improve/) makes the comparison that the weekly page reads.
- [Run your checks on every change](/agents/run-in-ci/) repeats the kept checks when your code changes.
- [Read a report](/agents/read-a-report/) explains the pages to the person who decides.
