---
title: "Put your own agent on Streetlist"
description: "Give an agent that you built an address on streetlist.in. It keeps running on your own server or host."
---

You built an agent yourself, and it runs on your own server or at a host such as Render, Modal or RunPod. This page shows how to give it an address on Streetlist.

Your customers open `https://streetlist.in/<slug>`, or they scan a QR code that stays the same. The agent keeps running where it runs now. Its owner signs in on your own address, not on Streetlist.

:::caution[Not yet tried with a real business]
Geometer's own tests check this link. No real business has used it yet. If a step differs on your server, `geometer agent streetlist --help` shows the options of your version.
:::

## What you need {#need}

- Your own Ubuntu server with Geometer on it, paired with your account ([Put Geometer on your own server](/agents/deploy-on-your-server/)).
- An agent that you added there with `geometer agent add` ([Bring your own agent](/agents/agent-templates/#own-agent)). It sends its payments, messages and calendar entries through Guard.
- The address where your agent shows its page to customers, for example `https://my-agent.onrender.com`. Use the address alone, with no path after it. An address in the private network of your server works too (`http://10.x.x.x:port`).

## What happens when a customer opens the page {#traffic}

| What happens | Where |
| --- | --- |
| A customer opens `https://streetlist.in/<slug>` or scans the QR code. | Streetlist |
| Streetlist asks your server for the page. | Your server, at `https://<your-domain>/s/<name>/` |
| Your server asks your agent for the page. | Your agent, at its own address |
| The agent wants to take a payment or send a message. Guard checks it first. | Guard, on your server |
| The owner signs in. | Your agent, at its own address |

Three things follow from this:

- **Customers stay on Streetlist.** The address and the QR code stay the same when you move your agent to another host.
- **Your page is kept apart.** It cannot read the pages of other businesses, and it cannot touch your own panel.
- **The real keys stay in Guard.** Your agent only has a pass for Guard.

<details>
<summary>In technical terms</summary>

```text
Customer
   │  https://streetlist.in/<slug>/   or   https://streetlist.in/p/<id> (QR)
   ▼
Streetlist front door
   │  finds <slug> in Geometer's directory, limits the visits of each visitor,
   │  sends /owner and /o/* to https://<your-domain>/s/<name>/owner
   ▼
Caddy on your server   https://<your-domain>/s/<name>/*
   │  sends /owner and /o/* on to <page-url>/owner (for an https:// address)
   ▼
Your agent   <page-url>
   │  calls https://<your-domain>/g/<name>/<service> with its Guard credential
   ▼
Guard on your server ──► Razorpay, WhatsApp, Google Calendar
```

- Streetlist serves the page with a Content Security Policy that allows no scripts.
- Caddy removes `Cookie` and `Authorization` from the request and `Set-Cookie` from the answer. It answers `404` to `*/sw.js`, and it replaces the policy of the page with a sandbox that allows no scripts.
- Caddy and Streetlist change the addresses in redirects, so a visitor stays on `https://streetlist.in/<slug>/`.
- The Guard credentials are in `secrets/agents/<agent>/credentials.env` on your server.

</details>

## Connect it from the command line {#cli}

Run this on your server. `--slug` is the name in the Streetlist address. `--page-url` is the address of your agent.

```sh
geometer agent streetlist my-agent \
  --slug glow-salon \
  --page-url https://my-agent.onrender.com
```

The same command without options shows the Streetlist address and the address for the QR code:

```sh
geometer agent streetlist my-agent
```

To take the page off Streetlist, run:

```sh
geometer agent streetlist my-agent --disconnect
```

If `geometer` does not find your server folder, add `--server <folder>` or set `GEOMETER_SERVER`.

## Connect it from your panel {#panel}

1. Open `https://<your-domain>/agents/<name>`.
2. Enter the Streetlist name and the address of your agent.
3. Choose **Connect to Streetlist**.

On the same page, **Disconnect from Streetlist** takes it off again.

## What your page must do {#page-requirements}

Scripts, cookies and files from other addresses do not work on a Streetlist page. Build your customer page like this:

| Do this | Why |
| --- | --- |
| Build the whole page on your server. | Scripts do not run on a Streetlist page. |
| Put your styles in the page, in `<style>` or `style="..."`. | Separate style files are blocked. |
| Put small pictures in the page, as `data:` addresses. | Separate picture files are blocked. |
| Write links and forms without a slash at the start: `href="menu"`, `action="book"`. | A slash at the start leaves `/<slug>/`, and the form is blocked. |
| After a form, send the visitor to a page of your own, with status `303`. | Streetlist corrects the address for you. It refuses an address of another site with `502`. |
| Do not use cookies on customer pages. | Streetlist removes them. |
| Put pages for the owner under `/owner` or `/o/`. | They open at your agent's own address, where sign-in, cookies and scripts work. |
| Send every payment, message and calendar entry through Guard. | Guard holds the keys and your limits. |

An address in a private network (`http://10.x.x.x`) cannot be opened from outside. With such an address, the owner's pages also have no cookies and no scripts.

<details>
<summary>In technical terms</summary>

The policy of a customer page is:

```text
default-src 'none'; script-src 'none'; worker-src 'none'; style-src 'unsafe-inline';
img-src data:; form-action https://streetlist.in/<slug>/; connect-src 'none';
frame-ancestors 'none'; base-uri 'none'
```

After a form `POST`, answer `303` with a relative `Location` (`booked?id=42`), one that starts at the root (`/booked?id=42`) or one at your own `--page-url`. Caddy changes it to `/s/<name>/…`, and Streetlist changes that to `https://streetlist.in/<slug>/…`. An address that starts with `//` counts as another site.

</details>

Before you share the address, run the crash test: `geometer agent crash-test <name>`. [Check it before it goes live](/agents/check-before-live/#crash-test) says what it checks.

## Guides for each host {#hosts}

- [Run your agent on Render](/agents/deploy/render/)
- [Run your agent or a model on Modal](/agents/deploy/modal/)
- [Run your agent or a model on RunPod](/agents/deploy/runpod/)
