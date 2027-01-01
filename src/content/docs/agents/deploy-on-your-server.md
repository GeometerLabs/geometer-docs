---
title: "Put Geometer on your own server"
description: "From an empty Ubuntu server to the first live shop, with Guard in front of every action, and backups that you can restore."
---

You can run your helpers on a server of your own. Guard runs there too, and it checks every action of a helper before the action happens. You need no deep knowledge of Linux: one command sets everything up.

You pay the server, the AI provider and WhatsApp yourself. Geometer charges for the checks around your helpers, not for the server ([Plans and what Geometer charges](/agents/plans-and-prices/#builders)).

:::caution[Not yet tried from start to finish]
Geometer's own tests check the install. We have not tried it on a rented cloud server yet. We wrote the guides for each host from the documentation of that host.
:::

## The one-step path {#one-step}

1. **Make an Ubuntu server.** Take Ubuntu 22.04 or 24.04 with 2 processors (vCPU) and 4 GB of memory. That is enough for about ten businesses. Open the ports 22, 80 and 443. There is a guide for [DigitalOcean](/agents/deploy/digitalocean/) (Bangalore), [AWS Lightsail](/agents/deploy/aws-lightsail/) (Mumbai), [Google Cloud](/agents/deploy/google-cloud/) (Mumbai), [Hetzner](/agents/deploy/hetzner/) and [any Ubuntu server](/agents/deploy/ubuntu-server/).
2. **Point your domain at it.** Make an `A` record with the address of the server. The server gets its HTTPS certificate by itself.
3. **Get a pairing code.** On [agents.geometer.dev/account](https://agents.geometer.dev/account/) choose **Add a server**. The code works once and runs out after two hours.
4. **Run the install**, in one of two ways:

   - **The host has a field for user data** (DigitalOcean, Hetzner and most others). Paste the file [`bundle/cloud-init.yaml`](https://github.com/GeometerLabs/geometer-packs/blob/main/bundle/cloud-init.yaml) there. Fill in its four `FILL IN` values first: your SSH key, the release tag, your domain and the pairing code. The server installs itself and makes a user `builder`.
   - **Anywhere else**, log in as a normal user with `sudo` and run these lines. The second line only looks if the server is ready, and changes nothing. The third line installs.

     ```sh
     git clone --branch <release tag> https://github.com/GeometerLabs/geometer-packs.git ~/geometer/agents
     bash ~/geometer/agents/install.sh --check
     bash ~/geometer/agents/install.sh --pairing-code-file <(printf '%s\n' '<your pairing code>')
     ```

     The account page shows these lines with your code in them. The install asks for your domain, says what it will do, and asks before it changes anything.

5. **Sign in.** Run `geometer invite builder` on the server. It prints a link that opens your panel once. The panel then asks for the AI model and its key, the place for your backups and its key, and Google if a business uses a calendar. After that, add a business.

You can run the install again at any time. It only repairs or carries on. With `--dry-run` it prints each step and changes nothing.

<details>
<summary>What the install does, step by step</summary>

1. It installs Docker Engine and Node if they are missing. It checks each one against the key or the checksum of its publisher.
2. It checks that this copy is the release that you asked for.
3. It loads the Guard image.
4. It pairs the server with Geometer. It sends the code once.
5. It makes the server folder, and starts the deployer as a system service.
6. It starts HTTPS and the panel.

</details>

Your agent or your AI model can also run at [Render](/agents/deploy/render/), [Modal](/agents/deploy/modal/) or [RunPod](/agents/deploy/runpod/). Guard stays on your own small server. A company that wants everything inside its own cloud account uses [Run it in your company’s own network](/agents/enterprise-vpc/) instead.

## Connect your AI tool and your own agents {#connect-and-byo}

- **Your AI tool.** Run this on your laptop, not on the server. It connects Claude to the public part of one business. `cursor` and `vscode` work in the same way.

  ```sh
  geometer connect claude --url https://<domain>/s/<shop>/mcp
  ```

  The command keeps a copy of the settings file that it changes, and it puts no key into that file. With `--dry-run` it only shows the change.
- **Your own agent.** [Connect Guard to the tools you have](/agents/integrations/) has the connectors for TypeScript, Python, Go, Temporal, LangGraph and Google ADK.
- **Your company's own web service.** The same page shows how to turn its description into rules for Guard, and how named people approve held calls in a browser.

## Give your own agent a page on Streetlist {#streetlist}

An agent that you built can have an address on `streetlist.in` and a QR code. It keeps running on your server or at your host.

```sh
geometer agent streetlist <name> --slug <slug> --page-url <https://...>
```

[Put your own agent on Streetlist](/agents/deploy/connect-to-streetlist/) explains it.

## How much memory one business needs {#go}

Bookings, Orders, Fees, Stock orders and Listings are small programs. One business takes about 23 to 30 MB of memory, and it starts in less than a second. We measured this on a Mac, so watch your own server.

## What you get {#what-you-get}

Each business runs apart from the others. It has its own Guard for each service that it uses, such as WhatsApp, Razorpay or Google Calendar. The server adds these parts for all of them:

- A Guard for the AI model, with a daily limit.
- HTTPS, and one entry for the messages that arrive.
- The buttons with which an owner approves a call.
- An encrypted copy of all data, every night.
- A sign of life to Geometer, so that we can warn you when the server stops.

Guard checks every call of a helper. The helper holds no key. It can reach only its own Guards and the Guard for the AI model. When a Guard is down, nothing goes out.

Before a business starts, the server tests its limits. For each rule, it makes a forbidden call, and Guard must refuse it. When Guard does not refuse one, the business does not start, and you see which rule it was.

## What you need {#need}

- **A server.** Ubuntu 22.04 or 24.04, with 2 processors and 4 GB for about ten businesses. The ports 22, 80 and 443 are open.
- **A domain** with an `A` record that points at the server.
- **For each business:** its WhatsApp token and app secret, and the UPI ID where customers pay. A business that takes payments with Razorpay also needs its Razorpay key and webhook secret. A business that keeps its bookings in Google Calendar also needs a Google service account.
- **One key for the AI model.** All businesses on the server use it.
- **A place for the nightly copies** that is not this server: a storage bucket at Google Cloud Storage, Backblaze B2, Cloudflare, or any other service that speaks S3. Its key must be able to write and to read. **Set a rule on the bucket** that deletes copies after 30 days or more.
- **A pairing code** from your account page. Without it the server runs, but nobody outside sees when it stops, and no business starts with a production Guard.

## Set it up by hand {#by-hand}

This part is for engineers who want to do each step themselves. On this path you install Node 26 and Docker Engine (not Docker Desktop) yourself. Set `GEOMETER_SERVER` to your server folder, or add `--server <folder>` to each command.

### One example, from an empty server to the first shop {#first-shop}

```sh
git clone https://github.com/GeometerLabs/geometer-packs.git && cd geometer-packs/templates
docker pull ghcr.io/geometerlabs/geo-guard:0.3.0 && docker tag ghcr.io/geometerlabs/geo-guard:0.3.0 geo-guard:0.3.0

geometer init ~/geometer-server \
  --domain shops.example.com --reviewed-by your-name \
  --model-wire openai --model gpt-4o-mini \
  --licence-key <the 64 characters Geometer gave you> \
  --fleet-url https://fleet.geometer.dev --fleet-key-file ~/geometer-server/fleet_key \
  --snapshots-url s3://my-bucket/snapshots --snapshots-endpoint https://storage.googleapis.com \
  --age-identity-out ~/age-identity.txt

export GEOMETER_SERVER=~/geometer-server
geometer model-key ~/model-key.txt
geometer backup-key snapshots ~/snapshots-key.txt

geometer shop add glow-salon --template bookings \
  --upi-id glowsalon@okicici --payee "Glow Salon" \
  --whatsapp-number-id 123456789012345 --prepared-by "Divya, local Operator"
geometer check glow-salon
geometer deploy glow-salon
```

What each step does:

1. `init` makes the server folder and a pair of keys for the nightly copies. The secret key goes to `~/age-identity.txt`. **Move it off the server**, for example into a password manager. It is the only key that opens a copy, so it must not lie beside the copies. Bring it for a restore, and take it away again.
2. `model-key` and `backup-key` give the server its keys.
3. `shop add` makes the shop from a template. `--upi-id` and `--payee` say where customers pay. A shop with its own Razorpay account uses `--payment razorpay` instead. `--prepared-by` is the name that the owner reads in the monthly report ("Set up by: Divya, local Operator"). Without it the message says "your builder".
4. Before the next step, put the shop's keys as files into `secrets-inbox/glow-salon/`, one file for each key: `whatsapp_token`, `whatsapp_app_secret` and `whatsapp_verify_token`. A shop with Razorpay also needs `razorpay_key` (`key_id:key_secret`) and `razorpay_webhook_secret`. A shop with Google Calendar also needs `google_service_account.json`. The deployer moves each file to the one container that needs it, and deletes it from the folder. The panel does this for you when you add a shop there.
5. `check` starts nothing. It lists everything that is wrong.
6. `deploy` starts the shop and prints how many limits the running Guards confirmed, for example `12 of 12 limits proven to bite`. The go-live certificate has the same line.

When Guard does not refuse a forbidden call, nothing starts, and you see this:

```text
This was refused, and nothing was started or changed:
  - [tripwire:deposit-amount] g-glow-salon-razorpay: the rule "deposit-amount" would let a forbidden call through (0 of 4 tripwires passed). Nothing was started.
```

## The HTTPS entry {#https}

WhatsApp and Razorpay send their messages to an address of the shop. You find the addresses in the panel and in `status/glow-salon.json`. Enter them at each provider:

- WhatsApp, as the callback address, with your verify token: `https://shops.example.com/c/glow-salon/webhooks/whatsapp`
- Razorpay, as the webhook, when the shop uses it: `https://shops.example.com/c/glow-salon/webhooks/razorpay`

The server checks the signature of each message before it passes the message on. A provider that does not sign its messages gets a secret address instead, which is weaker.

## Keep the deployer running {#deployer}

The deployer is the program that carries out what you choose in the panel. It also makes the copy every night and tests one every week. Run it as a service:

```text
ExecStart=/usr/local/bin/geometer apply --watch
Restart=always
```

## A model you host (optional) {#own-model}

The model Guard calls a hosted provider with the key you hand in. You can point it at a model you run yourself instead: any server that speaks OpenAI-compatible chat completions, such as vLLM (including on [Modal](/agents/deploy/modal/#own-model) or [RunPod](/agents/deploy/runpod/#own-model)), llama.cpp's server or Ollama. Every call still goes through the model Guard, with the same model pin, daily cap and kill switch. If you do nothing, nothing changes. Geometer's Operator server does not take this setting.

```json
"model": {
  "wire": "openai",
  "model": "llama-local",
  "selfHosted": {
    "url": "https://models.example.in/v1",
    "rate": { "inputUsdPerMillion": 0.05, "outputUsdPerMillion": 0.10 }
  }
}
```

1. Start your model server with a key, and note the model name it answers to.
2. Add `selfHosted` to the `model` block of `geometer.json`, as above. Use `https`. Plain `http` is taken only for a private address on your own network (10.x, 172.16 to 31.x, 192.168.x).
3. Hand in the model server's key with `model-key`, as for a hosted provider. It goes to the model Guard only.
4. `rate` is optional: your own price per million tokens, in US dollars. The running costs count each call at it. Without it the calls are counted with no price, and the model line says it is a floor.
5. Run `check` for a shop, then `deploy` with no shop name. A change to `geometer.json` does not redeploy shops by itself.

`geo-model-gateway` can stand in front of your model server. It is in release 0.1.0 (`curl -fsSL https://geometer.dev/install.sh | GEO_VERSION=0.1.0 sh`) and in the image `ghcr.io/geometerlabs/geo-model-gateway:0.1.0`, not in later releases. It adds tokens, a monthly limit per account and a usage report, and keeps no message text. Its address is then the `url`, and a token it issues is the key you hand in. A config for a model server on the same machine:

```toml
listen = "0.0.0.0:8787"
store = "/var/lib/geo-model-gateway/gateway.db"

[upstream]
kind = "openai"
base_url = "http://127.0.0.1:8000/v1"   # your model server
api_key_env = "MODEL_SERVER_KEY"         # the variable that holds its key

[[model]]
id = "llama-local"                       # the name in geometer.json
prompt_usd_per_million = 0.05            # your own prices: the same as "rate"
completion_usd_per_million = 0.10
```

Then `geo-model-gateway --config gateway.toml account create my-server` prints an account id, `token issue <account id>` prints the token once, and `serve` starts it. `usage report` shows the month's calls and spend.

## Backups {#backups}

| What | How often | How |
| --- | --- | --- |
| A copy of all data of each business, and of each Guard | Every night, kept for 30 days | The server compresses it, encrypts it with your key and puts it into your bucket. |
| A check of the newest copy | Every week | The server reads each file back and compares it with what it sent. It does not need your key. |
| A full test, by you | Once a month | On your own computer, with your key, run `node bundle/backup/restore-snapshot.ts <snapshot folder> --identity <key file> --out <empty folder>`. It opens a copy and checks every file. |

When a copy was not made, or a check failed, `geometer status` shows it, and you get a warning from outside the server. To run both by hand:

```sh
geometer backup now
geometer backup drill
```

A copy can be up to one day old. Razorpay, WhatsApp and the calendar keep their own records, so a restored business looks there first, before it sends anything again.

## Every day {#daily}

```sh
geometer status
geometer logs glow-salon
geometer stop glow-salon --reason "owner asked"
geometer start glow-salon
geometer restore glow-salon --identity ~/age-identity.txt --at 2026-11-04T10:30:00Z
```

- `status` shows each business: if it runs, the state of its Guards, and the last copy and check.
- `stop` stops everything new from going out. The record says who stopped it. You can also stop a business in the panel, but you start it again here, with `start`.
- `restore` puts the data back from the newest copy at or before that time. Without `--at`, it takes the newest copy. It checks the copy first. It needs your key: bring the key file to the server, and take it away again afterwards.

## Limits {#limits-of-this}

- The copies and the weekly check cover the businesses that use our templates. They do not cover the Guards of an agent that you wrote yourself.
- We tried a model that you host, and `geo-model-gateway`, with our own tests and a small test server. We have not tried them with vLLM, llama.cpp or Ollama.
- No real business has run on such a server yet.
