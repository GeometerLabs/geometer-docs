---
title: "Set up with RunPod"
description: "Keep Geometer Guard on a small paired Ubuntu server, run your custom AI agent or open-weight vLLM model on RunPod, and connect your place to Streetlist."
---

:::caution[Not yet tried end to end]
Written from the provider's documentation; not yet tried end to end. If a step differs on your screen, the provider's own page (linked below) is right, and the Geometer steps after it stay the same.
:::

This guide shows two ways to use RunPod with Geometer: running a custom AI agent on a RunPod endpoint behind Guard (and connecting its place to Streetlist), and hosting an open-weight GPU model with vLLM on RunPod Serverless behind Geometer's model Guard. Geometer charges for assurance (one flat builder licence per live client business; see [Plans and what Geometer charges](/agents/plans-and-prices/#builders)), not hosting: your Ubuntu server and your RunPod bill are yours.

## How the two pieces fit {#architecture}

RunPod runs container-based Pods and Serverless GPU workers, not root Ubuntu servers with `cloud-init.yaml` or Docker-in-Docker. Keep Geometer Guard and the deploy bundle on a small paired Ubuntu server ([DigitalOcean](/agents/deploy/digitalocean/), [AWS Lightsail](/agents/deploy/aws-lightsail/), [Google Cloud](/agents/deploy/google-cloud/), [Hetzner](/agents/deploy/hetzner/) or [any Ubuntu server](/agents/deploy/ubuntu-server/)), paired at [agents.geometer.dev/account](https://agents.geometer.dev/account/) so heartbeats run for the builder licence.

Then use RunPod for either or both workloads:

- **Your custom AI agent:** a container on a RunPod Load Balancing Serverless HTTP endpoint (`https://<endpoint-id>.api.runpod.ai`) or an always-on Pod, calling your Guard endpoints (`https://<your-domain>/g/<agent>/<service>`) over HTTPS and serving its customer page for Streetlist.
- **Your own open-weight GPU model:** a RunPod Serverless vLLM OpenAI-compatible endpoint, wired straight into Geometer's model Guard through `model.selfHosted` in `geometer.json`.

Custom agents do not run on Streetlist's shared Operator server.

## What you need {#need}

- A paired Ubuntu server running Geometer Guard with HTTPS working on your domain ([Put Geometer on your own server](/agents/deploy-on-your-server/)).
- A RunPod account with a container image for your custom agent, or a RunPod Serverless vLLM worker for an open-weight model. See [RunPod's pricing](https://www.runpod.io/pricing).
- Your custom agent wired to call Guard base URLs with `Authorization: Bearer` headers ([Bring your own agent](/agents/agent-templates/#own-agent)).

## 1. Add the agent on your Guard server {#add-agent}

Log in to your paired Ubuntu server and register your custom agent:

```sh
geometer agent add my-agent \
  --upstreams razorpay,whatsapp,calendar \
  --deposit 200 --refund-limit 100 --owner-whatsapp +919800000001 \
  --whatsapp-number-id 123456789012345 --calendar-id shop@group.calendar.google.com
```

(Leave out `--upstreams` and pass `--upi-id <upi-id> --payee "<name>"` instead if the place takes UPI without a payment gateway.)

Note the Guard endpoints (`https://<your-domain>/g/my-agent/razorpay`, `https://<your-domain>/g/my-agent/whatsapp`, `https://<your-domain>/g/my-agent/calendar`) and read the per-Guard bearer credentials from `secrets/agents/my-agent/credentials.env` on the server.

## 2. Add Guard credentials as RunPod Secrets {#secrets}

1. In the RunPod console, open **Secrets** and save each per-Guard bearer credential from `secrets/agents/my-agent/credentials.env` (`GEOMETER_RAZORPAY_CREDENTIAL`, `GEOMETER_WHATSAPP_CREDENTIAL`, `GEOMETER_CALENDAR_CREDENTIAL`).
2. In your Serverless endpoint or Pod template's **Environment Variables**, set your Guard base URLs and reference each secret using RunPod's template syntax:

```text
GEOMETER_RAZORPAY_URL=https://<your-domain>/g/my-agent/razorpay
GEOMETER_RAZORPAY_CREDENTIAL={{ RUNPOD_SECRET_GEOMETER_RAZORPAY_CREDENTIAL }}
GEOMETER_WHATSAPP_URL=https://<your-domain>/g/my-agent/whatsapp
GEOMETER_WHATSAPP_CREDENTIAL={{ RUNPOD_SECRET_GEOMETER_WHATSAPP_CREDENTIAL }}
GEOMETER_CALENDAR_URL=https://<your-domain>/g/my-agent/calendar
GEOMETER_CALENDAR_CREDENTIAL={{ RUNPOD_SECRET_GEOMETER_CALENDAR_CREDENTIAL }}
```

Do not put the client's real Razorpay, WhatsApp or Google Calendar keys in RunPod. Those stay inside Guard on your paired Ubuntu server.

## 3. Deploy your custom agent on RunPod {#deploy}

1. Deploy your custom agent container as a **Load Balancing** Serverless HTTP endpoint so it serves direct HTTPS traffic at `https://<endpoint-id>.api.runpod.ai` (with a `/ping` health route as RunPod requires), or run it on an always-on Pod exposing an HTTPS address.
2. Keep at least one active worker if you want customer visits and webhooks to answer without cold-start delay.
3. Serve customer pages as plain server-rendered HTML with inline CSS and relative links/forms (see [What your custom page must handle](/agents/deploy/connect-to-streetlist/#page-requirements)), and keep owner pages under `/owner` or `/o/*`.

## 4. Connect the place to Streetlist {#streetlist}

On your paired Ubuntu server, connect the RunPod endpoint URL to a Streetlist slug:

```sh
geometer agent streetlist my-agent \
  --slug glow-salon \
  --page-url https://<endpoint-id>.api.runpod.ai
```

Or open `https://<your-domain>/agents/my-agent` in the builder panel, enter the Streetlist name and your RunPod URL, and choose **Connect to Streetlist**.

Check the live address and stable QR link (`https://streetlist.in/p/<id>`):

```sh
geometer agent streetlist my-agent
geometer agent show my-agent
```

Streetlist proxies customer visits to `https://<your-domain>/s/my-agent/` under a strict no-script CSP and per-visitor rate limits, Caddy forwards to your RunPod URL with cookies stripped and redirects rewritten cleanly, and `/owner` or `/o/*` redirects to `https://<endpoint-id>.api.runpod.ai/owner` (isolated on your RunPod origin, separate from your builder panel). See [Connect your custom place to Streetlist](/agents/deploy/connect-to-streetlist/).

## 5. Run the crash test before launch {#check}

Before sharing the link with a client, run the crash test against your agent on your Guard server or on a laptop with `geo-guard` installed:

```sh
geometer agent set my-agent --run "node /srv/my-agent/server.js" --version <git-sha>
geometer agent crash-test my-agent
```

See [Check it before it goes live](/agents/check-before-live/#crash-test) for what the crash test checks and what it leaves out.

## Host an open-weight model for the model Guard {#own-model}

You can also use RunPod strictly to host an open-weight GPU model with vLLM behind Geometer's model Guard. Deploy a RunPod Serverless vLLM worker (standard OpenAI-compatible URL `https://api.runpod.ai/v2/<endpoint-id>/openai/v1`, or a Load Balancing vLLM endpoint `https://<endpoint-id>.api.runpod.ai/v1`) and point `model.selfHosted` in `geometer.json` on your paired Ubuntu server at it:

```json
"model": {
  "wire": "openai",
  "model": "Qwen/Qwen2.5-7B-Instruct",
  "selfHosted": {
    "url": "https://api.runpod.ai/v2/<endpoint-id>/openai/v1",
    "rate": { "inputUsdPerMillion": 0.15, "outputUsdPerMillion": 0.30 }
  }
}
```

1. Hand your RunPod API key (or the API key configured on your Load Balancing vLLM worker) to Geometer with `geometer model-key`. It goes to the model Guard only.
2. Set `model` to the exact model name your vLLM worker serves, and optionally set `rate` to your estimated cost per million tokens in US dollars.
3. Run `geometer check` and `geometer deploy` so the model Guard reloads with the new setting.

Every model call still goes through the model Guard with the same model pin, daily cap and kill switch. You can use this pattern for Geometer's own templates, or combine it with a custom agent hosted on RunPod and connected to Streetlist. Full details are in [A model you host](/agents/deploy-on-your-server/#own-model).

## The provider's own pages {#provider}

- [Deploy vLLM on RunPod Serverless](https://docs.runpod.io/serverless/vllm/get-started)
- [Load balancing endpoints](https://docs.runpod.io/serverless/load-balancing/overview)
- [Build a load balancing worker](https://docs.runpod.io/serverless/load-balancing/build-a-worker)
- [Manage Secrets](https://docs.runpod.io/pods/templates/secrets)
- [RunPod pricing](https://www.runpod.io/pricing)
