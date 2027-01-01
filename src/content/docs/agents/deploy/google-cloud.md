---
title: "Set up on Google Cloud"
description: "Make a small server in Mumbai, give it a fixed address, allow web traffic and run one install command."
---

:::caution[Not yet tried from start to finish]
We wrote these steps from the documentation of Google Cloud. We have not tried them from start to finish yet. If a step looks different on your screen, the page of Google Cloud is right (the links are at the end). The Geometer steps stay the same.
:::

This guide takes you from nothing to a Geometer server on Google Cloud. You pay Google Cloud for the server, not us. [Put Geometer on your own server](/agents/deploy-on-your-server/) says what the install does.

## What you need {#need}

- A VM with **2 vCPU and 4 GB of memory** (for example `e2-medium`), with **Ubuntu 24.04 (or 22.04) LTS x86_64**, in the region **Mumbai (`asia-south1`)**. This is enough for about ten businesses. See [the prices of Compute Engine](https://cloud.google.com/compute/all-pricing).
- A domain where you can add an `A` record.
- A Geometer account. In step 1 you get a pairing code there.
- The keys for the AI model and for each business. [This list](/agents/deploy-on-your-server/#need) names them.

## 1. Get your pairing code {#pairing}

Sign in at [agents.geometer.dev/account](https://agents.geometer.dev/account/) and choose **Add a server**. The page shows a code that starts with `gfp_`, and the two lines for the install.

The code works once and runs out after two hours. The page shows it only once, so copy it now.

## 2. Make the server {#create}

1. In the Google Cloud console go to **Compute Engine**, then **VM instances**, then **Create instance**.
2. **Region:** `asia-south1` (Mumbai), any zone. **Machine type:** 2 vCPU, 4 GB.
3. **OS and storage:** change the boot disk to **Ubuntu**, version 24.04 LTS (or 22.04), x86/64.
4. **Networking:** if you will use a static address, pick it under **External IPv4 address** (see below). Open the ports as described below.
5. Choose **Create**. You log in with **SSH** from the VM's row in the console, or with `gcloud compute ssh`.

This guide uses the install command over SSH. (Compute Engine can also run a startup script from VM metadata; this guide does not cover it.)

## 3. Open the ports {#ports}

Create a VPC firewall rule (**VPC network**, then **Firewall**, then **Create firewall rule**) that allows **ingress** on **TCP 80 and 443** from `0.0.0.0/0`, aimed at the VM by a network tag you also give the VM. Check that SSH (TCP 22) is allowed too: the default network normally has a rule for it, but your project's network may differ. The console's create-VM form can also offer **Allow HTTP traffic** and **Allow HTTPS traffic** boxes that add such rules; if you see them, they do the same. See [VPC firewall rules](https://docs.cloud.google.com/firewall/docs/using-firewalls).

**The address.** Reserve a **static external IPv4 address** in the same region as the VM (`asia-south1`; **VPC network**, then **IP addresses**) and attach it: when you create the VM, under **Networking**, **Network interfaces**, choose it in **External IPv4 address**; or on an existing VM, **Edit**, **Network interfaces**, **External IPv4 address**, **Save**. A VM's ordinary external address is ephemeral and can change.

## 4. Point your domain at the server {#domain}

Create an `A` record for your domain (for example `shops.example.com`) with the public address of the server. You do this where you manage your domain. Do this before the install. The server gets its HTTPS certificate by itself when the record works.

To check the record, run `ping shops.example.com`.

## 5. Run the install {#install}

Log in over SSH as a normal user with `sudo`, not as root. Then run the two lines from the account page. They look like this, with the release tag and your code in them:

```sh
git clone --branch <release tag> https://github.com/GeometerLabs/geometer-packs.git ~/geometer/agents
bash ~/geometer/agents/install.sh --pairing-code-file <(printf '%s\n' '<your pairing code>')
```

The install asks for your domain, says what it will do, and asks before it changes anything. It takes about ten minutes.

## 6. Check that it works {#check}

1. Log in to the server and run `geometer status`. It shows the Guards and the last backup. There is no business yet.
2. Run `geometer invite builder` and open the link that it prints. Your panel opens at `https://<your domain>`.
3. On [agents.geometer.dev/account](https://agents.geometer.dev/account/), the server is now in the list.
4. The panel asks for the AI model and its key, the place for your backups and its key, and Google if a business uses a calendar. After that, add a business.

If something is wrong, `geometer server logs` shows what the server does. [Put Geometer on your own server](/agents/deploy-on-your-server/) has the rest.

## The pages of Google Cloud {#provider}

- [Create a VM instance](https://docs.cloud.google.com/compute/docs/instances/create-start-instance)
- [Reserve a static external IP address](https://docs.cloud.google.com/compute/docs/ip-addresses/reserve-static-external-ip-address)
- [VPC firewall rules](https://docs.cloud.google.com/firewall/docs/using-firewalls)
- [Connect to Linux VMs](https://docs.cloud.google.com/compute/docs/instances/connecting-to-instance)
- [Compute Engine pricing](https://cloud.google.com/compute/all-pricing)
