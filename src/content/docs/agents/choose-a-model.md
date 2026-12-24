---
title: "Choose a model"
description: "Plug in open-weight, proprietary, cloud enterprise, or local models with explicit consent, Keychain credential hygiene, and automatic performance tracking."
---

A model is optional. Without one, Geometer runs deterministic checks, Charter validation, Play Mode simulations, and Guard enforcement using zero model calls. When you do want to benchmark candidate models against a Charter (`geo bench --model`, `geo studio`), suggest candidate rules (`geo rules propose --model`), or run model-change and stability checks (`geo model-upgrade`, `geo stability`), `geo-models` supports plug-and-play adapters across open-weight aggregators, proprietary APIs, cloud enterprise endpoints, and local servers under identical consent, spend-cap, and secret-scrubbing rules.

## What a model is used for {#uses}

Geometer calls a model only when you ask for one of three explicit workflows:

- **Live Charter benchmarking (`geo bench --model` and `geo studio`):** Run one or more models side by side against a deterministic non-AI baseline on your Charter's boundary probes, recording exact raw counts, latency, tokens, and cost into the local Automatic Model Performance Ledger (`model-benchmarks.jsonl`). See [Compare candidates & auto-benchmark models](/agents/bench-and-improve/).
- **Suggesting rules (`geo rules propose --model`):** A model reads your tests, docs, and code and suggests candidate rules for human review. Each stays a candidate until you accept it with `geo rules review <ID> --accept`.
- **Model-change and stability checks (`geo model-upgrade`, `geo stability`):** Compare how an agent behaves across model revisions, prompt variations, or hostile tool replies under controlled doubles.

Listing rules, reviewing them, running `geo demo`, enforcing Guard rules, and running `geo ci` never call a model.

## Plug-and-play model providers (`geo-models`) {#providers}

Every provider uses a short `<provider>:<model>` specification accepted by `geo bench --model`, `geo studio`, `geo rules propose --model`, `geo model-upgrade --to`, and `geo stability --model`:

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
| **Ollama** | Local loopback | `ollama:<model>` | `http://127.0.0.1:11434` (local HTTP, zero API key) | None |
| **vLLM** | Local loopback | `vllm:<model>` (or `@<base_url>`) | `http://127.0.0.1:8000/v1` (local OpenAI-compatible HTTP) | Optional `VLLM_API_KEY` |
| **LM Studio** | Local loopback | `lmstudio:<model>` (or `@<base_url>`) | `http://127.0.0.1:1234/v1` (local OpenAI-compatible HTTP) | Optional `LMSTUDIO_API_KEY` |

- **AWS Bedrock authentication:** `bedrock:<model>@<region>` natively supports both Bedrock API Keys (`AWS_BEARER_TOKEN_BEDROCK`) and pure-Rust AWS IAM Signature Version 4 (`AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY`, with optional `AWS_SESSION_TOKEN`). If `@<region>` is omitted, Geometer reads `AWS_REGION` / `AWS_DEFAULT_REGION` (defaulting to `us-east-1`).
- **GCP Vertex AI defaults:** Pass `vertex:<model>@<project>/<location>` (for example `vertex:google/gemini-2.5-flash@my-proj/us-central1`) or omit `@<project>/<location>` when `GOOGLE_CLOUD_PROJECT` and `GOOGLE_CLOUD_LOCATION` (default `us-central1`) are exported.
- **Custom endpoint override:** OpenRouter, DeepInfra, Anthropic, Gemini, GPT, Bedrock, Vertex, vLLM, and LM Studio specs also accept an explicit `@https://...` (or loopback `@http://127.0.0.1:...`) URL suffix for corporate gateways and private proxies.
- **Deterministic stand-in (`scripted`):** For offline CI and replayable fixtures, `scripted` (with `--model-script`) answers deterministically with zero network calls.

## Inspect providers and ledger stats (`geo model providers` & `geo model stats`) {#inspect}

Check every built-in provider's local credential and consent readiness — without ever printing secret values:

```sh
geo model providers
geo model providers --json
```

Inspect aggregated raw counts, latency, and observed USD cost per confirmed completion recorded across `geo demo`, `geo bench`, and `geo studio`:

```sh
geo model stats
geo model stats --json
```

## Explicit consent & Keychain hygiene {#hygiene}

Every hosted adapter enforces strict outbound privacy and credential boundaries before opening a socket:

- **Explicit hosted consent:** Any non-loopback host is refused until you explicitly authorize that host for the relevant scope (`proposals` or `check`). Grant consent persistently via `geo model use` or [Geometer Studio](/agents/quickstart/#geometer-studio) (stored in `<GEO_HOME>/model-consent.json`), per command with `--allow-hosted-model`, or in CI with `GEO_MODEL_CONSENT=proposals,check`. Local loopback servers (`ollama:`, `vllm:`, `lmstudio:` on `127.0.0.1` / `localhost`) require no hosted consent.
- **Encrypted / private local key storage:** API keys saved through `geo model use` or Geometer Studio are stored in the **macOS login Keychain** (service `dev.geometer.model`, account `<provider-host>`) on macOS, or in a **`0600` private file** under `<GEO_HOME>/model-keys/<host>` on Linux (or when `GEO_MODEL_KEY_STORE=file` is set). Keys are never saved into settings files, never accepted as raw CLI arguments, and never echoed back over HTTP by `geo studio`.
- **Credential resolution order:** Explicit `--key-env` / `--model-api-key-env` override → provider-native environment variable (such as `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`, or `AWS_BEARER_TOKEN_BEDROCK`) → `GEO_MODEL_API_KEY` → Keychain / `0600` stored file.
- **Secret scrubbing & transport bounds:** Keys are read only to construct request authorization headers and are scrubbed from error strings, logs, tapes, and reports. Plain `http://` off loopback is unconditionally refused, and Ollama `:cloud` / `-cloud` models (or models reporting a `remote_host` / `remote_model`) are always refused.
- **Revoke anytime:** Remove stored consent and delete any stored key for a provider host with:

```sh
geo model forget api.anthropic.com --key
```

## Default saved choices (`geo model status` & `geo model use`) {#choices}

Run `geo model status` to inspect your default model setting for `proposals` and `check`. Set defaults with `geo model use`:

**Saved default choices and what leaves your computer**

| Choice | Where the model runs | What leaves your computer |
| --- | --- | --- |
| **No model (default)**, `none` | Nowhere | Nothing. Geometer finds rules from your code, tests, and database schema without a model. |
| **Free local model**, `local` | On your computer, through Ollama, with `qwen3:8b` | Nothing of your project. The model itself is a one-time download of about 5 GB through Ollama. |
| **Your own API**, `api` | At the hosted provider or OpenAI-compatible endpoint you name | Excerpts of your code or Charter/agent probes go to that endpoint under your provider agreement after explicit consent. |
| **Geometer models (paid)**, `geometer` | Not available yet | Not applicable in this release. `geo model use geometer` is unavailable until a gateway URL is configured. |

## The free local model (`ollama:`) {#local}

Run `geo model setup-local` and follow the progress. Geometer:

1. Looks for your own Ollama: a server already answering at `127.0.0.1:11434`, or an installed Ollama binary. If it finds the binary, it starts it privately on your computer and stops it afterwards.
2. If you have no Ollama, it can download the pinned official release into its own records folder and checks the download against a pinned digest before unpacking it.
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

By default Geometer talks to Ollama only on loopback (`http://127.0.0.1:11434`). Commands that take `--model-endpoint` accept another loopback address; a non-local address requires `--allow-remote-endpoint`, which is an explicit decision.

## Configuring hosted API keys and prices {#api}

For saved `geo model use api` defaults (or custom OpenAI-compatible gateways):

```sh
export GEO_MODEL_API_KEY=...        # never paste keys directly into command arguments
geo model use api --scope proposals --model <model name> \
  --base-url https://api.example.com/v1 --key-env GEO_MODEL_API_KEY \
  --limit-usd 1
```

Use `--key-stdin` to pass a key over standard input instead of an environment variable. `--yes-send-code` records non-interactive consent for that scope and host.

To bound spend in US dollars and record exact USD cost in `model-benchmarks.jsonl`, register a model's input and output token prices (USD per million tokens) with `geo model price` (or in Geometer Studio):

```sh
geo model price openrouter.ai meta-llama/llama-3.3-70b-instruct \
  --input-usd-per-mtok 0.23 --output-usd-per-mtok 0.40
```

When a hosted model has no configured price, Geometer bounds calls by token ceiling (`--limit-tokens` / `max_total_tokens`) and honestly reports `cost_unknown: true` instead of displaying `$0`.

## Setting a model from the environment {#env}

For scripts and CI, environment variables override saved `geo model use` defaults:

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

Explicit command flags such as `--model`, `--to`, and `--allow-hosted-model` always win over environment settings.

## Next {#next}

- [Compare candidates & auto-benchmark models](/agents/bench-and-improve/) (`geo bench --model`, `model-benchmarks.jsonl`, `geo review export`, and `geo improve`.)
- [Local Geometer Studio](/agents/quickstart/#geometer-studio) (Manage provider keys, consent, and live model comparisons visually on `127.0.0.1`.)
- [Privacy and security](/agents/privacy/) (What uses the network and what does not.)
- [Check your agent](/agents/check-your-agent/) (Model-change and stability checks.)
