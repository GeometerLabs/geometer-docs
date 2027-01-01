---
title: "Set up on AWS Lightsail"
description: "Make a small server in Mumbai, open its ports, give it a fixed address and run one install command."
---

:::caution[Not yet tried from start to finish]
We wrote these steps from the documentation of AWS Lightsail. We have not tried them from start to finish yet. If a step looks different on your screen, the page of AWS Lightsail is right (the links are at the end). The Geometer steps stay the same.
:::

This guide takes you from nothing to a Geometer server on AWS Lightsail. You pay AWS Lightsail for the server, not us. [Put Geometer on your own server](/agents/deploy-on-your-server/) says what the install does.

## What you need {#need}

- A Linux/Unix instance with **2 vCPU and 4 GB of memory**, with **Ubuntu 24.04 (or 22.04), OS only**, in the region **Mumbai (ap-south-1)**. This is enough for about ten businesses. See [the prices of Lightsail](https://aws.amazon.com/lightsail/pricing/).
- A domain where you can add an `A` record.
- A Geometer account. In step 1 you get a pairing code there.
- The keys for the AI model and for each business. [This list](/agents/deploy-on-your-server/#need) names them.

## 1. Get your pairing code {#pairing}

Sign in at [agents.geometer.dev/account](https://agents.geometer.dev/account/) and choose **Add a server**. The page shows a code that starts with `gfp_`, and the two lines for the install.

The code works once and runs out after two hours. The page shows it only once, so copy it now.

## 2. Make the server {#create}

1. In the Lightsail console choose **Create instance**.
2. Choose the **Mumbai** Region and its Availability Zone.
3. **Platform:** Linux/Unix. **Blueprint:** **OS Only**, then **Ubuntu 24.04 LTS** (or 22.04).
4. Choose the plan with 2 vCPU and 4 GB or larger, name the instance and choose **Create instance**.

Lightsail also has a launch script box (**Add launch script** when you create the instance). It takes a shell script run as root. The set-up file is written for providers' cloud-config fields, so on Lightsail use the install command below over SSH instead; that is the path this guide follows.

## 3. Open the ports {#ports}

A new Ubuntu instance opens SSH (TCP 22) and HTTP (TCP 80) only, so **HTTPS has to be added**. In the instance's **Networking** tab, under **IPv4 Firewall**, choose **Add rule**, choose the **HTTPS** application type (TCP 443) and save. Leave SSH and HTTP as they are. Rules here only ever allow traffic. Do the same under **IPv6 Firewall** if you will use an `AAAA` record.

**The address.** In the left navigation pane choose **Networking**, then **Create static IP**, pick the Mumbai Region and this instance, name it and choose **Create**. A static IP can only be attached to an instance in the same Region. Without one, the address changes when you stop and start the instance, and your domain would point at the wrong place. Use the static IP in the next step.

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

## The pages of AWS Lightsail {#provider}

- [Create a Lightsail instance](https://docs.aws.amazon.com/lightsail/latest/userguide/getting-started-with-amazon-lightsail.html)
- [Launch scripts for Linux instances](https://docs.aws.amazon.com/lightsail/latest/userguide/lightsail-how-to-configure-server-additional-data-shell-script.html)
- [Instance firewall](https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-firewall-and-port-mappings-in-amazon-lightsail.html)
- [Static IP addresses](https://docs.aws.amazon.com/lightsail/latest/userguide/lightsail-create-static-ip.html)
- [Lightsail pricing](https://aws.amazon.com/lightsail/pricing/)
