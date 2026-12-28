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
- A root page URL (`--page-url`, with no path suffix) where your custom agent serves its customer page, either over HTTPS on a host such as Render, Modal or RunPod (for example `https://my-agent.onrender.com`), or at a private address on your server's network (`http://10.x.x.x:port`).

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
        │  • strips Cookie/Authorization upstream and Set-Cookie downstream
        │  • enforces a sandboxed no-script CSP so custom pages cannot touch your panel
        │  • redirects /owner and /o/* straight to <page-url>/owner (for https:// upstreams)
        │  • rewrites /path and same-origin redirects back to /s/<name>/path
        │  • proxies customer requests to your --page-url
        ▼
  Your custom agent
        │  • calls https://<your-domain>/g/<name>/<service> with its Guard bearer credential
        ▼
  Geometer Guard on your paired Ubuntu server ──► Razorpay / WhatsApp / Google Calendar
```

- **Customer visits stay on `streetlist.in`.** A visitor opens `https://streetlist.in/<slug>/` or scans the stable QR address `https://streetlist.in/p/<id>`. Streetlist's front door looks up the slug in the fleet directory and proxies customer requests to `https://<your-domain>/s/<name>/`.
- **Custom pages are isolated from both `streetlist.in` and your builder panel.** Streetlist serves proxied customer responses with a strict no-script Content Security Policy (CSP) and per-visitor rate limits. On your own server, Caddy strips `Cookie` and `Authorization` going upstream, strips `Set-Cookie` coming back, blocks service workers (`*/sw.js`), and overwrites the response CSP with a sandboxed no-script policy so a custom page can never read your builder panel's cookies or submit actions to your panel.
- **Owner sign-in stays on your custom app's own domain.** Requests to `/owner` and `/o/*` redirect through `https://<your-domain>/s/<name>/owner` straight to `<page-url>/owner` (when `--page-url` is an `https://` origin), so owner sign-in cookies and scripts run on your app's own origin without touching `streetlist.in` or your builder panel.
- **Real keys stay inside Guard.** Your custom agent never holds provider keys; it calls `https://<your-domain>/g/<agent>/<service>` using the per-Guard bearer credentials from `secrets/agents/<agent>/credentials.env`.

## Connect from the command line {#cli}

On your paired Ubuntu server (with `GEOMETER_SERVER` set, or `--server <folder>`), connect the agent to a Streetlist slug and its page URL:

```sh
geometer agent streetlist my-agent \
  --slug glow-salon \
  --page-url https://my-agent.onrender.com
```

- `--slug` is the public name in `https://streetlist.in/<slug>`.
- `--page-url` is the root origin where your custom agent serves its page, with no path suffix (for example `https://my-agent.onrender.com`, not `https://my-agent.onrender.com/app`).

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

Customer pages on `https://streetlist.in/<slug>/` are served through Streetlist's front door with a strict policy (`default-src 'none'; script-src 'none'; worker-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action https://streetlist.in/<slug>/; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'`). Design your custom customer pages to match those rules:

- **Use a root origin for `--page-url` (no path).** Give the host root such as `https://my-agent.onrender.com` or `https://me--salon.modal.run`, not a subfolder like `/app`.
- **Use relative links and form actions.** Write `href="menu"` and `action="book"` (or `action="./book"`), not root-absolute `/menu` or `/book`. On `https://streetlist.in/<slug>/`, a leading `/` jumps outside `/<slug>/`, and Streetlist's `form-action` policy blocks form submissions outside `https://streetlist.in/<slug>/`.
- **Use relative or same-origin redirects after forms.** After a form `POST`, return a normal `303` redirect to a relative path (`Location: booked?id=42`), a root-relative path (`Location: /booked?id=42`), or your own `--page-url` origin (`Location: https://my-agent.onrender.com/booked?id=42`). Caddy rewrites those under `/s/<name>/` and Streetlist rewrites them to `https://streetlist.in/<slug>/booked?id=42`. Redirects to external domains (or protocol-relative `//...` URLs) are refused with `502`.
- **Keep styles inline.** `<style>...</style>` blocks and `style="..."` attributes are allowed (`style-src 'unsafe-inline'`). External `<link rel="stylesheet">` files are blocked by `default-src 'none'`.
- **Inline pictures as `data:` URIs.** `img-src data:` allows inline data-URI images (such as small SVGs or PNGs). External image URLs and separate image files like `/logo.png` are blocked.
- **Render HTML without browser scripts or service workers.** JavaScript (`script-src 'none'`) and workers (`worker-src 'none'`, `*/sw.js` returns `404`) are blocked on proxied customer pages.
- **Do not rely on cookies on customer pages.** Both Streetlist and Caddy strip `Cookie` going upstream and strip `Set-Cookie` on responses for customer pages. Keep authenticated owner views under `/owner` or `/o/*` on a public `https://` `--page-url`: requests to `/owner` and `/o/*` redirect straight to `<page-url>/owner`, where cookies, sessions and scripts work normally on your app's own domain (isolated from both `streetlist.in` and your builder panel). (A private `http://10.x` `--page-url` cannot be redirected to from public browsers, so its `/owner` pages stay cookie-free and script-free.)
- **Send every provider action through Guard.** Call `https://<your-domain>/g/<agent>/<service>` with the per-Guard bearer credentials from `secrets/agents/<agent>/credentials.env`.
- **Keep your server paired and run the crash test.** Heartbeats to [agents.geometer.dev/account](https://agents.geometer.dev/account/) keep your server linked for the builder licence, and `geometer agent crash-test <name>` checks your agent before launch ([Check it before it goes live](/agents/check-before-live/#crash-test)).

## Guides for custom agent hosts {#hosts}

- [Set up with Render](/agents/deploy/render/)
- [Set up with Modal](/agents/deploy/modal/)
- [Set up with RunPod](/agents/deploy/runpod/)
- [Put Geometer on your own server](/agents/deploy-on-your-server/)
