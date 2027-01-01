---
title: "Connect an AI model"
description: "Use a company’s hosted model, your cloud account’s model or one on your own computer. Geometer asks before it uses one."
---

You do not need an AI model to use Geometer. The checks, the rules, the demo and Guard work without one.

Connect a model when you want to compare models on your own rules, let a model suggest rules that you then accept or reject, or see how your agent behaves when its model changes. You can use a model from the internet, from your company’s cloud account or on your own computer. Geometer asks before it uses a hosted model, keeps to a price limit, and takes passwords and keys out of the text first.

## What a model is used for {#uses}

Geometer calls a model only when you ask for one of these three things.

- **Compare models on your rules** (`geo bench --model` and `geo studio`). One or more models get the same test cases from your Charter (your rules file), and you can pass `--baseline-cmd` to compare them alongside ordinary code without AI. Geometer records the counts, the time taken, the tokens (pieces of text that models charge for) and the cost in `model-benchmarks.jsonl`. See [Compare AI models on your own work](/agents/bench-and-improve/).
- **Suggest rules** (`geo rules propose --model`). A model reads your tests, documents and code and suggests rules. Each one stays a suggestion until you accept it with `geo rules review <ID> --accept`.
- **See what changes with the model** (`geo model-upgrade`, `geo stability`). See how your agent behaves with a new model version, with differently worded instructions, or when a tool sends a hostile reply. The tools are stand-ins.

Listing rules, reviewing them, running `geo demo` or `geo challenge`, enforcing Guard rules and running `geo ci` never call a model.

## Which models you can connect {#providers}

You name a model as `<provider>:<model>`, for example `anthropic:<model>`. The same form works in `geo bench --model`, `geo studio`, `geo rules propose --model`, `geo model-upgrade --to` and `geo stability --model`.

| Provider | Category | Spec format | Default endpoint / protocol | Environment variables |
| --- | --- | --- | --- | --- |
| **OpenRouter** | Open-weight & proprietary | `openrouter:<model>` | `https://openrouter.ai/api/v1` (OpenAI-compatible HTTPS) | `OPENROUTER_API_KEY` |
| **DeepInfra** | Open-weight | `deepinfra:<model>` | `https://api.deepinfra.com/v1/openai` (OpenAI-compatible HTTPS) | `DEEPINFRA_API_KEY` |
| **Anthropic Claude** | Proprietary | `anthropic:<model>` or `claude:<model>` | `https://api.anthropic.com/v1/messages` (native Messages API) | `ANTHROPIC_API_KEY` |
| **Google Gemini** | Proprietary | `gemini:<model>` | `https://generativelanguage.googleapis.com/v1beta/openai` (OpenAI-compatible HTTPS) | `GEMINI_API_KEY`, `GOOGLE_API_KEY` |
| **OpenAI GPT** | Proprietary | `gpt:<model>` | `https://api.openai.com/v1` (Chat Completions HTTPS) | `OPENAI_API_KEY` |
| **Custom OpenAI-compatible** | Custom / self-hosted | `openai:<model>@<base_url>` | Explicit `https://...` (or loopback `http://127.0.0.1:...`) | `OPENAI_API_KEY`, `GEO_MODEL_API_KEY` |
| **AWS Bedrock** | Cloud enterprise | `bedrock:<model>@<region>` | `https://bedrock-runtime.<region>.amazonaws.com` (native Converse API) | `AWS_BEARER_TOKEN_BEDROCK` **or** IAM SigV4 (`AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY` [+ `AWS_SESSION_TOKEN`]), `AWS_REGION` |
| **GCP Vertex AI** | Cloud enterprise | `vertex:<model>@<project>/<location>` | `https://<location>-aiplatform.googleapis.com/v1/projects/<project>/locations/<location>/endpoints/openapi` | `GOOGLE_VERTEX_ACCESS_TOKEN` (or `VERTEX_ACCESS_TOKEN`), `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` |
| **Ollama** | Local loopback | `ollama:<model>` | `http://127.0.0.1:11434` (local HTTP, no API key) | None |
| **vLLM** | Local loopback | `vllm:<model>` (or `@<base_url>`) | `http://127.0.0.1:8000/v1` (local OpenAI-compatible HTTP) | Optional `VLLM_API_KEY` |
| **LM Studio** | Local loopback | `lmstudio:<model>` (or `@<base_url>`) | `http://127.0.0.1:1234/v1` (local OpenAI-compatible HTTP) | Optional `LMSTUDIO_API_KEY` |

<details>
<summary>In technical terms</summary>

- **Where the adapters live:** `geo-models`.
- **AWS Bedrock sign-in:** `bedrock:<model>@<region>` accepts both Bedrock API keys (`AWS_BEARER_TOKEN_BEDROCK`) and AWS IAM Signature Version 4 in pure Rust (`AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY`, with optional `AWS_SESSION_TOKEN`). If `@<region>` is left out, Geometer reads `AWS_REGION` / `AWS_DEFAULT_REGION` (default `us-east-1`).
- **GCP Vertex AI defaults:** Pass `vertex:<model>@<project>/<location>` (for example `vertex:google/gemini-2.5-flash@my-proj/us-central1`), or leave out `@<project>/<location>` when `GOOGLE_CLOUD_PROJECT` and `GOOGLE_CLOUD_LOCATION` (default `us-central1`) are exported.
- **Your own address:** OpenRouter, DeepInfra, Anthropic, Gemini, GPT, Bedrock, Vertex, vLLM and LM Studio specs also accept an explicit `@https://...` (or loopback `@http://127.0.0.1:...`) URL suffix, for company gateways and private proxies.
- **Stand-in without a model (`scripted`):** For offline CI and replayable fixtures, `scripted` (with `--model-script`) gives fixed answers and makes no network calls.

</details>

## See what is set up and how each model did {#inspect}

This shows, for each provider, whether a key is found and whether you have agreed to use it. It never prints a key.

```sh
geo model providers
geo model providers --json
```

This shows the totals from `geo bench` and `geo studio`: the counts, the time taken and the cost in US dollars for each finished job.

```sh
geo model stats
geo model stats --json
```

## Your consent and your keys {#hygiene}

A model that runs on somebody else's computer is used only after you approve it. Your key to that service is kept in a locked place on your computer. You can take both back at any time.

- **Consent once or each time.** Save it with `geo model use` or [Geometer Studio](/agents/studio/#ask), give `--allow-hosted-model` for one command, or set `GEO_MODEL_CONSENT=proposals,check` in CI. The consent is for one provider address and one use: `proposals` (suggesting rules) or `check`. Models on your own computer (`ollama:`, `vllm:`, `lmstudio:` on `127.0.0.1` or `localhost`) need none.
- **Where the key is kept.** On a Mac, in the login Keychain. On Linux, in a file that only you can read. Keys are never written into settings files, never accepted as a plain command argument, and never sent back by `geo studio`.

<details>
<summary>In technical terms</summary>

Every hosted adapter enforces outbound privacy and credential boundaries before it opens a connection.

- **Explicit hosted consent:** Any non-loopback host is refused until you authorize that host for the scope (`proposals` or `check`). Persistent consent is stored in `<GEO_HOME>/model-consent.json`.
- **Key storage:** API keys saved through `geo model use` or Geometer Studio are stored in the **macOS login Keychain** (service `dev.geometer.model`, account `<provider-host>`) on macOS, or in a **`0600` private file** under `<GEO_HOME>/model-keys/<host>` on Linux (or when `GEO_MODEL_KEY_STORE=file` is set).
- **Which key is used, in order:** the `--key-env` / `--model-api-key-env` override, then the provider's own environment variable (such as `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`, or `AWS_BEARER_TOKEN_BEDROCK`), then `GEO_MODEL_API_KEY`, then the Keychain or `0600` file.
- **Keys and connections:** Keys are read only to build request authorization headers and are removed from error messages, logs, tapes and reports. Plain `http://` to any other computer is always refused, and Ollama `:cloud` / `-cloud` models (or models that report a `remote_host` / `remote_model`) are always refused.

</details>

To remove your saved consent and delete the stored key for a provider address, run:

```sh
geo model forget api.anthropic.com --key
```

## Your default choice {#choices}

`geo model status` shows which model is used by default for suggesting rules (`proposals`) and for checks (`check`). `geo model use` sets it.

**Saved default choices and what leaves your computer**

| Choice | Where the model runs | What leaves your computer |
| --- | --- | --- |
| **No model (default)**, `none` | Nowhere | Nothing. Geometer finds rules from your code, tests, and database schema without a model. |
| **Free local model**, `local` | On your computer, through Ollama, with `qwen3:8b` | Nothing of your project. The model itself is a one-time download of about 5 GB through Ollama. |
| **Your own API**, `api` | At the hosted provider or OpenAI-compatible endpoint you name | Excerpts of your code or Charter/agent probes go to that endpoint under your provider agreement after explicit consent. |
| **Geometer models (paid)**, `geometer` | Not available yet | Not applicable in this release. `geo model use geometer` is unavailable until a gateway URL is configured. |

## The free model on your own computer {#local}

The free model runs through Ollama, a program that runs models on your own computer. Run `geo model setup-local` and follow the progress. Geometer:

1. Looks for your own Ollama: a server already answering at `127.0.0.1:11434`, or an installed Ollama binary. If it finds the binary, it starts it privately on your computer and stops it afterwards.
2. If you have no Ollama, it can download the pinned official release into its own records folder and checks the download against a fixed digest (a fingerprint) before unpacking it.
3. Checks that you have enough disk (the model's size plus 10 GB) and memory (8 GB for `qwen3:8b`). If you are short, it explains the gap plainly and suggests a hosted provider instead.
4. Downloads `qwen3:8b` with progress. You can stop at any time and resume later.

Then:

```sh
geo model setup-local
geo model use local
geo model status
```

:::note[Tested only in part]
Using an Ollama that is already installed has been tested on a Mac. Downloading Ollama and the model on a computer that lacks them has so far been run only against a stand-in release, never for real. If it fails, install Ollama yourself and choose the free local model again.
:::

By default Geometer talks to Ollama only on your own computer (`http://127.0.0.1:11434`). Commands that take `--model-endpoint` accept another address on the same computer. An address on another computer needs `--allow-remote-endpoint`, so you decide that on purpose.

## Save a hosted model, its key and its price {#api}

This saves a hosted model as your default. It also works for any gateway that accepts OpenAI-style requests.

```sh
export GEO_MODEL_API_KEY=...        # never paste keys directly into command arguments
geo model use api --scope proposals --model <model name> \
  --base-url https://api.example.com/v1 --key-env GEO_MODEL_API_KEY \
  --limit-usd 1
```

Use `--key-stdin` to pass a key over standard input instead of an environment variable. `--yes-send-code` records non-interactive consent for that scope and host.

To set a money limit and record exact costs, tell Geometer the model's price. Give the price of input and output tokens in US dollars per million tokens, with `geo model price` or in Geometer Studio.

```sh
geo model price openrouter.ai meta-llama/llama-3.3-70b-instruct \
  --input-usd-per-mtok 0.23 --output-usd-per-mtok 0.40
```

If a hosted model has no price set, Geometer limits it by number of tokens (`--limit-tokens` / `max_total_tokens`). It then reports `cost_unknown: true` and does not show `$0`.

## Setting a model from the environment {#env}

Scripts and CI can choose the model with environment variables. These win over what you saved with `geo model use`.

**Environment variables for models**

| Variable | What it sets |
| --- | --- |
| `GEO_MODEL` | Default model spec for both uses (for example `none`, `local`, `ollama:qwen3:8b`, `openrouter:<model>`, `anthropic:<model>`, `openai:<model>@<base_url>`) |
| `GEO_MODEL_PROPOSALS` and `GEO_MODEL_CHECK` | Separate overrides for rule suggestions and model checks |
| `OPENROUTER_API_KEY`, `DEEPINFRA_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `OPENAI_API_KEY`, `AWS_BEARER_TOKEN_BEDROCK`, `GOOGLE_VERTEX_ACCESS_TOKEN`, `GEO_MODEL_API_KEY` | Provider credentials read from the environment (never stored on disk) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AWS_REGION` | IAM SigV4 credentials and region for `bedrock:<model>@<region>` |
| `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` | Default project and location for `vertex:<model>` |
| `GEO_MODEL_CONSENT` | Comma-separated scopes (`proposals,check`) granting non-interactive hosted consent in CI |
| `GEO_MODEL_KEY_STORE` | Set to `file` on macOS to use `0600` files instead of the login Keychain (for headless hosts) |

Options on the command itself, such as `--model`, `--to` and `--allow-hosted-model`, always win over environment variables.

## Next {#next}

- [Compare AI models on your own work](/agents/bench-and-improve/) (`geo bench --model`, `model-benchmarks.jsonl`, `geo review export`, and `geo improve`.)
- [Design a system in Studio](/agents/studio/) (Compare models on your own practice cases, in a page on your computer.)
- [Privacy and security](/agents/privacy/) (What uses the network and what does not.)
- [Check your agent](/agents/check-your-agent/) (Model-change and stability checks.)
