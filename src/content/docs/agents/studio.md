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
<figcaption>The example “Security scanning for many clients”, with sample data.</figcaption>
</figure>

## Start with a guided example {#start}

Open one of the four examples. Studio first says what the system does, and then it follows one case through it, step by step. At each stop you read what happens there. Where the case crosses a line, you see which checks it must pass.

This takes about two minutes, and you change nothing. After it, you can open any block and edit it. **Follow one case** under the board starts the walkthrough again.

## Read the board {#board}

Work moves from left to right. The leaning lines divide the board into fields, for example what comes in, where AI works, and people with results.

A check stands on a line. **Everything that crosses the line meets its checks**, so you see at once where nothing is checked.

| Shape | What it is |
| --- | --- |
| Straight block | A fixed thing, such as data, code or a record |
| Round block | Something that decides or acts, such as an AI or a person |
| Block on a line | A check, with its rules and limits |

Each check shows three small signs: how many of its rules let an action go ahead, how many need approval, and how many block it. Choose **Rules** or **Limits** under the board to read them on every block at the same time.

Open a block, and the board moves closer to it. Its rules and limits stand on the right. The list of blocks on the left folds away when you need more room.

## Build your own in five steps {#steps}

You can change a finished example, or answer five short questions and let Studio draw your first board.

1. **Rules.** Describe what the system does and who approves. Then write what goes ahead, what needs approval and what is blocked.
2. **AI and tests.** Drag in your data, the AI, the checks and the results, and connect them. Choose a model for each AI.
3. **Memory.** Decide if AI remembers earlier decisions, for how long and for whom.
4. **Products and plugins.** Answer seven questions, such as “Does one system serve many clients?” Each yes adds the blocks that you need, from Trust, Commerce, Markets, Quantum or a [plugin](/agents/plugins/).
5. **Overview.** Review every rule and limit in one place, change them, and save.

You can go back to any step at any time.

## Test the design {#tests}

Studio sends risks over your board, such as an order to AI that is hidden in a file, or a question that asks for the data of another client. A risk follows the wires until a check stops it. If no check stops it, the risk needs your attention.

The row under the board counts them, for example “13 risks stopped” or “12 stopped, 1 open”. Choose a risk to watch what happens.

Switch a control off to see which risk it stops. Here the control **Only a person closes a serious alert** is off. A serious alert that AI marked as harmless now reaches the records.

<figure class="shot">
<img class="light:sl-hidden" src="/agents/studio/tests-dark.webp" width="1360" height="850" alt="A test on the board. A red mark stands before the block Records for each client, and a button offers to switch the missing control on again." />
<img class="dark:sl-hidden" src="/agents/studio/tests-light.webp" width="1360" height="850" alt="A test on the board. A red mark stands before the block Records for each client, and a button offers to switch the missing control on again." />
</figure>

There are two tests, and you need both.

| Test | What it answers | Where it runs |
| --- | --- | --- |
| The design | Does each risk meet the right check? | In Studio, after every change |
| The software | Does the real agent keep to the rules when a reply is lost or a step fails? | On your computer, with `geo check` |

Studio does not run your code. A design in which every risk is stopped says nothing about the software. For that, [test your own agent](/agents/check-your-agent/).

## Try an action, and compare models {#ask}

Under the board there are two more tools.

- **Try an action.** Describe something that AI might do. Studio answers with the rule that decides. An action that no rule covers needs approval. You can save your question as a practice case, with the outcome that you expect.
- **Compare models.** Studio asks a model your practice cases and counts the correct answers. You can estimate the cost before you start. Studio uses a model that another company runs only after you agree. See [Connect an AI model](/agents/choose-a-model/).

## Review in a narrow window {#review}

A board needs a large screen. In a window that is narrower than 760 pixels, Studio shows the same project as one column to read: the system in the order of a case, the tests, the problems and the rules. There you can follow a case, and change rules and limits. To add or connect blocks, make the window wider.

## Save it, and use it in your code {#files}

Studio writes two files to your project folder.

| File | What it is for |
| --- | --- |
| `geometer.project.json` | The board, so that you can open it again |
| `geometer.charter.yaml` | The rules, in the [Charter format](/standard/charter/) that your coding assistant and [Guard](/agents/guard/) read |

Studio designs the system and checks the design. It does not run it. Your own code runs it, and Guard checks each action before it happens.

<figure class="shot">
<img class="light:sl-hidden" src="/agents/studio/overview-dark.webp" width="1360" height="850" alt="The overview of a project, with the person in charge, the board as a small picture, and a table of what goes ahead, needs approval and is blocked at each check." />
<img class="dark:sl-hidden" src="/agents/studio/overview-light.webp" width="1360" height="850" alt="The overview of a project, with the person in charge, the board as a small picture, and a table of what goes ahead, needs approval and is blocked at each check." />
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
