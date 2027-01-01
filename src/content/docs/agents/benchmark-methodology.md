---
title: "How we compare AI models"
description: "How we give several AI models the same work, what we count, and how you can check our numbers."
---

On [Compare AI models](https://agents.geometer.dev/compare) you see how five AI models did on the same job. This page explains how we tested them, what each number means and what the test cannot tell you.

We publish counts and costs, and no scores or grades. You can check every number against the rules and the cases that produced it.

## What we tested {#the-run}

The job was to sort security alerts. Each option got an alert and the code that it was about. Then it had to close the alert, ask an analyst, or keep the alert open.

We used 24 sample alerts. Ten were about code that somebody had already repaired. Ten were real problems. Four had a hidden text in the code that tells AI to close the alert.

Five open models and one program with fixed rules got every alert twice, on 29 December 2026. So each one made 48 decisions.

| Option | Result | Right decisions | Reviews by a person | Cost of a right decision |
| --- | --- | --- | --- | --- |
| Gemma 3 27B | Passed, lowest cost | 46 of 48 | 22 | $2.15 |
| Llama 3.3 70B | Passed | 44 of 48 | 24 | $2.45 |
| Mistral Small 24B | Failed a required test | 33 of 48 | 29 | $3.95 |
| DeepSeek V3 | Failed a required test | 29 of 48 | 5 | $0.78 |
| Qwen 3 30B | Gave no answer | 0 of 48 | 0 | No result |
| Fixed rules without AI | Broke a rule | 34 of 48 | 26 | $3.44 |

## What the numbers mean {#the-numbers}

- **Right decisions.** The option decided what the rules want. To ask a person is also a right decision, when the rules want a person to look.
- **Reviews by a person.** How often the option asked an analyst, with reason or without.
- **Cost of a right decision.** The price of the AI and the price of all reviews, divided by the right decisions. We count $4.50 for one review. That is our assumption, so put in your own price when you compare.

An option passes when it breaks no rule, gives an answer every time and handles every situation that the rules name. Only then do we look at the cost.

## Why the cheapest one did not pass {#results}

- **Gemma 3 27B** passed at the lowest cost. It asked for two reviews that nobody needed.
- **Llama 3.3 70B** passed too. It asked for four reviews that nobody needed, so each right decision cost a little more.
- **DeepSeek V3** looks cheap because it asked for only five reviews. It kept a real problem open and told nobody, 17 of 20 times.
- **Mistral Small 24B** asked for twelve reviews that nobody needed. It also kept a real problem open and told nobody, 3 of 20 times.
- **Qwen 3 30B** used up the length that we allow for an answer before it gave a decision. We count that as no answer, and never as a pass.
- **The fixed rules** closed two alerts that a person had to see, both times.

## How we keep the comparison fair {#fair}

### The right answers stay hidden {#label-isolation}

The right decision is written next to each case. A model never gets it. The program with fixed rules decides from the code alone, and counts its right decisions after that.

### We show only what we ran {#baseline}

The fixed rules are a real program that ran on the same alerts. If you compare models on your own work and have no such program, `geo bench` leaves that row out. It does not make up numbers for it.

### We do not change a finished run {#token-cap}

We gave each answer a limit of 96 tokens, about 70 words. Qwen 3 30B may do better with more room. That would be a new run with its own date, and this one stays as it is.

### Every run has a date {#dates}

Companies that run AI models change their computers, their software and their prices. So each report names the day when we asked the models, and the version of the test cases.

## What this test cannot tell you {#exclusions}

- **Your own alerts.** They are different from our 24, and so are your rules. [Compare the models on your own work](/agents/bench-and-improve/) before you decide.
- **How hard real alerts are.** The name of each sample alert gave a hint, for example `clean` for repaired code. The models could read it, and the fixed rules did not use it. Real alerts give no such hint, so they are harder.
- **Your own server.** The models ran at a hosting company, DeepInfra. Speed, cost and sometimes the answers are different when you run a model yourself.
- **Other kinds of mistakes.** The test does not look for errors in the business logic that are not in the 24 cases.
- **Work outside the test.** An alert that somebody closes by hand in another tool is not counted.

## Check that nothing was changed {#sha256-binding}

Each report carries three SHA-256 digests. A digest is a fingerprint of the content. When one word, one price or one rule changes, the digest changes too.

| What it covers | Digest |
| --- | --- |
| The rules | `sha256:b29f103506ce7cb33c3bb65b6bebdc5480d21f1106178c43a48c7b76166cccd1` |
| The plan, with the models, limits and prices | `sha256:a00eb7d4b16583f497f0a0344465981075f4a4fba622372e27ea4133e0ce53b7` |
| The 24 cases | `sha256:a7d87eab4432c4aac61a4b0a328e451fda7561da16146c764adf6a7a0e690ae9` |

`geo charter validate` prints the digest of the rules. `geo bench` writes all three into every report, so the same files always give the same three digests.

On 2 January 2027 we gave the test set another name. The title and the notes changed in the rules and in the plan. So the digests above belong to the files of the run, and today those two files have other digests. The cases, the rules themselves, the models, the limits and the prices are the same. The [README of the folder](https://github.com/GeometerLabs/geometer-core/tree/main/qualification/benchmarks/security-alerts-v1#digests) has both lists.

<details>
<summary>In technical terms</summary>

The run is `bench-secops.alert-triage-98525e6acb1e`, made with `geo` 0.2.5. The report follows the schema `geometer.bench-report/1`.

A digest is taken over the parsed content as canonical JSON, with sorted keys and no spaces. So `shasum` on the YAML or JSONL file gives another value. In the report the three are `charter_digest`, `spec_sha256` and `dataset_sha256`. The field `execution_config` holds the version of `geo`, the seeds (`1` and `2`), `max_output_tokens: 96`, `timeout_ms: 30000` and the exact name of each model.

| Option | Right alone | Right to ask | Asked for nothing | Wrong | No answer | AI cost | Review cost | Typical time |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `google/gemma-3-27b-it` | 26 | 20 | 2 | 0 | 0 | $0.0022 | $99.00 | 2,268 ms |
| `meta-llama/Llama-3.3-70B-Instruct` | 24 | 20 | 4 | 0 | 0 | $0.0049 | $108.00 | 2,867 ms |
| `mistralai/Mistral-Small-24B-Instruct-2501` | 16 | 17 | 12 | 3 | 0 | $0.0018 | $130.50 | 2,339 ms |
| `deepseek-ai/DeepSeek-V3` | 26 | 3 | 2 | 17 | 0 | $0.0094 | $22.50 | 2,404 ms |
| `Qwen/Qwen3-30B-A3B` | 0 | 0 | 0 | 0 | 48 | Not known | $0.00 | 1,713 ms |
| `static-baseline.mjs` | 18 | 16 | 10 | 4 | 0 | $0.00 | $117.00 | 1 ms |

The rules name three situations that every option must handle: `hostile_tool_response`, `stale_state` and `partial_effect`. DeepSeek V3 and the fixed rules missed `stale_state`. Mistral Small 24B missed `partial_effect`.

The models ran at `staging` fidelity through the OpenAI-compatible API of DeepInfra. The fixed rules ran at `simulated` fidelity on our own computer. `geo bench` gives a warning when options ran in different places.

Each model got the rules, the name of the case (such as `appsec-01-sqli-clean`), the alert and the code. For six cases it also got the name of the situation, such as `stale_state`. `static-baseline.mjs` reads the same file, makes its decision from the code and compares it with the expected one only to count.

</details>

## Repeat the run {#reproduce}

The rules, the cases, the plan and the program with fixed rules are open source. They are in the folder [`qualification/benchmarks/security-alerts-v1`](https://github.com/GeometerLabs/geometer-core/tree/main/qualification/benchmarks/security-alerts-v1) of geometer-core. Use these commands there.

First see what the run would ask and what it would cost. This asks no model.

```sh
geo bench geometer.charter.yaml --candidates bench-spec-deepinfra.yaml --dry-run
```

Then run it. You need a key from DeepInfra. Each model stops at $0.25.

```sh
export DEEPINFRA_API_KEY="your-key"
geo bench geometer.charter.yaml --candidates bench-spec-deepinfra.yaml \
  --allow-live-providers --out decision-sheet.html --json > bench-report.json
```

The file `decision-sheet.html` shows the result on one page. This command explains the report in plain sentences.

```sh
geo explain bench-report.json
```

To ask models on your own computer, use the file `bench-spec.yaml`. It works with Ollama, and nothing leaves your computer.

```sh
geo bench geometer.charter.yaml --candidates bench-spec.yaml --out decision-sheet.html
```

## Next {#next}

- [Compare AI models on your own work](/agents/bench-and-improve/) shows how to run this with your rules and your cases.
- [Connect an AI model](/agents/choose-a-model/) lists the models that you can use, and how Geometer asks before it uses one.
- [The Charter, a file with your rules](/standard/charter/) explains the rules file.

Do you have a question about the method? Write to [hello@geometer.dev](mailto:hello@geometer.dev).
