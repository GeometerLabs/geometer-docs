---
title: "Versions for each client"
description: "Each shop stays on its own version. An update is checked on that shop’s settings first, and you can go back."
---

You can run the same helper for many clients. Each client stays on its own version until you move it. A new version reaches a client only after a check on that client's own settings.

## Which version a client has {#pins}

`geometer status` and the panel show the version of each client, for example `bookings@0.1.0`. The server keeps it in the file `shops/<shop>/pathway.lock`. A helper does not start when this file names another version.

## Update every client {#update}

```sh
geometer update --dry-run
geometer update
geometer update --to 0.2.0 --shops glow-salon,pet-spa
```

- `--dry-run` runs the checks and says what would happen. It changes nothing.
- `--to` names a version. Without it, you get the newest version on your server.
- `--shops` updates only the shops that you name, in this order.

The program does this for each client, one after the other:

1. It [runs the check](/agents/check-before-live/#hand-check) on the client's own settings, with the version of today and with the new one.
2. When the limits hold in every situation in which they held before, the client **moves** to the new version.
3. When one of these situations fails now, the client is **held back**. Nothing changes for this client, and it keeps its version.

## One example {#example}

```text
Update, each client checked on its own settings first:
  ✗ yoga-studio     HELD BACK. Held 33 of 34 at bookings@0.2.0; 34 of 34 held at bookings@0.1.0. Now failing: Deposit link paid twice. It stays on bookings@0.1.0.
  ✓ glow-salon      moved from bookings@0.1.0 to bookings@0.2.0. Held 34 of 34 on its own settings (34 of 34 before). 12 of 12 limits proven to bite.
  = pet-spa         unchanged. Already on bookings@0.2.0.

Moved 1, held back 1, unchanged 1, skipped 0.
```

When a client is held back, correct what failed, or correct the client's settings. Then run `geometer update` again, and it checks this client again. In a script, the exit code is 1 when a client is held back, and 0 when none is.

## If the update stops in the middle {#stopped}

Run the same command again. Clients that are finished stay as they are, and the program finishes the one that it was working on. When the server refuses a new version, the client goes back to its earlier version and the update stops there. So a problem reaches one client at most.

An update restarts the helper of the client. The helper saves each message before it answers, so an open booking continues after the restart. We tested this by stopping a helper between a payment link and the payment. We have not tested it with a real customer yet.

<details>
<summary>In technical terms</summary>

- Another version needs a checkout of its tag beside the server, at `~/geometer-server/templates/commerce/bookings@0.2.0/`, with `~/geometer-server/modules/` beside `templates/`. Without it, the client is held back, and the message says where to put it.
- A client with a newer version than your checkout stays as it is. Name an older version with `--to` to move it back. The program checks this move too, and refuses it when the older version cannot read the saved data.
- A situation that is no longer run also holds a client back. A situation that failed on both versions does not.

</details>

## Rollback {#rollback}

```sh
geometer rollback
geometer rollback --shops glow-salon
```

`geometer rollback` brings a client back to the version before, with the same checks. Without a name, it takes the clients that the last update moved.

It is refused when the new version has changed how it saves data, because the older version cannot read that data. The update tells you this in a note. You can then wait for a corrected version. Or you can bring back the record from before the update with `geometer restore`, which loses everything that came in since.

## Agents that you wrote {#own-agents}

You name the version of your own agent, for example a git commit, with `geometer agent set --version`. For such an agent, `geometer update` runs [the crash test](/agents/check-before-live/#crash-test) with the old version and with the new one.

- When the limits hold as before, the new version gets a new go-live certificate.
- When a situation fails now, the program names it and the old version stays the one in service.

Geometer does not run your agent. "Held back" means that you should keep the old version in use. An agent without a start command or a version is left out, and the note says what to set.
