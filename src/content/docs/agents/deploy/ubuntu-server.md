---
title: "Set up on any Ubuntu server"
description: "One install command for any Ubuntu 22.04 or 24.04 server that you can log in to, also one in your own office."
---

:::caution[Not yet tried end to end]
Written from the provider's documentation; not yet tried end to end. If a step differs on your screen, the provider's own page (linked below) is right, and the Geometer steps after it stay the same.
:::

Any host works if it gives you an Ubuntu 22.04 or 24.04 server (Intel or AMD, or ARM) that you can log in to over SSH with `sudo`, with a public address. Geometer charges for assurance, not hosting: the server and its bill are yours.

## What you need {#need}

- An **Ubuntu 22.04 or 24.04** server with **2 vCPU and 4 GB of memory** for about ten shops, and a few GB of free disk. Docker Engine and Node are installed for you if they are missing.
- A normal user with `sudo` (not root). To make one as root: `adduser builder && usermod -aG sudo builder`, then log in as `builder`.
- A domain with an `A` record pointing at the server's public address.
- Ports **22, 80 and 443** open to the server in the host's firewall and on the server (`sudo ufw status` shows whether Ubuntu's own firewall is on; allow `80/tcp` and `443/tcp` if it is). Port 80 is needed for the certificate.
- A pairing code from [geometer.dev/account](https://geometer.dev/account), **Add a server**. It works once and runs out after two hours.
- The release tag Geometer gave you.

## Run the install {#install}

Log in over SSH as a normal user with `sudo` (not root), and run the two lines the account page shows after you choose **Add a server** (the second one already carries your pairing code), with the release tag Geometer gave you in place of `<release tag>`:

```sh
git clone --branch <release tag> https://github.com/GeometerLabs/geometer-packs.git ~/geometer/geometer-packs
bash ~/geometer/geometer-packs/install.sh --pairing-code-file <(printf '%s\n' '<your pairing code>')
```

It asks for your domain, says what it will do and asks before it changes anything. It takes about ten minutes. (The account page's lines already carry your pairing code, so it is not asked for again.)


:::note[The Guard image is a file for now]
The Guard image is not in a public registry yet, so Geometer gives it to you as a file. Without it the install still finishes and the panel starts, but no shop can start. Copy the file to the server (`scp`) and run the install again with `--guard-image-file <the file>`: it finds what is there, checks the file against the pinned checksum for your server's CPU and carries on, and the pairing already kept on the server is reused (no new code). Also, until Geometer names a release, the install stops (a copy with no release named is refused); `--use-this-checkout` is for a trial only.
:::

Preview it first with `bash ~/geometer/geometer-packs/install.sh --dry-run`, which prints each step and changes nothing.

## Or let cloud-init do it {#cloud-init}

If your host has a user data or cloud-init field, paste [`templates/bundle/cloud-init.yaml`](https://github.com/GeometerLabs/geometer-packs/blob/main/templates/bundle/cloud-init.yaml) there with its four `FILL IN` values filled. The per-host guides show where: [DigitalOcean](/agents/deploy/digitalocean/), [Hetzner](/agents/deploy/hetzner/).

## Check that it works {#check}

1. Log in to the server as `builder` (cloud-init path) or your own user, and run `geometer status`. It lists each shop (none yet), the Guards and the last backup.
2. Run `geometer invite builder` and open the one-time sign-in link it prints. The panel opens at `https://<your domain>`.
3. On [geometer.dev/account](https://geometer.dev/account) the server appears under your servers once it is paired.
4. Finish the panel's first run: the model and its key, the backup bucket and its key, and Google if your shops use a calendar. Then add a shop.

If something is wrong: `geometer server logs` shows the server's containers, and [Put Geometer on your own server](/agents/deploy-on-your-server/) has the rest. For a cloud-init install, the install's own log is `/var/log/cloud-init-output.log` on the server.

