---
title: "Connect your custom place to Streetlist"
description: "Give a custom agent behind Guard a streetlist.in address and QR link, while your code and owner sign-in stay on your own server or AI cloud."
---

:::caution[Not yet tried end to end]
Connecting a custom place to Streetlist is checked by Geometer's own tests, not yet with a real public shop. If a step differs on your server, run `geometer agent streetlist --help` to see the options on your installed version.
:::

Custom agents do not run on Streetlist's shared Operator server. You run your agent on your own paired Ubuntu server or on an AI cloud platform such as [Render](/agents/deploy/render/), [Modal](/agents/deploy/modal/) or [RunPod](/agents/deploy/runpod/), with Geometer Guard in front of its actions. Once the agent is registered on your paired server, you can give its customer page a Streetlist address (`https://streetlist.in/<slug>`) and a stable QR address (`https://streetlist.in/p/<id>`).

## What you need {#need}

- A paired Ubuntu server running Geometer Guard and the deploy bundle ([Put Geometer on your own server](/agents/deploy-on-your-server/)). Pair it at [agents.geometer.dev/account](https://agents.geometer.dev/account/) so heartbeats run for the builder licence ([Plans and what Geometer charges](/agents/plans-and-prices/#builders)).
- A custom agent added on that server with `geometer agent add` ([Bring your own agent](/agents/agent-templates/#own-agent)). Your agent calls its Guard endpoints (`https://<your-domain>/g/<agent>/<service>`) using its per-Guard bearer credentials from `secrets/agents/<agent>/credentials.env`.
- A page URL (`--page-url`) where your custom agent serves its customer page, either over HTTPS on a host such as Render, Modal or RunPod, or at a private address on your server's network.

## How traffic flows {#traffic}

```text
Visitor opens https://streetlist.in/<slug>/  (or QR: https://streetlist.in/p/<id>)
        │
        ▼
  Streetlist front door
        │  • looks up <slug> in Geometer's fleet directory
        │  • applies a strict no-script CSP and per-visitor rate limits
        │  • proxies customer requests to https://<your-domain>/s/<name>/
        │  • redirects owner pages (/owner, /o/*) to https://<your-domain>/s/<name>/owner
        ▼
  Caddy on your paired Ubuntu server  (https://<your-domain>/s/<name>/*)
        │  • proxies to your --page-url (Render, Modal, RunPod, or a private service)
        ▼
  Your custom agent
        │  • calls https://<your-domain>/g/<name>/<service> with its Guard bearer credential
        ▼
  Geometer Guard on your paired Ubuntu server ──► Razorpay / WhatsApp / Google Calendar
```

- **Customer visits stay on `streetlist.in`.** A visitor opens `https://streetlist.in/<slug>/` or scans the stable QR address `https://streetlist.in/p/<id>`. Streetlist's front door looks up the slug in the fleet directory and proxies customer requests to `https://<your-domain>/s/<name>/`.
- **Browser scripts are blocked on the shared origin.** Streetlist serves proxied customer responses with a strict no-script Content Security Policy (CSP) and per-visitor rate limits, so custom pages stay isolated on `streetlist.in`.
- **Caddy forwards to your host.** Caddy on your paired Ubuntu server proxies `/s/<name>/*` to your `--page-url`, whether that is Render, Modal, RunPod or a private service on your network.
- **Owner sign-in stays on your domain.** Requests to `/owner` and `/o/*` redirect to `https://<your-domain>/s/<name>/owner`, so no owner sign-in crosses the shared Streetlist origin.
- **Real keys stay inside Guard.** Your custom agent never holds provider keys; it calls `https://<your-domain>/g/<agent>/<service>` using the per-Guard bearer credentials from `secrets/agents/<agent>/credentials.env`.

## Connect from the command line {#cli}

On your paired Ubuntu server (with `GEOMETER_SERVER` set, or `--server <folder>`), connect the agent to a Streetlist slug and its page URL:

```sh
geometer agent streetlist my-agent \
  --slug glow-salon \
  --page-url https://my-agent.onrender.com
```

- `--slug` is the public name in `https://streetlist.in/<slug>`.
- `--page-url` is the base address where your custom agent serves its page.

Inspect the live Streetlist link and stable QR address (`https://streetlist.in/p/<id>`):

```sh
geometer agent streetlist my-agent
geometer agent show my-agent
```

Disconnect the custom place from Streetlist at any time:

```sh
geometer agent streetlist my-agent --disconnect
```

## Connect from the builder panel {#panel}

1. Open your server's builder panel and go to `https://<your-domain>/agents/<name>`.
2. Enter the Streetlist name (`<slug>`) and where your custom agent serves its page (`--page-url`).
3. Choose **Connect to Streetlist**.

To unlink the Streetlist address later, open the same page and choose **Disconnect from Streetlist**.

## What your custom page must handle {#page-requirements}

- **Render HTML without browser scripts.** Streetlist's no-script CSP blocks inline and external JavaScript on proxied customer pages, so forms and links should work as plain server-rendered HTML and CSS.
- **Put owner controls under `/owner` or `/o/*`.** Streetlist redirects those paths straight to `https://<your-domain>/s/<name>/owner`, where your own domain handles owner sign-in.
- **Send every provider action through Guard.** Call `https://<your-domain>/g/<agent>/<service>` with the per-Guard bearer credentials from `secrets/agents/<agent>/credentials.env`.
- **Keep your server paired.** Heartbeats to [agents.geometer.dev/account](https://agents.geometer.dev/account/) keep your server linked for the builder licence.
- **Run the crash test before launch.** Run `geometer agent crash-test <name>` before sharing the link with a client ([Check it before it goes live](/agents/check-before-live/#crash-test)).

## Guides for custom agent hosts {#hosts}

- [Set up with Render](/agents/deploy/render/)
- [Set up with Modal](/agents/deploy/modal/)
- [Set up with RunPod](/agents/deploy/runpod/)
- [Put Geometer on your own server](/agents/deploy-on-your-server/)
