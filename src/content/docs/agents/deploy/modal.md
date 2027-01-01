---
title: "Run your agent or a model on Modal"
description: "Your agent or your own AI model runs on Modal. Guard and the real keys stay on a small server of your own."
---

You can use Modal in two ways: to run an agent that you built, or to run an AI model that you host yourself. Two machines do the work:

- **Your own small server** runs Guard. It holds the real keys for payments, messages and the calendar, and it checks each action.
- **Modal** runs your agent or your model, and holds no real keys of the business.

You pay Modal and the server yourself. Geometer has one flat price for each business that you serve ([Plans and what Geometer charges](/agents/plans-and-prices/#builders)).

If you only want to host a model, go to [Host your own AI model](#own-model).

:::caution[Not yet tried from start to finish]
We wrote these steps from the documentation of Modal. We have not tried them from start to finish yet. If a step looks different on your screen, the page of Modal is right (the links are at the end). The Geometer steps stay the same.
:::

<details>
<summary>Why you need two machines</summary>

Modal runs Python functions and containers. It gives you no full Linux server, and no Docker inside a container. Guard and its tools need both, so they run on a small Ubuntu server of your own: [DigitalOcean](/agents/deploy/digitalocean/), [AWS Lightsail](/agents/deploy/aws-lightsail/), [Google Cloud](/agents/deploy/google-cloud/), [Hetzner](/agents/deploy/hetzner/) or [any Ubuntu server](/agents/deploy/ubuntu-server/). Your server also tells Geometer that it is alive, so that we can warn you when it stops.

</details>

## What you need {#need}

- Your own Ubuntu server with Geometer on it, and a domain that works with HTTPS ([Put Geometer on your own server](/agents/deploy-on-your-server/)).
- A Modal account, and the `modal` program on your laptop, signed in with `modal setup`. See [the prices of Modal](https://modal.com/pricing).
- Your agent in Python, or a model that you want to host.

## 1. Add the agent on your server {#add-agent}

Log in to your own server and add the agent. The options set its limits: the deposit that it may ask for, and the refund that it may give alone.

```sh
geometer agent add my-agent \
  --upstreams razorpay,whatsapp,calendar \
  --deposit 200 --refund-limit 100 --owner-whatsapp +919800000001 \
  --whatsapp-number-id 123456789012345 --calendar-id shop@group.calendar.google.com
```

If the business takes UPI without a payment gateway, leave out `--upstreams` and write `--upi-id <upi-id> --payee "<name>"` instead.

The command prints one Guard address for each service, for example `https://<your-domain>/g/my-agent/razorpay`. Your agent also needs one pass for each address. The passes are in the file `secrets/agents/my-agent/credentials.env` on your server.

## 2. Give Modal the addresses and the passes {#secrets}

Make a Modal Secret with the Guard addresses from step 1 and the passes from `credentials.env`:

```sh
modal secret create my-agent-guard \
  GEOMETER_RAZORPAY_URL="https://<your-domain>/g/my-agent/razorpay" \
  GEOMETER_RAZORPAY_CREDENTIAL="<razorpay credential from credentials.env>" \
  GEOMETER_WHATSAPP_URL="https://<your-domain>/g/my-agent/whatsapp" \
  GEOMETER_WHATSAPP_CREDENTIAL="<whatsapp credential from credentials.env>" \
  GEOMETER_CALENDAR_URL="https://<your-domain>/g/my-agent/calendar" \
  GEOMETER_CALENDAR_CREDENTIAL="<calendar credential from credentials.env>"
```

Do not put the real Razorpay, WhatsApp or Google Calendar keys in Modal. They stay in Guard, on your own server.

## 3. Start the agent on Modal {#deploy}

This example is a small web app with one page:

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

Start it from your laptop:

```sh
modal deploy app.py
```

Modal prints the address, for example `https://<workspace>--my-agent-serve.modal.run`. Look at your page there. It must work without scripts, and the pages for the owner must be under `/owner` or `/o/`. See [What your page must do](/agents/deploy/connect-to-streetlist/#page-requirements).

An unused app stops, and the next visitor waits while it starts. To keep one copy running, set `min_containers=1`.

## 4. Give it an address on Streetlist {#streetlist}

Run this on your own server:

```sh
geometer agent streetlist my-agent \
  --slug glow-salon \
  --page-url https://<workspace>--my-agent-serve.modal.run
```

Your customers then open `https://streetlist.in/glow-salon`. To see this address and the one for the QR code, run:

```sh
geometer agent streetlist my-agent
```

Customers stay on Streetlist. The owner signs in at your agent's own address on Modal. [Put your own agent on Streetlist](/agents/deploy/connect-to-streetlist/) says how this works, how to do it from your panel, and how to take the page off again.

## 5. Test it before you share it {#check}

The crash test starts your agent and plays things that can go wrong, such as a lost answer or the same message twice. Run it on your own server, or on a laptop that has `geo-guard`. This example starts the same app with `uvicorn`.

```sh
geometer agent set my-agent --run "uvicorn app:web --host 127.0.0.1 --port \$PORT" --version <git-sha>
geometer agent crash-test my-agent
```

[Check it before it goes live](/agents/check-before-live/#crash-test) says what the test checks, and what it leaves out.

## Host your own AI model {#own-model}

You can also run an open model on Modal with vLLM, a program that serves AI models. On your own server, write its address into `geometer.json`:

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

1. Protect the model with a key, for example with the option `--api-key` of vLLM. Give this key to Geometer with `geometer model-key`.
2. In `model`, write the exact name that vLLM answers to. In `rate`, you can write your own cost for a million tokens, in US dollars.
3. Run `geometer check` and then `geometer deploy`.

The daily limit and the stop switch work as for any other model. [A model you host](/agents/deploy-on-your-server/#own-model) says more.

## The pages of Modal {#provider}

- [Web endpoints](https://modal.com/docs/guide/webhooks)
- [Secrets](https://modal.com/docs/guide/secrets)
- [Run a model with vLLM](https://modal.com/docs/examples/vllm_inference)
- [Prices](https://modal.com/pricing)
