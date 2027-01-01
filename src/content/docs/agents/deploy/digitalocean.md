---
title: "Set up on DigitalOcean"
description: "Make a small server in Bangalore, paste one set-up file, point your domain at it and pair it with your account."
---

:::caution[Not yet tried from start to finish]
We wrote these steps from the documentation of DigitalOcean. We have not tried them from start to finish yet. If a step looks different on your screen, the page of DigitalOcean is right (the links are at the end). The Geometer steps stay the same.
:::

This guide takes you from nothing to a Geometer server on DigitalOcean. You pay DigitalOcean for the server, not us. [Put Geometer on your own server](/agents/deploy-on-your-server/) says what the install does.

## What you need {#need}

- A **Basic Droplet with 2 vCPU and 4 GB of memory**, with **Ubuntu 24.04 (or 22.04) x86_64**, in the region **Bangalore (BLR1)**, close to your customers. This is enough for about ten businesses. See [the prices of DigitalOcean](https://www.digitalocean.com/pricing/droplets).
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

1. In the DigitalOcean control panel choose **Create**, then **Droplets**.
2. **Region:** Bangalore. **Image:** Ubuntu 24.04 (LTS) x64. **Size:** Basic, 2 vCPU and 4 GB.
3. **Authentication:** choose **SSH Key** and add yours (the line from `~/.ssh/id_ed25519.pub`).
4. Above **Finalize Details**, open **Additional Options**, turn on **Startup scripts** and paste the filled-in set-up file into the box. DigitalOcean calls this user data; it cannot be changed after the Droplet is created, so check the four values first.
5. Name it and choose **Create Droplet**.

The install runs by itself when the server first starts and takes about ten minutes. Log in as `builder` after that.

## 4. Open the ports {#ports}

Cloud Firewalls block everything that is not allowed. In **Networking**, then **Firewalls**, create a firewall with inbound rules for **TCP 22** (SSH), **TCP 80** and **TCP 443**, and apply it to the Droplet (by name or by a tag), ideally when you create it. Port 80 is needed for the certificate as well as for HTTPS on 443.

**The address.** The Droplet's public IPv4 address is on its page in the control panel. It stays the same for the life of the Droplet.

## 5. Point your domain at the server {#domain}

Create an `A` record for your domain (for example `shops.example.com`) with the public address of the server. You do this where you manage your domain. The server gets its HTTPS certificate by itself when the record works.

To check the record, run `ping shops.example.com`.

## 6. Check that it works {#check}

1. Log in to the server as `builder` and run `geometer status`. It shows the Guards and the last backup. There is no business yet.
2. Run `geometer invite builder` and open the link that it prints. Your panel opens at `https://<your domain>`.
3. On [agents.geometer.dev/account](https://agents.geometer.dev/account/), the server is now in the list.
4. The panel asks for the AI model and its key, the place for your backups and its key, and Google if a business uses a calendar. After that, add a business.

If something is wrong, `geometer server logs` shows what the server does. The log of the install is in `/var/log/cloud-init-output.log`. [Put Geometer on your own server](/agents/deploy-on-your-server/) has the rest.

## The pages of DigitalOcean {#provider}

- [Create a Droplet](https://docs.digitalocean.com/products/droplets/how-to/create/)
- [Provide user data (cloud-init) when you create a Droplet](https://docs.digitalocean.com/products/droplets/how-to/provide-user-data)
- [Create a Cloud Firewall](https://docs.digitalocean.com/products/networking/firewalls/how-to/create/)
- [DigitalOcean's pricing](https://www.digitalocean.com/pricing/droplets)
