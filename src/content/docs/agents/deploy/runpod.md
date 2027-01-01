---
title: "Run your agent or a model on RunPod"
description: "Your agent or your own AI model runs on RunPod. Guard and the real keys stay on a small server of your own."
---

You can use RunPod in two ways: to run an agent that you built, or to run an AI model that you host yourself. Two machines do the work:

- **Your own small server** runs Guard. It holds the real keys for payments, messages and the calendar, and it checks each action.
- **RunPod** runs your agent or your model, and holds no real keys of the business.

You pay RunPod and the server yourself. Geometer has one flat price for each business that you serve ([Plans and what Geometer charges](/agents/plans-and-prices/#builders)).

If you only want to host a model, go to [Host your own AI model](#own-model).

:::caution[Not yet tried from start to finish]
We wrote these steps from the documentation of RunPod. We have not tried them from start to finish yet. If a step looks different on your screen, the page of RunPod is right (the links are at the end). The Geometer steps stay the same.
:::

<details>
<summary>Why you need two machines</summary>

RunPod runs containers. It gives you no full Linux server, and no Docker inside a container. Guard and its tools need both, so they run on a small Ubuntu server of your own: [DigitalOcean](/agents/deploy/digitalocean/), [AWS Lightsail](/agents/deploy/aws-lightsail/), [Google Cloud](/agents/deploy/google-cloud/), [Hetzner](/agents/deploy/hetzner/) or [any Ubuntu server](/agents/deploy/ubuntu-server/). Your server also tells Geometer that it is alive, so that we can warn you when it stops.

</details>

## What you need {#need}

- Your own Ubuntu server with Geometer on it, and a domain that works with HTTPS ([Put Geometer on your own server](/agents/deploy-on-your-server/)).
- A RunPod account, and a container image of your agent or a model that you want to host. See [the prices of RunPod](https://www.runpod.io/pricing).
- An agent that sends its payments, messages and calendar entries to Guard ([Bring your own agent](/agents/agent-templates/#own-agent)).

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

## 2. Give RunPod the addresses and the passes {#secrets}

1. In the RunPod console, open **Secrets**. Save each pass from `credentials.env` there: `GEOMETER_RAZORPAY_CREDENTIAL`, `GEOMETER_WHATSAPP_CREDENTIAL` and `GEOMETER_CALENDAR_CREDENTIAL`.
2. In the **Environment Variables** of your endpoint or Pod, write the Guard addresses and the names of the secrets:

```text
GEOMETER_RAZORPAY_URL=https://<your-domain>/g/my-agent/razorpay
GEOMETER_RAZORPAY_CREDENTIAL={{ RUNPOD_SECRET_GEOMETER_RAZORPAY_CREDENTIAL }}
GEOMETER_WHATSAPP_URL=https://<your-domain>/g/my-agent/whatsapp
GEOMETER_WHATSAPP_CREDENTIAL={{ RUNPOD_SECRET_GEOMETER_WHATSAPP_CREDENTIAL }}
GEOMETER_CALENDAR_URL=https://<your-domain>/g/my-agent/calendar
GEOMETER_CALENDAR_CREDENTIAL={{ RUNPOD_SECRET_GEOMETER_CALENDAR_CREDENTIAL }}
```

Do not put the real Razorpay, WhatsApp or Google Calendar keys in RunPod. They stay in Guard, on your own server.

## 3. Start the agent on RunPod {#deploy}

1. Start your container as a **Load Balancing** endpoint. Its address is `https://<endpoint-id>.api.runpod.ai`. RunPod asks for a page `/ping` that says if the agent works. A Pod that is always on works too.
2. Keep one worker active. Without it, the next visitor waits while the agent starts.
3. Look at your page. It must work without scripts, and the pages for the owner must be under `/owner` or `/o/`. See [What your page must do](/agents/deploy/connect-to-streetlist/#page-requirements).

## 4. Give it an address on Streetlist {#streetlist}

Run this on your own server:

```sh
geometer agent streetlist my-agent \
  --slug glow-salon \
  --page-url https://<endpoint-id>.api.runpod.ai
```

Your customers then open `https://streetlist.in/glow-salon`. To see this address and the one for the QR code, run:

```sh
geometer agent streetlist my-agent
```

Customers stay on Streetlist. The owner signs in at your agent's own address on RunPod. [Put your own agent on Streetlist](/agents/deploy/connect-to-streetlist/) says how this works, how to do it from your panel, and how to take the page off again.

## 5. Test it before you share it {#check}

The crash test starts your agent and plays things that can go wrong, such as a lost answer or the same message twice. Run it on your own server, or on a laptop that has `geo-guard`.

```sh
geometer agent set my-agent --run "node /srv/my-agent/server.js" --version <git-sha>
geometer agent crash-test my-agent
```

[Check it before it goes live](/agents/check-before-live/#crash-test) says what the test checks, and what it leaves out.

## Host your own AI model {#own-model}

You can also run an open model on RunPod with vLLM, a program that serves AI models. Start a Serverless vLLM worker. On your own server, write its address into `geometer.json`:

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

With a Load Balancing endpoint, the address is `https://<endpoint-id>.api.runpod.ai/v1`.

1. Give your RunPod key to Geometer with `geometer model-key`.
2. In `model`, write the exact name that vLLM answers to. In `rate`, you can write your own cost for a million tokens, in US dollars.
3. Run `geometer check` and then `geometer deploy`.

The daily limit and the stop switch work as for any other model. [A model you host](/agents/deploy-on-your-server/#own-model) says more.

## The pages of RunPod {#provider}

- [Run a model with vLLM](https://docs.runpod.io/serverless/vllm/get-started)
- [Load Balancing endpoints](https://docs.runpod.io/serverless/load-balancing/overview)
- [Build a worker for a Load Balancing endpoint](https://docs.runpod.io/serverless/load-balancing/build-a-worker)
- [Secrets](https://docs.runpod.io/pods/templates/secrets)
- [Prices](https://www.runpod.io/pricing)
