---
title: "Put Geometer on your own server"
description: "From an empty Ubuntu server to the first live shop, with Guard in front of every action, and backups that you can restore."
---

You run your agents on a server of your own. Geometer charges for assurance (Guard holding the limits outside the AI, the signed licence, alerts from outside your server, the monthly report with its QR check, crash tests), not for hosting. The server, its bill, your AI key and your WhatsApp account are yours.

:::caution[Not yet tried end to end]
The one-step install is tested by Geometer's own tests, not yet on a real cloud server. The host guides below are written from each provider's documentation.
:::

## The one-step path {#one-step}

1. **Make an Ubuntu server.** Ubuntu 22.04 or 24.04, 2 vCPU and 4 GB for about ten shops, with ports 22, 80 and 443 open. Pick your host: [DigitalOcean](/agents/deploy/digitalocean/) (Bangalore), [AWS Lightsail](/agents/deploy/aws-lightsail/) (Mumbai), [Google Cloud Compute Engine](/agents/deploy/google-cloud/) (Mumbai), [Hetzner](/agents/deploy/hetzner/), or [any Ubuntu server](/agents/deploy/ubuntu-server/). Running a custom AI agent or GPU model on [Render](/agents/deploy/render/), [Modal](/agents/deploy/modal/) or [RunPod](/agents/deploy/runpod/)? Those platforms do not run root Ubuntu cloud-init or Docker-in-Docker, so keep Guard on one of the small Ubuntu servers above and run the custom AI or GPU workload there.
2. **Point your domain at it.** An `A` record to the server's address. HTTPS gets its certificate by itself.
3. **Get a pairing code.** On [agents.geometer.dev/account](https://agents.geometer.dev/account/) choose **Add a server**. The code works once and runs out after two hours.
4. **Run the install**, one of two ways:

   - **On a host with a user data field** (DigitalOcean, Hetzner and most others), paste [`bundle/cloud-init.yaml`](https://github.com/GeometerLabs/geometer-packs/blob/main/bundle/cloud-init.yaml) with its four `FILL IN` values filled (your SSH key, the release tag, your domain, the pairing code). The server installs itself and makes a user `builder`.
   - **Anywhere else**, log in as a normal user with `sudo`, run the read-only pre-flight doctor (`--check`) first to verify OS/architecture, Docker Engine + Compose, Node.js 26+, disk, and ports without modifying the server, and then run the install:

     ```sh
     git clone --branch <release tag> https://github.com/GeometerLabs/geometer-packs.git ~/geometer/geometer-packs
     bash ~/geometer/geometer-packs/install.sh --check
     bash ~/geometer/geometer-packs/install.sh --pairing-code-file <(printf '%s\n' '<your pairing code>')
     ```

     The account page shows the install lines with your code already in them. It asks for your domain, says what it will do, and asks before it changes anything.

*Deploying for a mid-market or enterprise team inside a private cloud VPC with Docker Compose, Helm, or starter AWS/GCP/Azure Terraform templates and the Shared Customer Workspace? See [Run it in your company’s own network](/agents/enterprise-vpc/).*

5. **Sign in.** Run `geometer invite builder` on the server for a one-time link to the panel. Its first run asks for the model and its key, the backup bucket and its key, and Google if your shops use a calendar. Then add a shop.

What the install does: it installs Docker Engine and Node if they are missing (each checked against its publisher's key or checksum), checks this copy is the pinned release, loads the Guard image, pairs the server with Geometer (the code is sent once), makes the server folder, starts the deployer as a system service, and starts HTTPS and the panel. Run it again at any time: it only repairs or carries on. `--dry-run` prints each step and changes nothing.

After the install, `geometer status`, `geometer logs`, `geometer invite builder`, `geometer stop <shop>` and `geometer start <shop>` work on the server. The sections after the appendix heading (backups, a model you host, every day) apply either way.

## Connect AI tools, custom agents and company APIs {#connect-and-byo}

- **One-command MCP connect (runs on your laptop):** Run `geometer connect claude --url https://<domain>/s/<shop>/mcp` (or `cursor`, `vscode`, `print`, with `--dry-run` and automatic `.bak` backups) directly on your laptop to connect the shop's limited public MCP endpoint without exposing admin or provider keys. When run on a server or over SSH (`--server <folder>`), `connect` avoids editing the server's home folder and prints the copy-paste command for your laptop instead.
- **Orchestrator-agnostic SDKs & adapters (`v0.2.0`):** Connect custom agents and existing workflow engines with `@geometer/guard-client` (TypeScript client + Temporal adapter), `github.com/GeometerLabs/geometer-sdk/go/geotemporal` (Go Temporal adapter), `geometer-guard-client` (`orchestrators.py` for LangGraph & Google ADK), or `geo-mcp-relay`. See [Connect Guard to the tools you have](/agents/integrations/).
- **Company APIs and Approvals Inbox:** Import a Workflow Review bundle with `npx @geometer/init --from ./review-bundle` or use the Unified Guard CLI (`node openapi-guard/cli.ts spec draft` / `approvals`) so named approvers review and approve held calls in a browser instead of using `curl`.

## Connect a custom place to Streetlist {#streetlist}

Custom agents do not run on Streetlist's shared Operator server. You run your custom agent on your own paired server or on [Render](/agents/deploy/render/), [Modal](/agents/deploy/modal/) or [RunPod](/agents/deploy/runpod/), calling its Guard endpoints (`https://<your-domain>/g/<agent>/<service>`) with its bearer credentials from `secrets/agents/<agent>/credentials.env`.

To give that custom place a Streetlist address (`https://streetlist.in/<slug>`) and a stable QR address (`https://streetlist.in/p/<id>`), connect it from your paired Ubuntu server:

```sh
geometer agent streetlist <name> --slug <slug> --page-url <https://...>
```

Or open `https://<your-domain>/agents/<name>` in the builder panel and choose **Connect to Streetlist** (disconnect with `geometer agent streetlist <name> --disconnect` or **Disconnect from Streetlist**). Streetlist proxies customer visits to `https://<your-domain>/s/<name>/` with a strict no-script CSP and per-visitor rate limits, Caddy forwards `/s/<name>/*` to your `--page-url`, and owner pages (`/owner`, `/o/*`) redirect to your own domain (`https://<your-domain>/s/<name>/owner`). See [Connect your custom place to Streetlist](/agents/deploy/connect-to-streetlist/).

## Shops run on Go {#go}

Bookings, Orders, Fees, Stock orders and Listings run as small Go programs, so one shop takes about 23 to 30 MB of memory and starts in about 55 ms. The earlier Node runtime took about 140 MB a shop. These were measured on a Mac, so treat them as a guide and watch your own server. A shop moves to Go when it takes version 0.2.0 (`geometer update`); a shop pinned to an older version keeps running as before.

## What you get {#what-you-get}

Each shop gets its own runtime and its own Guards (Razorpay, WhatsApp, and Google Calendar for Bookings). The server adds one model Guard, one inbox for webhooks, one relay for owner approvals, HTTPS, a nightly snapshot of every shop's data, and a heartbeat to Geometer.

Guard sits in front of every call the agent makes. The agent holds no key. The only things it can reach are its own Guards and the model Guard. If a Guard is down, nothing goes out.

Before anything starts, the deployer asks each Guard to refuse a forbidden call made from each rule. A deploy that cannot show this is refused, names the rule, and starts nothing.

## What you need {#need}

- An Ubuntu 22.04 or 24.04 server, 2 vCPU and 4 GB for about ten shops. The install adds Docker Engine and Node 26 if they are missing.
- A domain with an `A` record pointing at the server. HTTPS (Caddy) gets its certificate by itself.
- Per shop: its Razorpay key and webhook secret, its WhatsApp token and app secret, its Google service account if it has a calendar, and its settings.
- One API key for the model every shop on the server may use.
- One place that is not this server, for the nightly snapshots: any S3-compatible bucket (Google Cloud Storage, Backblaze B2, Cloudflare, MinIO). Its key must be able to write, and to read for the weekly check and for a restore. **Set a lifecycle rule on the bucket** that deletes snapshots after 30 days or more. The bundle deletes old snapshots itself only when its key is allowed to.
- A pairing code from your account page (or a deployment key from Geometer, `gfk_...`). Without pairing the server runs, but nobody outside hears if it dies, and no shop starts with a production Guard image.

Open ports 22, 80 and 443.

## Appendix: by hand {#by-hand}

The same thing step by step, for a server you set up yourself or when you want to see each part. Set `GEOMETER_SERVER` to your server folder, or add `--server <folder>`. You need Node 26 and Docker Engine (not Docker Desktop) installed yourself on this path.

### One example: from an empty server to the first shop {#first-shop}

```sh
git clone https://github.com/GeometerLabs/geometer-packs.git && cd geometer-packs/templates
docker pull ghcr.io/geometerlabs/geo-guard:0.2.4 && docker tag ghcr.io/geometerlabs/geo-guard:0.2.4 geo-guard:0.2.4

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

geometer shop add glow-salon --template bookings --whatsapp-number-id 123456789012345 --prepared-by "Divya, local Operator"
geometer check glow-salon
geometer deploy glow-salon
```

What each step does:

1. `init` makes the server folder and a key pair for the snapshots. The secret half goes to `~/age-identity.txt`. **Move it off the server** (a password manager, your laptop). It's the only key that opens a snapshot, so it must not sit beside the snapshots: you bring it for a restore, and take it away again.
2. `model-key` and `backup-key` hand in the server's keys.
3. `shop add` makes the shop from a template. `--prepared-by` is the name the owner reads in the monthly report ("Set up by: Divya, local Operator"). Without it the message says "your builder".
4. Hand in the shop's keys as files in `secrets-inbox/glow-salon/`, one file each: `razorpay_key` (`key_id:key_secret`), `whatsapp_token`, `razorpay_webhook_secret`, `whatsapp_app_secret`, `whatsapp_verify_token`, and `google_service_account.json` for a calendar. The deployer moves each into the one container that needs it and deletes it from the inbox. The panel does this for you when you set a shop up there.
5. `check` starts nothing and lists everything wrong at once.
6. `deploy` starts the shop and prints what the running Guards confirmed, for example `12 of 12 limits proven to bite`. The go-live certificate quotes that line.

If a rule cannot be shown to bite, you see this and nothing starts:

```text
This was refused, and nothing was started or changed:
  - [tripwire:deposit-amount] g-glow-salon-razorpay: the rule "deposit-amount" would let a forbidden call through (0 of 4 tripwires passed). Nothing was started.
```

## The HTTPS entry {#https}

Point each provider at the shop's address, shown in the panel and in `status/glow-salon.json`:

- Razorpay's webhook: `https://shops.example.com/c/glow-salon/webhooks/razorpay`
- WhatsApp's callback: `https://shops.example.com/c/glow-salon/webhooks/whatsapp`, with the verify token you handed in.

The inbox checks each provider's signature before it passes anything on. A provider that does not sign its webhooks gets a secret path instead, which is weaker.

## Keep the deployer running {#deployer}

The deployer applies what the panel writes, renews the relay's credential every day, takes the nightly snapshot and runs the weekly restore drill. Run it as a service:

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

**How your shops' data is kept**

| What | How often | Where |
| --- | --- | --- |
| Snapshot of every runtime database and each Guard's own store | Every night, kept 30 days | Your bucket: compressed, then encrypted with your age key |
| Weekly check, on the server | Every week | Reads each file of the newest snapshot back and compares it with what was uploaded, and checks its record against the live one. It doesn't need your key |
| Full restore test, by you | Once a month | On your own machine, with your key: `node bundle/backup/restore-snapshot.ts <snapshot folder> --identity <key file> --out <empty folder>` opens one and checks every file |

A snapshot that did not happen, or a check that failed, shows in `status` and alerts from outside the server. To run them once by hand:

```sh
geometer backup now
geometer backup drill
```

There's no continuous copy: a shop's data in a snapshot is up to a day old. Every decision is also in the shop's signed record, and Razorpay, WhatsApp and the calendar keep their own records, so a restored shop looks those up before it sends anything again.

The bucket's lifecycle rule deletes snapshots older than 30 days. A key that may only write is fine: then the rule does all the deleting.

## Every day {#daily}

```sh
geometer status
geometer logs glow-salon
geometer stop glow-salon --reason "owner asked"
geometer start glow-salon
geometer restore glow-salon --identity ~/age-identity.txt --at 2026-11-04T10:30:00Z
```

- `status` shows each shop: running or not, its Guards, the last backup and drill.
- `stop` is the Guard kill switch: nothing new goes out. The record says who stopped it. The panel can stop a shop, but starting it again is done here with `start`.
- `restore` puts the shop's data back from the newest nightly snapshot at or before that time (the newest of all without `--at`). It checks the snapshot first, then stops only the shop's runtime, puts the data in place and starts it. What came in after the snapshot isn't in the shop's record, so the shop looks up each payment link, refund and calendar entry with the provider before it sends anything.
- `restore` needs your key: bring the key file to the server for the restore, then take it away again.

## Not built yet {#limits-of-this}

- Backups and the restore drill cover shops. The Guards of an agent you wrote are not in them yet.
- A model you host, and `geo-model-gateway` in front of it, have been tried with Geometer's tests and a stand-in model server, not yet with vLLM, llama.cpp or Ollama themselves.
- The deploy has been tested by Geometer's own tests. No real business has run on it yet.
