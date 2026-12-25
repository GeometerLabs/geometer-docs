---
title: "Read a report"
description: "What each part of a Geometer report means, for the person who approves the rules."
---

Geometer writes its reports for the person who approves the rules, not only for engineers. There are three of them: the rules on one page, the comparison of AI models, and the certificate.

## The rules on one page {#rules}

You get this page from the [demo](/agents/quickstart/#zero-key-demo), from [Studio](/agents/studio/#files) or from the command `geo report`. Open it in your browser, or print it.

<figure class="shot">
<img src="/agents/report-rules.webp" width="1360" height="810" alt="The rules on one page, for security alerts. At the top stand the person who is responsible and the four levels. Below, three fields show what goes ahead, what needs approval and what is blocked." />
<figcaption>The report of the demo about security alerts, with sample data.</figcaption>
</figure>

Read it in this order.

1. **How far these rules are checked.** There are four levels. The rules are written down, then tested, then checked before each action, and then compared with your own records. A tick shows each level that is reached. The label "The goal" shows the level that you aim for.
2. **What the AI may do.** Three fields show what goes ahead, what needs approval and what is blocked. The sentence below them says what the AI does when it does not know if an action worked.
3. **What was tested.** Each line is something that can go wrong, for example a reply that gets lost. An empty circle means that this was not tested yet.
4. **What this page does not show.** This part names the limits of the results. For example, it says when the tests ran on simulated systems, or when somebody changed the rules after the tests.
5. **What the rules do not cover.** These are the actions that go around the check, for example a change that a person makes by hand.
6. **What comes next.** These steps lead to the next level.

The last part is for your technical team. The digest there is a fingerprint of the rules. When a rule changes, the digest changes too.

### Before you approve {#before-you-approve}

Ask these questions.

- Is the right person responsible, and do requests for approval arrive where somebody sees them?
- Is there an action in the first field that you want to approve yourself?
- Which situations are not tested yet, and why?
- Did the tests run on a simulated system, on a test system or on the live system?
- Who looks after the part that the rules do not cover?

## The comparison of AI models {#comparison}

This page puts two or more options side by side. An option is an AI agent, an AI model or an ordinary program without AI. You get it from the command [`geo bench`](/agents/bench-and-improve/) or from Studio.

- **The recommended option** kept every rule and costs the least for each confirmed task.
- **Geometer recommends no option** when each of them broke a rule, has an unknown result or was not tested enough.
- **The cost** counts the model, the tools and the time of people. So a cheap model that needs much help can cost more than an expensive one.
- **Where it ran** says if the numbers come from a simulated system, a test system or the live system. Numbers from different places cannot be compared directly.

## The certificate {#certificate}

A certificate is a signed report about one check of one version of an AI agent. You can give it to a customer or an auditor, and they can see if somebody changed it. It counts what was tried and what was found, and it names what was not checked. It gives no grade.

[How to read a Geometer certificate](/notes/reading-a-geometer-certificate/) goes through it part by part. To make one, see [Issue and share a certificate](/agents/issue-a-certificate/).

## Next {#next}

- [Approve or decline a request](/agents/approve-held-calls/) shows what a request for approval contains, and what each answer does.
- [Design a system in Studio](/agents/studio/) lets you change the rules and see them on a board.
- [Checks, rules and problems](/agents/concepts/) explains the words that Geometer uses.
