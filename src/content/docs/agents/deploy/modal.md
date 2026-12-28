---
title: "Set up with Modal"
description: "Keep Geometer Guard on a small paired Ubuntu server, run your custom AI agent or open-weight vLLM model on Modal, and connect your place to Streetlist."
---

:::caution[Not yet tried end to end]
Written from the provider's documentation; not yet tried end to end. If a step differs on your screen, the provider's own page (linked below) is right, and the Geometer steps after it stay the same.
:::

This guide shows two ways to use Modal with Geometer: running a custom AI agent on a Modal web endpoint behind Guard (and connecting its place to Streetlist), and hosting an open-weight GPU model with vLLM on Modal behind Geometer's model Guard. Geometer charges for assurance (one flat builder licence per live client business; see [Plans and what Geometer charges](/agents/plans-and-prices/#builders)), not hosting: your Ubuntu server and your Modal bill are yours.

## How the two pieces fit {#architecture}

Modal runs serverless Python functions and containers, not root Ubuntu servers with `cloud-init.yaml` or Docker-in-Docker. Keep Geometer Guard and the deploy bundle on a small paired Ubuntu server ([DigitalOcean](/agents/deploy/digitalocean/), [AWS Lightsail](/agents/deploy/aws-lightsail/), [Google Cloud](/agents/deploy/google-cloud/), [Hetzner](/agents/deploy/hetzner/) or [any Ubuntu server](/agents/deploy/ubuntu-server/)), paired at [agents.geometer.dev/account](https://agents.geometer.dev/account/) so heartbeats run for the builder licence.

Then use Modal for either or both workloads:

- **Your custom AI agent:** a Modal web endpoint (`@modal.fastapi_endpoint` or `@modal.asgi_app`) that calls your Guard endpoints (`https://<your-domain>/g/<agent>/<service>`) over HTTPS and serves its customer page for Streetlist.
- **Your own open-weight GPU model:** a vLLM OpenAI-compatible `/v1` server on Modal, wired straight into Geometer's model Guard through `model.selfHosted` in `geometer.json`.

Custom agents do not run on Streetlist's shared Operator server.

## What you need {#need}

- A paired Ubuntu server running Geometer Guard with HTTPS working on your domain ([Put Geometer on your own server](/agents/deploy-on-your-server/)).
- A Modal account with the `modal` CLI installed and signed in (`modal setup`). See [Modal's pricing](https://modal.com/pricing) for CPU and GPU per-second rates.
- Your custom agent code (or a vLLM inference app if you are hosting an open-weight model).

## 1. Add the agent on your Guard server {#add-agent}

Log in to your paired Ubuntu server and register your custom agent:

```sh
geometer agent add my-agent \
  --upstreams razorpay,whatsapp,calendar \
  --deposit 200 --refund-limit 100 --owner-whatsapp +919800000001 \
  --whatsapp-number-id 123456789012345 --calendar-id shop@group.calendar.google.com
```

(Leave out `--upstreams` and pass `--upi-id <upi-id> --payee "<name>"` instead if the place takes UPI without a payment gateway.)

Note the Guard endpoints (`https://<your-domain>/g/my-agent/razorpay`, `https://<your-domain>/g/my-agent/whatsapp`, `https://<your-domain>/g/my-agent/calendar`) and copy the per-Guard bearer credentials from `secrets/agents/my-agent/credentials.env` on the server.

## 2. Store Guard URLs and credentials in a Modal Secret {#secrets}

Create a Modal Secret in the dashboard or with the CLI so the Guard addresses and per-Guard bearer credentials from `secrets/agents/my-agent/credentials.env` are injected at runtime:

```sh
modal secret create my-agent-guard \
  GEOMETER_RAZORPAY_URL="https://<your-domain>/g/my-agent/razorpay" \
  GEOMETER_RAZORPAY_CREDENTIAL="<razorpay credential from credentials.env>" \
  GEOMETER_WHATSAPP_URL="https://<your-domain>/g/my-agent/whatsapp" \
  GEOMETER_WHATSAPP_CREDENTIAL="<whatsapp credential from credentials.env>" \
  GEOMETER_CALENDAR_URL="https://<your-domain>/g/my-agent/calendar" \
  GEOMETER_CALENDAR_CREDENTIAL="<calendar credential from credentials.env>"
```

Do not put the client's real Razorpay, WhatsApp or Google Calendar keys in Modal; those stay inside Guard on your paired Ubuntu server.

## 3. Deploy the agent as a Modal web endpoint {#deploy}

Expose a single route with `@modal.fastapi_endpoint` or a full FastAPI app (for customer pages, `/owner` routes and webhooks) with `@modal.asgi_app`:

```python
import modal
from fastapi import FastAPI
from fastapi.responses import HTMLResponse

app = modal.App("my-agent")
image = modal.Image.debian_slim().pip_install("fastapi[standard]", "httpx")

web = FastAPI()


@web.get("/", response_class=HTMLResponse)
def home():
    return "<h1>My Shop</h1><p>Server-rendered page with no scripts.</p>"


@app.function(image=image, secrets=[modal.Secret.from_name("my-agent-guard")])
@modal.asgi_app()
def serve():
    return web
```

Deploy it from your laptop or CI:

```sh
modal deploy app.py
```

Modal prints an HTTPS address such as `https://<workspace>--my-agent-serve.modal.run`. For a single-route handler, `@modal.fastapi_endpoint()` produces an HTTPS URL in the same form.

Keep customer pages as plain server-rendered HTML with inline CSS and relative links/forms (see [What your custom page must handle](/agents/deploy/connect-to-streetlist/#page-requirements)), and put owner pages under `/owner` or `/o/*`. If you want to avoid cold-start delay on customer visits, set `min_containers=1` in Modal.

## 4. Connect the place to Streetlist {#streetlist}

On your paired Ubuntu server, connect the Modal URL to a Streetlist slug:

```sh
geometer agent streetlist my-agent \
  --slug glow-salon \
  --page-url https://<workspace>--my-agent-serve.modal.run
```

Or open `https://<your-domain>/agents/my-agent` in the builder panel, enter the Streetlist name and your Modal URL, and choose **Connect to Streetlist**.

Check the live address and stable QR link (`https://streetlist.in/p/<id>`):

```sh
geometer agent streetlist my-agent
geometer agent show my-agent
```

Streetlist proxies customer visits to `https://<your-domain>/s/my-agent/` under a strict no-script CSP and per-visitor rate limits, Caddy forwards to your Modal endpoint with cookies stripped and redirects rewritten cleanly, and `/owner` or `/o/*` redirects to `https://<workspace>--my-agent-serve.modal.run/owner` (isolated on your Modal origin, separate from your builder panel). See [Connect your custom place to Streetlist](/agents/deploy/connect-to-streetlist/).

## 5. Run the crash test before launch {#check}

Before sharing the link with a client, run the crash test against your agent locally (for example starting the same FastAPI app with `uvicorn`):

```sh
geometer agent set my-agent --run "uvicorn app:web --host 127.0.0.1 --port \$PORT" --version <git-sha>
geometer agent crash-test my-agent
```

See [Check it before it goes live](/agents/check-before-live/#crash-test) for what the crash test checks and what it leaves out.

## Host an open-weight model for the model Guard {#own-model}

You can also use Modal strictly for GPU inference, running an open-weight model with vLLM behind an OpenAI-compatible `/v1` web endpoint. Point Geometer's model Guard at that endpoint in `geometer.json` on your paired Ubuntu server:

```json
"model": {
  "wire": "openai",
  "model": "Qwen/Qwen2.5-7B-Instruct",
  "selfHosted": {
    "url": "https://<workspace>--vllm-serve.modal.run/v1",
    "rate": { "inputUsdPerMillion": 0.15, "outputUsdPerMillion": 0.30 }
  }
}
```

1. Protect your Modal vLLM endpoint with an API key (for example vLLM's `--api-key`, loaded from a Modal Secret) and hand that key to Geometer with `geometer model-key`. It goes to the model Guard only.
2. Set `model` to the exact model name your vLLM server answers to, and optionally set `rate` to your estimated cost per million tokens in US dollars.
3. Run `geometer check` and `geometer deploy` so the model Guard loads the new setting.

Every model call still goes through the model Guard with the same model pin, daily cap and kill switch. You can use this pattern for Geometer's own templates, or combine it with a custom agent on Modal connected to Streetlist. Full details are in [A model you host](/agents/deploy-on-your-server/#own-model).

## The provider's own pages {#provider}

- [Web endpoints (`@modal.fastapi_endpoint` and `@modal.asgi_app`)](https://modal.com/docs/guide/webhooks)
- [Secrets](https://modal.com/docs/guide/secrets)
- [Run OpenAI-compatible LLM inference with vLLM](https://modal.com/docs/examples/vllm_inference)
- [Modal pricing](https://modal.com/pricing)
