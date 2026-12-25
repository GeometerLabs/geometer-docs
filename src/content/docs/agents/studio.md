---
title: "Design a system in Studio"
description: "Draw what AI reads, where it works and what it may do. Studio shows every rule and limit, and tests the design while you build."
---

Geometer Studio is a page that runs on your own computer. You put blocks on a board, connect them, and place checks between them. Studio shows which rules apply where, and tests the design after every change.

```sh
npx -y @geometer/cli studio
```

You need Node.js. You sign in nowhere, and the page loads nothing from other websites.

<figure class="shot">
<img class="light:sl-hidden" src="/agents/studio/board-dark.webp" width="1360" height="850" alt="The board of a security system. Three leaning lines divide it into client systems, checks without AI, the AI, and people with results. Checks stand on each line." />
<img class="dark:sl-hidden" src="/agents/studio/board-light.webp" width="1360" height="850" alt="The board of a security system. Three leaning lines divide it into client systems, checks without AI, the AI, and people with results. Checks stand on each line." />
<figcaption>The example “Security scanning for many clients”, with made-up numbers.</figcaption>
</figure>

## Read the board {#board}

Work moves from left to right. The leaning lines divide the board into fields, for example what comes in, where AI works, and people with results.

A check stands on a line. **Everything that crosses the line meets its checks**, so you see at once where nothing is checked.

| Shape | What it is |
| --- | --- |
| Straight block | A fixed thing, such as data, code or a record |
| Round block | Something that decides or acts, such as an AI or a person |
| Block on a line | A check, with its rules and limits |

Choose **Rules** or **Limits** under the board to see them on every block at the same time. Choose **Follow one case** to watch one piece of work go from the start to the end.

## Build your own in five steps {#steps}

You can open a finished example and change it, or answer five short questions and let Studio draw your first board.

1. **Rules.** Say what the system is for and who decides. Then write what goes ahead, what waits for a person and what is stopped.
2. **AI and tests.** Drag in your data, the AI, the checks and the results, and connect them. Choose a model for each AI.
3. **Memory.** Decide if AI remembers earlier decisions, for how long and for whom.
4. **Products and plugins.** Answer seven questions, such as “Does one system serve many clients?” Each yes adds the blocks that you need, from Trust, Commerce, Markets, Quantum or a [plugin](/agents/plugins/).
5. **Overview.** Read every rule and limit in one place, change them, and save.

You can go back to any step at any time.

## See what gets through {#tests}

Studio sends problems over your board, such as orders hidden in a file, or a question that asks for the data of another client. A problem follows the wires until a check stops it, or until it reaches the end.

Switch a check off to see what it does for you. Here **Serious stays serious** is off, and a serious alert that AI played down reaches the records.

<figure class="shot">
<img class="light:sl-hidden" src="/agents/studio/tests-dark.webp" width="1360" height="850" alt="A test on the board. A red mark stands before the block Records for each client, and a button offers to switch the missing check on again." />
<img class="dark:sl-hidden" src="/agents/studio/tests-light.webp" width="1360" height="850" alt="A test on the board. A red mark stands before the block Records for each client, and a button offers to switch the missing check on again." />
</figure>

These are tests of a drawing. They show that a check is in the right place, and they do not show that the code behind it works. For that, [test your own agent](/agents/check-your-agent/).

## Ask the rules, and compare models {#ask}

Under the board there are two more tools.

- **Ask the rules.** Write something that AI might do. Studio answers with the rule that decides, and what no rule covers waits for a person. You can keep a sentence as a practice case.
- **Models.** Studio asks a model your practice cases and counts the right answers. You can estimate the price before you start. A model that a company runs for you is used only after you agree. See [Connect an AI model](/agents/choose-a-model/).

## Save it, and use it in your code {#files}

Studio writes two files to your project folder.

| File | What it is for |
| --- | --- |
| `geometer.project.json` | The board, so that you can open it again |
| `geometer.charter.yaml` | The rules, in the [Charter format](/standard/charter/) that your coding assistant and [Guard](/agents/guard/) read |

Studio designs the system and checks the design. It does not run it. Your own code runs it, and Guard checks each action before it happens.

<figure class="shot">
<img class="light:sl-hidden" src="/agents/studio/overview-dark.webp" width="1360" height="850" alt="The overview of a project, with the person in charge, the board as a small picture, and a table of what goes ahead, waits and is stopped at each check." />
<img class="dark:sl-hidden" src="/agents/studio/overview-light.webp" width="1360" height="850" alt="The overview of a project, with the person in charge, the board as a small picture, and a table of what goes ahead, waits and is stopped at each check." />
</figure>

<details>
<summary>For your technical team</summary>

- `geo studio [PATH] [--charter FILE] [--port 8090] [--no-open]`. Studio opens the project in `PATH`. In a folder with only a Charter, it draws a first board around it.
- The page is served on `127.0.0.1` with a strict content security policy. Requests from other hosts and origins are refused.
- A file that Studio did not write is kept as a `.bak` copy before Studio writes a new one. If the rules are not a valid Charter, the old Charter file stays as it is.
- The tests are a search over the wires. A path that goes through a block, or crosses the line where it stands, meets its checks. The same project gives the same answer every time.
- The readiness level in Studio stops at G1, because a drawing is not a crash test.
- Keys for AI models are kept in the macOS Keychain, or in a file that only you can read. The page never shows them again.
- Studio is part of [geometer-core](https://github.com/GeometerLabs/geometer-core), under Apache-2.0.

</details>
