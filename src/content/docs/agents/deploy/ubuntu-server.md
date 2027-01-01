---
title: "Set up on any Ubuntu server"
description: "One install command for any Ubuntu 22.04 or 24.04 server that you can log in to, also one in your own office."
---

:::caution[Not yet tried from start to finish]
Geometer's own tests check the install. We have not tried it on a rented server yet. If a step looks different on your server, write to [hello@geometer.dev](mailto:hello@geometer.dev).
:::

Any Ubuntu server works, also one in your own office. It needs a public address, and you must be able to log in to it over SSH. You pay for the server yourself.

## What you need {#need}

- **Ubuntu 22.04 or 24.04** on Intel, AMD or ARM, with **2 processors and 4 GB of memory**. This is enough for about ten businesses.
- A normal user with `sudo`, not root. To make one as root, run `adduser builder && usermod -aG sudo builder`, and log in as `builder`.
- A domain with an `A` record that points at the public address of the server.
- The ports **22, 80 and 443** open, in the firewall of the host and on the server itself. `sudo ufw status` shows if Ubuntu's own firewall is on. Then allow `80/tcp` and `443/tcp`.
- A pairing code from [agents.geometer.dev/account](https://agents.geometer.dev/account/). Choose **Add a server**. The code works once and runs out after two hours.
- The keys for the AI model and for each business. [This list](/agents/deploy-on-your-server/#need) names them.

## Run the install {#install}

Log in over SSH as a normal user with `sudo`, not as root. Then run the two lines from the account page. They look like this, with the release tag and your code in them:

```sh
git clone --branch <release tag> https://github.com/GeometerLabs/geometer-packs.git ~/geometer/agents
bash ~/geometer/agents/install.sh --pairing-code-file <(printf '%s\n' '<your pairing code>')
```

The install asks for your domain, says what it will do, and asks before it changes anything. It takes about ten minutes.

To see each step first, run `bash ~/geometer/agents/install.sh --dry-run`. It changes nothing.

## Or paste one set-up file {#cloud-init}

Some hosts have a field for user data (cloud-init). There you can paste the file [`bundle/cloud-init.yaml`](https://github.com/GeometerLabs/geometer-packs/blob/main/bundle/cloud-init.yaml) instead. Fill in its four `FILL IN` values first: your SSH public key, the release tag, your domain and the pairing code. The guides for [DigitalOcean](/agents/deploy/digitalocean/) and [Hetzner](/agents/deploy/hetzner/) show where the field is.

## Check that it works {#check}

1. Log in to the server and run `geometer status`. It shows the Guards and the last backup. There is no business yet.
2. Run `geometer invite builder` and open the link that it prints. Your panel opens at `https://<your domain>`.
3. On [agents.geometer.dev/account](https://agents.geometer.dev/account/), the server is now in the list.
4. The panel asks for the AI model and its key, the place for your backups and its key, and Google if a business uses a calendar. After that, add a business.

If something is wrong, `geometer server logs` shows what the server does. [Put Geometer on your own server](/agents/deploy-on-your-server/) has the rest.
