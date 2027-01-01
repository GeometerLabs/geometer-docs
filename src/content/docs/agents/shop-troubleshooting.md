---
title: "When a shop has a problem"
description: "What each alert means, what to check first, and what to do when an update is refused."
---

When something looks wrong, Geometer sends you a short alert. It says what Geometer saw and what to look at first. This page explains each alert, and it is for the person who runs the server.

## How alerts reach you {#how}

Your server regularly sends a short status message to Geometer. When the message shows a problem, or when it does not arrive, you get an alert. You get a second one when the problem is gone. Alerts work after you connect the server to your account, as [Put Geometer on your own server](/agents/deploy-on-your-server/) shows.

## One example {#example}

```text
Backup is late: glow-salon on my-server

The last good nightly snapshot of glow-salon's record was about 40 hours ago. It should be made every night, so last night's has probably failed.
Check first: run "backup now" on the server and read what it says. The usual causes are a full disk, storage keys that have expired, or the storage place being unreachable.
```

In this case, run `geometer backup now`.

## The alerts {#alerts}

Each helper runs in a container of its own on your server, and so does each Guard. `geometer status` shows if they run, and `geometer logs` with the name of the shop shows their messages.

| Alert | What it means | What to check first |
| --- | --- | --- |
| Server went quiet | The server is off, or it cannot reach Geometer | Is the server on and online? Run `docker compose ps` and start what has stopped |
| Client agent missing | A shop was in each status message, and it is not in the last one | Do the containers of the shop run? If you removed the shop on purpose, tell us |
| Agent stopped, Agent not ready | The helper does not run, or it cannot read its record | The messages of the helper. For "not ready", free some disk space |
| Guard stopped | A Guard does not answer, so actions fail or wait | Does its container run? Read its messages |
| Guard kill switch on | Somebody stopped the shop, and Guard blocks everything new | Did you or the owner stop it? Then all is well. `geometer start` switches it on again |
| Failures rising | The helper gave up on several messages after it had tried them again | The messages of the helper, and if WhatsApp, the calendar or Razorpay has a problem |
| Errors spiking | Many steps failed in a short time. The helper tries them again, so customers may not have noticed | The same |
| Work piling up | Many messages wait, and customers may wait for an answer | Is the AI model or WhatsApp slow? |
| Agent looks stuck | Messages wait, and nothing moves | The messages of the helper. If nothing moves, restart its container. It keeps the waiting messages |
| Backup is late | The last good backup is older than 36 hours | Run `geometer backup now`. The usual causes are a full disk, keys that have expired, or storage that cannot be reached |
| Restore test failed | The weekly test could not rebuild the record from the backup | `geometer status` shows the reason. Correct it, then run `geometer backup drill` |
| Restore test overdue | The weekly test has not run for more than 8 days | Run `geometer backup drill` once |

## When the server refuses new settings {#refused}

The server then changes nothing and tells you the reason. Read the line that starts with a word in square brackets. These are the usual causes:

- A key is missing. `geometer check` with the name of the shop lists everything that is wrong.
- The Guard image is not on the server, or it is for another type of processor.
- A limit did not work on the running Guard. Correct the settings of the shop and try again.
- You want an older version, and the newer one has changed how it saves data. See [Versions for each client](/agents/versions-per-client/#rollback).

## In the panel {#panel}

- **"Not confirmed yet" instead of "Live".** The server has not heard from the helper and its Guards in the last minute. Check that `geometer apply --watch` runs.
- **A Razorpay key is refused.** It is not the key that the connection check confirmed, or it is for the other mode, live or practice.
- **A list does not change after you pressed a button.** The list follows the record, which the server updates every quarter of an hour.
- **Hindi, Malayalam or Kannada looks wrong.** A native speaker has not read these words yet. Please tell us.

## Problems with an approval {#owner-alerts}

When the owner gets no question, read the messages of the shop with `geometer logs`. They name the cause, for example that no booking belongs to the refund, or that Guard did not accept the answer.

When many wrong codes arrive within one hour, all codes are ignored for the rest of that hour. If nobody at the shop did this, somebody else may be trying to guess a code.

## If you need help {#help}

Write to support at [hello@geometer.dev](mailto:hello@geometer.dev). A person answers.
