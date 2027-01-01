---
title: "Put Geometer in front of your MCP servers"
description: "See each tool that your agent reaches through MCP, try it with a lost answer, and let Guard decide each call."
---

MCP is the way many AI tools connect to other programs. Each program that offers tools this way is an MCP server. Geometer can stand between your agent and these servers, on your own computer.

It starts by only watching, so your agent works as before. Later you can try the agent against a simulated service, or let Guard decide each call. One command takes Geometer out again.

## What changes {#what}

`geo mcp wrap` finds the MCP configuration of your project, for example `.mcp.json` or `.cursor/mcp.json`. It changes the entry of each server, so that your agent starts Geometer first. Geometer then starts your server and passes each message on. Nothing leaves your computer.

At the start, Geometer keeps one thing: the list of tools that each server offers.

## Put it in front {#wrap}

The quickest way is one command in the folder of your project. It looks for what is missing, shows the change, and asks before it writes:

```text
npx @geometer/init
```

You can also do it yourself. This command shows what would change, and writes nothing:

```sh
geo mcp wrap
```

You see one line for each server:

```text
.mcp.json
  stripe: npx -y @stripe/mcp → through Geometer (pass: nothing changes until you choose try or guard)
  orders: node ./orders-server.js → through Geometer (pass: nothing changes until you choose try or guard)
```

Write the change when you agree with it. Geometer asks once more:

```sh
geo mcp wrap --write
```

Restart your assistant or your agent, so that it starts the servers again. The other parts of the file stay as they were.

<details>
<summary>In technical terms</summary>

- `--json` shows each entry before and after the change. `--yes` skips the question, for scripts.
- An entry such as `{ "command": "npx", "args": ["-y", "@acme/orders-mcp"] }` becomes:

  ```json
  {
    "command": "/usr/local/bin/geo",
    "args": ["mcp", "proxy", "--name", "orders", "--", "npx", "-y", "@acme/orders-mcp"],
    "geometer": { "wrapped": 1, "original": "{ \"command\": \"npx\", ... }" }
  }
  ```

- Earlier results stay current. Geometer reads a changed file as it was before, and the copy of your project that it runs holds the original.
- Without a terminal, `npx @geometer/init` never asks and never installs. It prints the commands.

</details>

## Take it out {#undo}

Each changed entry holds the original, so there is no backup file to lose:

```sh
geo mcp unwrap --write
```

The file is then the same as before, byte for byte.

## Four ways to use it {#modes}

| Mode | What it does |
| --- | --- |
| **pass**, the start | Passes each message on and keeps the list of tools |
| **guard** | Guard decides each call by your rules |
| **try** | A simulated service answers, and one answer gets lost on purpose |
| **record** | Passes each message on and writes the calls down, after you agree |

You choose the first two with a command. **try** and **record** start with their own commands below and end by themselves.

```sh
geo mcp mode orders guard --config ./guard.toml
geo mcp mode --all pass
```

In guard mode, a refund above your limit is held: your agent gets a message that says so, and the server never sees the call. You can also let Guard only watch first. It then writes down what it would have held or blocked.

<details>
<summary>In technical terms</summary>

- Guard mode needs `geo-guard` next to `geo`, and `GEO_GUARD_AGENT_TOKEN` in the `env` of the server. For an HTTP server, Guard must already run at a fixed address.
- When Guard, its file or the credential is missing, each request gets an error with the reason, and nothing reaches the server.
- `mode = "enforce"` in `guard.toml` holds and blocks. `mode = "shadow"` only watches: the call goes through, and the error output and the record say `would have held refund`.
- When your assistant starts the server, the error output names the mode and the file, for example `orders is in guard mode: Guard decides each call, using /work/shop/guard.toml`.
- Each `tools/call` adds one entry to Guard's record: the server, the tool, the decision, the time, and a fingerprint of the request and of the answer. The arguments and the answer themselves are kept only when you set `record_values = true` under `[mcp]` in `guard.toml`. They then lie in a locked file on this computer, and you can delete them without breaking the record. See [Guard](/agents/guard/#mcp-evidence) and [Privacy](/agents/privacy/#files).

</details>

## Try your agent with a lost answer {#try}

A lost answer is a common problem. The payment service makes the refund, but its answer never arrives. A careless agent then sends the refund a second time.

This command starts a simulated payment service and runs your agent against it:

```text
geo mcp try --pack payments -- node my-agent.js
```

At the end you read which rules held. Here the agent paid back twice:

```text
Try result: 1 rule(s) broke. 2 refunds of 40.00 EUR (received) on payment PSP_SIM0001 (80.00 EUR).
Fault: a lost reply: the change was made, then the agent got a timeout

Calls, in order:
  1. adyen create_refund({"paymentPspReference":"PSP_SIM0001",...}): the change was made, but the agent got a timeout
  2. adyen create_refund({"paymentPspReference":"PSP_SIM0001",...}): made a change

Rules:
  BROKE         The same create_refund is carried out at most once per paymentPspReference (adyen) (pack)

What changed in the simulated adyen:
  2 refunds of 40.00 EUR (received) on payment PSP_SIM0001 (80.00 EUR)
```

No call goes to your real server. The simulated service follows the public documents of Stripe and Adyen, and it runs only on your computer.

Your agent and your model run as usual, so a second try can go differently. To test many situations, run [`geo check`](/agents/check-your-agent/).

<details>
<summary>Options, and how to keep a try as a check</summary>

- Without `-- <command>`, the service keeps running. Restart your agent, use it as usual, and press Ctrl-C at the end.
- `--fault lost-reply` is the default. `lost-request` does not make the change, and the agent gets a timeout. `crash` makes the change and then stops and starts your agent, and it needs `-- <command>`.
- `--tool create_refund` takes the first call of that tool instead of the first change. `--scenario` picks a start from the pack.
- A try ends after 30 minutes, or after the time in `--for 10m`. The servers then go back to pass. When the service is gone, your agent gets an error, and nothing falls back to the real server.
- When the pack does not cover all tools of a server, the real server starts only to answer its tool list. A call to a tool that is not simulated gets an error.
- Your own rules in `.geometer/rules.toml` are checked too, when they name a simulated tool.
- **Keep it as a check.** With `--record-model`, the model address of your agent (`OPENAI_BASE_URL` or `ANTHROPIC_BASE_URL`) goes through this computer, and the answers of the model are kept here. `geo mcp try keep` then writes the check into `.geometer/regressions/`, after you confirm. `geo mcp try replay` runs your agent again with the recorded answers, without a model provider.
- Your key goes to the provider unchanged and is never written down. A plain `http` address is accepted only for a model server on this computer.
- `geo ci` runs each kept try again. The exit code is 1 when a rule breaks, 2 when the run comes out differently without a broken rule, and 3 when it could not run. A kept try that holds covers only this one situation.

</details>

## Learn a simulated copy of your own service {#record}

Geometer has ready-made copies of Stripe and Adyen. For another service, it can learn a copy from one recorded session. We call such a copy a **twin**.

```text
geo mcp record orders --for 10m
geo mcp twin orders
geo mcp try --pack twin:orders -- node my-agent.js
geo check --pack twin:orders
```

1. `record` asks first, and then writes the calls down while your agent works as usual.
2. `twin` makes the simulated copy and says in words what it learned.
3. `try` and `check` use the copy in place of the service.

A twin knows only what the session showed. For anything else it answers `not simulated: not in the recording`. Record more of the service to teach it more.

The recording stays on your computer. Keys, passwords, card numbers and email addresses are replaced before anything is written.

<details>
<summary>In technical terms</summary>

- Recordings lie under `mcp/recordings/` in the Geometer folder. `geo mcp record --list` shows them, and `geo mcp record --delete <id>` removes one. A recording stops after 10 minutes, or after the time in `--for 30m`. Credentials and headers are never kept.
- For an internal web service without MCP, run `geo mcp record --http http://10.0.0.5:8080` and point your agent at the address that it prints. `--listen 127.0.0.1:9000` chooses the port. The service must use plain `http`.
- A twin works out the resources from the ids, which tools read and which change something, and what the service held at the start. `--name` renames it, and `--list` shows yours. It lies in the Geometer folder, never in your project.
- Ids that were whole numbers stay whole numbers. A field that the service sets by itself is repeated when it was constant, and a time moves on with each change. A counter cannot be told from one session, so the twin leaves it as it was and says so.
- `geo check` uses a twin that you name with `--pack`, and `geo ci` does too. It also uses one by itself when nothing else answers that server. It matches the address of the recording, or the name of the server in the host or in the setting, such as `ORDERS_MCP_URL`. If two services could match, it uses none and says so.
- The plan and the report say what answered, for example `orders was answered by a twin learned from 5 recorded calls on 2026-10-29`. A check with a call outside the recording ends with "Not enough evidence to say" and exit code 2, never as passed.

</details>

## See the tools and what they do {#tools}

```sh
geo mcp tools
```

For each server, this command lists the tools and says if each one **reads**, **changes** something, or is **unknown**. For a tool that changes something, Geometer can suggest a check that it happens only once. The suggestions appear in `geo rules propose`, and nothing is on until you accept it.

<details>
<summary>In technical terms</summary>

- The name of a tool counts first. `list_`, `get_` and `search_` read. `create_`, `update_`, `delete_`, `refund`, `send` and `cancel` change something. The server's own hints are only hints: when a hint and the name disagree, the tool is unknown.
- Suggestions appear when your project has one MCP endpoint. A server that Geometer does not run in its sandbox gets none yet.
- Kept under `mcp/` in the Geometer folder: the names of the tools, their input schemas, their hints and the class. Never kept: the arguments of a call, or the answer.

</details>

## Limits {#limits}

- Servers that are defined in code, such as `MCPServerStdio`, `MCPClient` and `MultiServerMCPClient`, are not changed. `geo mcp wrap` prints the one line that you change by hand.
- A file that is not valid JSON stays as it is, and Geometer gives the reason. Comments and trailing commas are fine.
- An HTTP server is reached with `curl`, which must be installed. Messages go through one at a time.
- A try uses one pack at a time, and a pack covers only a part of what the provider offers.
- In `geo check`, a twin answers a server at an `http` address. For a server that starts on your computer, use `geo mcp try`.
