---
title: "Geometer Quantum"
description: "Find the old encryption in your systems, see what to upgrade first, and show your progress."
sidebar:
  label: Overview
pages: true
---

A strong quantum computer could read much of the encryption that companies use today. New encryption exists, and changing to it takes time, because both sides of a connection have to support it.

Geometer Quantum finds where you use encryption. It puts the upgrades in an order that keeps your systems connected, and it writes a signed report of your progress. Your own team makes the changes.

## What it does for you {#what-it-does}

1. **It finds.** It looks at code, certificates, servers, containers and cloud accounts, and lists where encryption is used.
2. **It puts in order.** It looks at what is weak today, how long the data has to stay secret and which date applies to you.
3. **It checks new work.** New code that uses the old encryption is found before it goes live.
4. **It shows.** Customers and auditors get a signed report that they check on their own computer.

## What it does not touch {#core-boundaries}

- **It only reads.** It looks at your cloud accounts with the read access that you give it. It keeps no passwords and no private keys. A private key that it finds in Kubernetes is thrown away at once.
- **It looks only where you allow it.** An address outside your list is refused until a person who has signed in adds it. For addresses on the public internet you have to say yes separately.
- **It says how it knows.** Every line of the result is marked `observed`, `tested`, `declared`, `inferred` or `unknown`. Unknown stays unknown, and is not counted as ready.

Everything runs inside your own network, also where there is no internet. Quantum sends no usage data to Geometer.
