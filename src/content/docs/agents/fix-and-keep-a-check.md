---
title: "Fix a problem and keep the check"
description: "Replay a problem, change your code, check the fix, and keep the check so that you see it if the problem comes back."
---

This guide follows one problem. You repeat it, change your code, check the fix, and keep the check. After that, your CI tries the same situation on every version of your code.

## Repeat the problem {#replay}

Read the problem in the output of `geo check`. It says what happened to the customer, which rule broke, and each step that led there. Then repeat it with its id:

```bash
geo replay <finding>
```

Geometer starts from a clean state and gives the same answers as the first time. Do this before you change your code. After a change, use `geo verify` to compare your new code with the first run.

<details>
<summary>In technical terms</summary>

- `geo replay <finding> --clean-worker` repeats the run on a second clean worker, with a new records folder, new containers and a copy of the project at the recorded version.
- Some problems cannot be repeated, for example when their task is no longer in the project. The command then says why.
- `geo shrink <finding>` looks for a smaller run with the same problem. It repeats the smaller run before it accepts it.

</details>

## Change your code {#fix}

Change your agent in your own editor. You do not have to keep the old version. When a check finds a problem, Geometer saves a recording of that run.

A usual fix for a lost answer is to look for the first attempt before the agent tries again. Another one is to send an idempotency key, which is a label that lets the service ignore a repeat.

## Check your fix {#verify}

```bash
geo verify <finding>
```

Geometer runs the same problem on your changed code, and some cases that are close to it. It answers with one of these words:

| Answer | Meaning |
| --- | --- |
| `reproduced` | The problem still happens |
| `no_longer_reproduced` | The problem did not happen in the cases that were tried |
| `inconclusive` | Geometer could not tell |
| `incompatible` | The recording does not fit this version of your code |

The output also says how many cases ran, and how many of them reached the risky place. See [Checking a fix](/agents/concepts/#verify).

<details>
<summary>In technical terms</summary>

- To check another copy of your code, add `--path <folder>`.
- The exit code is 0 when the problem did not come back, 1 when it did, and 2 when Geometer could not tell or the version does not fit.
- If there is no recording of the problem, for example because an older version of Geometer found it, `geo verify` says so. Then run `geo check` again.

</details>

## Keep the check {#keep}

When the fix has passed `geo verify`, keep the check:

```bash
geo regression keep <finding>
```

The command shows what it will keep and asks you to confirm. It needs a person at a terminal, so an assistant cannot do this step for you. It writes a file into `.geometer/regressions/` in your project. Commit that file together with your fix.

`geo regression list` shows the checks that you kept.

<details>
<summary>When your fix gives another result than before</summary>

Some fixes refuse a repeated request with an error, where the old code gave no error. Allow that result when you keep the check:

```bash
geo regression keep <finding> --allow retry=rejection
```

Here `retry` is the step, and `rejection` is the new result that you allow. The question before you confirm names it.

</details>

## Run the kept checks {#run}

```bash
geo regression run
```

`geo ci` runs the same checks, after its own. See [Run your checks on every change](/agents/run-in-ci/).

<details>
<summary>In technical terms</summary>

- The exit code is 1 when a problem came back, and 2 when a check could not tell or does not fit this version.
- A kept check adds a file to your project. For a certificate, Geometer does not count that file as a change. So a certificate that you issued before still applies.

</details>

## Next {#next}

- [Run your checks on every change](/agents/run-in-ci/)
- [Issue a certificate](/agents/issue-a-certificate/)
