---
title: "Set up with Render"
description: "Keep Geometer Guard on a small paired Ubuntu server, run your custom AI agent on Render, and connect its place to Streetlist."
---

:::caution[Not yet tried end to end]
Written from the provider's documentation; not yet tried end to end. If a step differs on your screen, the provider's own page (linked below) is right, and the Geometer steps after it stay the same.
:::

This guide shows how to run a custom AI agent on Render behind Geometer Guard and connect its customer page to Streetlist. Geometer charges for assurance (one flat builder licence per live client business; see [Plans and what Geometer charges](/agents/plans-and-prices/#builders)), not hosting: your Ubuntu server, your Render service, your AI key and your WhatsApp account are yours.

## How the two pieces fit {#architecture}

Render runs managed web services and containers, not root Ubuntu servers with `cloud-init.yaml` or Docker-in-Docker. Keep the two parts separate:

- **A small paired Ubuntu server runs Geometer Guard and the deploy bundle.** Set it up on [DigitalOcean](/agents/deploy/digitalocean/), [AWS Lightsail](/agents/deploy/aws-lightsail/), [Google Cloud](/agents/deploy/google-cloud/), [Hetzner](/agents/deploy/hetzner/) or [any Ubuntu server](/agents/deploy/ubuntu-server/), and pair it at [agents.geometer.dev/account](https://agents.geometer.dev/account/) so heartbeats run for the builder licence. It holds the real Razorpay, WhatsApp and Google Calendar keys inside Guard and serves HTTPS on `https://<your-domain>`.
- **Render runs your custom AI agent.** Your Render Web Service renders the customer page, takes webhooks, holds no real provider keys and sends every payment, WhatsApp and calendar action through your Guard endpoints (`https://<your-domain>/g/<agent>/<service>`).

Custom agents do not run on Streetlist's shared Operator server.

## What you need {#need}

- A paired Ubuntu server running Geometer Guard with HTTPS working on your domain ([Put Geometer on your own server](/agents/deploy-on-your-server/)).
- A Render account and a Git repository or Docker image for your custom agent. For a live client, use a paid always-on Web Service tier; Render's free web service tier spins down after inactivity, which delays incoming webhooks and customer visits. See [Render's pricing](https://render.com/pricing).
- Your custom agent wired to call Guard base URLs with `Authorization: Bearer` headers ([Bring your own agent](/agents/agent-templates/#own-agent)).

## 1. Add the agent on your Guard server {#add-agent}

Log in to your paired Ubuntu server and register the custom agent:

```sh
geometer agent add my-agent \
  --upstreams razorpay,whatsapp,calendar \
  --deposit 200 --refund-limit 100 --owner-whatsapp +919800000001 \
  --whatsapp-number-id 123456789012345 --calendar-id shop@group.calendar.google.com
```

(Leave out `--upstreams` and pass `--upi-id <upi-id> --payee "<name>"` instead if the place takes UPI without a payment gateway.)

Note the Guard endpoints printed for your agent (such as `https://<your-domain>/g/my-agent/razorpay`, `https://<your-domain>/g/my-agent/whatsapp` and `https://<your-domain>/g/my-agent/calendar`), and read its per-Guard bearer credentials (`GEOMETER_RAZORPAY_CREDENTIAL`, `GEOMETER_WHATSAPP_CREDENTIAL`, `GEOMETER_CALENDAR_CREDENTIAL`) from `secrets/agents/my-agent/credentials.env` on the server.

## 2. Set Guard URLs and credentials in Render {#secrets}

In the Render Dashboard, create a **Web Service** from your repository (or Docker image), open its **Environment** tab and add:

- The Guard base URLs your agent calls (`https://<your-domain>/g/my-agent/razorpay`, `https://<your-domain>/g/my-agent/whatsapp`, `https://<your-domain>/g/my-agent/calendar`).
- The per-Guard bearer credentials from `secrets/agents/my-agent/credentials.env`, either as environment variables or as a mounted **Secret File**.
- Your AI model API key if your Render service calls a model provider directly.

Do not place the client's real Razorpay, WhatsApp or Google Calendar keys in Render. Those stay inside Guard on your paired Ubuntu server.

## 3. Deploy the Render Web Service {#deploy}

1. Configure your build and start commands so the app listens on `PORT` (Render sets `PORT` for web services).
2. Choose a region close to your paired Ubuntu server and customers (for example Singapore on Render, near Bangalore or Mumbai).
3. Deploy the service and copy its HTTPS URL (for example `https://my-agent.onrender.com`, or a custom domain configured on Render).
4. Check that customer pages work as plain server-rendered HTML with inline CSS and relative links/forms (see [What your custom page must handle](/agents/deploy/connect-to-streetlist/#page-requirements)), and that owner pages sit under `/owner` or `/o/*`.

## 4. Connect the place to Streetlist {#streetlist}

On your paired Ubuntu server, connect your agent to a Streetlist slug and its Render URL:

```sh
geometer agent streetlist my-agent \
  --slug glow-salon \
  --page-url https://my-agent.onrender.com
```

Or open `https://<your-domain>/agents/my-agent` in the builder panel, enter the Streetlist name and your Render URL, and choose **Connect to Streetlist**.

Check the public link (`https://streetlist.in/glow-salon`) and stable QR address (`https://streetlist.in/p/<id>`):

```sh
geometer agent streetlist my-agent
geometer agent show my-agent
```

When a visitor opens `https://streetlist.in/glow-salon/`, Streetlist proxies customer traffic to `https://<your-domain>/s/my-agent/` under a strict no-script CSP and per-visitor rate limits, and Caddy on your server forwards it to your Render service with cookies stripped and redirects rewritten cleanly. Owner pages (`/owner`, `/o/*`) redirect straight to `https://my-agent.onrender.com/owner` (isolated on your Render origin, separate from your builder panel). See [Connect your custom place to Streetlist](/agents/deploy/connect-to-streetlist/) for how to inspect or disconnect it.

## 5. Run the crash test before launch {#check}

Before giving the link to a client, run the crash test against your agent on your Guard server or on a laptop with `geo-guard` installed:

```sh
geometer agent set my-agent --run "node /srv/my-agent/server.js" --version <git-sha>
geometer agent crash-test my-agent
```

See [Check it before it goes live](/agents/check-before-live/#crash-test) for what the crash test checks and what it leaves out.

## The provider's own pages {#provider}

- [Web Services](https://render.com/docs/web-services)
- [Environment variables and secret files](https://render.com/docs/environment-variables)
- [Render pricing](https://render.com/pricing)
