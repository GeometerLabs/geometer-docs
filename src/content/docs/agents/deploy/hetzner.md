---
title: "Set up on Hetzner"
description: "Make a server, paste one set-up file, point your domain at it and pair it with your account."
---

:::caution[Not yet tried from start to finish]
We wrote these steps from the documentation of Hetzner. We have not tried them from start to finish yet. If a step looks different on your screen, the page of Hetzner is right (the links are at the end). The Geometer steps stay the same.
:::

This guide takes you from nothing to a Geometer server on Hetzner. You pay Hetzner for the server, not us. [Put Geometer on your own server](/agents/deploy-on-your-server/) says what the install does.

## What you need {#need}

- A **Hetzner Cloud server with 2 vCPU and 4 GB of memory**, with **Ubuntu 24.04 (or 22.04)**, on Intel or AMD (x86). Hetzner has no region in India, so choose the location closest to your customers. This is enough for about ten businesses. See [the prices of Hetzner](https://www.hetzner.com/cloud/).
- A domain where you can add an `A` record.
- A Geometer account. In step 1 you get a pairing code there.
- The keys for the AI model and for each business. [This list](/agents/deploy-on-your-server/#need) names them.

## 1. Get your pairing code {#pairing}

Sign in at [agents.geometer.dev/account](https://agents.geometer.dev/account/) and choose **Add a server**. The page shows a code that starts with `gfp_`, and the two lines for the install.

The code works once and runs out after two hours. The page shows it only once, so copy it now.

## 2. Fill in the set-up file {#cloud-init}

Download the file [`bundle/cloud-init.yaml`](https://github.com/GeometerLabs/geometer-packs/blob/main/bundle/cloud-init.yaml) and fill in the four values marked `FILL IN`:

- your SSH public key
- the release tag, which the account page shows after `--branch`
- your domain
- the pairing code

The file makes a user `builder`, who logs in with your SSH key. Then it runs the install without questions.

## 3. Make the server {#create}

1. In the Cloud Console open your project, choose **Servers**, then **Add server**.
2. **Location:** the one closest to your customers. **Image:** Ubuntu 24.04. **Type:** 2 vCPU and 4 GB, x86.
3. **Networking:** keep a public IPv4 address.
4. **SSH key:** pick yours. The console cannot add a key after the server exists.
5. **Firewalls:** attach the firewall you make in "Open the ports" below (make it first, or attach it afterwards).
6. **Cloud config:** paste the filled-in set-up file. Hetzner limits this field to 32 KiB; the file is far smaller.
7. Name the server and choose **Create & buy now**.

The install runs by itself when the server first starts and takes about ten minutes. Log in as `builder` after that.

## 4. Open the ports {#ports}

In **Firewalls**, create a firewall with inbound rules for **TCP 22** (SSH), **TCP 80** and **TCP 443**, and apply it to the server. A Hetzner firewall blocks inbound traffic that no rule allows.

**The address.** The server's public IPv4 address is on its page in the Cloud Console. It stays with the server.

## 5. Point your domain at the server {#domain}

Create an `A` record for your domain (for example `shops.example.com`) with the public address of the server. You do this where you manage your domain. The server gets its HTTPS certificate by itself when the record works.

To check the record, run `ping shops.example.com`.

## 6. Check that it works {#check}

1. Log in to the server as `builder` and run `geometer status`. It shows the Guards and the last backup. There is no business yet.
2. Run `geometer invite builder` and open the link that it prints. Your panel opens at `https://<your domain>`.
3. On [agents.geometer.dev/account](https://agents.geometer.dev/account/), the server is now in the list.
4. The panel asks for the AI model and its key, the place for your backups and its key, and Google if a business uses a calendar. After that, add a business.

If something is wrong, `geometer server logs` shows what the server does. The log of the install is in `/var/log/cloud-init-output.log`. [Put Geometer on your own server](/agents/deploy-on-your-server/) has the rest.

## The pages of Hetzner {#provider}

- [Create a server in the Cloud Console](https://docs.hetzner.com/cloud/servers/getting-started/creating-a-server/)
- [Cloud Firewalls](https://docs.hetzner.com/cloud/firewalls/)
- [Hetzner Cloud pricing](https://www.hetzner.com/cloud/)
