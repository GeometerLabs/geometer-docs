---
title: "Approve or decline a waiting action"
description: "What a request for approval shows, and what each answer does. Then who may approve, and how to add exceptions."
---

When one of your rules says that an action needs approval, Guard holds the action and asks the person you named. The first part of this page is for that person. The rest is for the person who looks after Guard.

## If you are the person who decides {#decide}

A request shows one exact action. For example, a shop owner gets this message:

```text
Approval needed: refund ₹1,800 for +919844444444 (Rohan Mehta, Nov 2026).
Reply "approve K7M2QX" or "deny K7M2QX" within 24 hours.
```

| Your answer | What happens |
| --- | --- |
| Approve | This exact action goes ahead, once. If anything in it changes, it needs a new approval. |
| Decline | The action does not happen. |
| No answer | The request runs out, and the action does not happen. If you named a second person, that person is asked first. |

Before you approve, read three things: what will happen, who it affects and the amount.

A shop owner answers [on WhatsApp](/agents/owner-approvals/). A company that runs Geometer in its own cloud account answers [on a web page](/agents/enterprise-vpc/#workspace), which also shows the rule and what Guard could not see. On your own computer, you answer with the commands below.

## See what is waiting {#see}

Run `geo guard reviews`. It lists the calls that need approval. If nothing is held, it says so.

Each held call shows:

- what exactly was asked, as a list of arguments;
- which rule held it, which version of your rules that is and how long ago your rules were last updated;
- when the request runs out, and who it is waiting for (a request passed on because nobody answered in time says so);
- what Guard knows from its own record, such as earlier calls for the same request, and what it cannot see.

Read the arguments. Approving lets that exact call through once. Any change to it needs a new approval.

Only people named as approvers can approve, for the tools and amounts their role covers.

## Choose what to do {#choose}

Take the identifier from `geo guard reviews`.

**What you can do with a held call**

| Command | What it does |
| --- | --- |
| `geo guard approve <id>` | The exact call goes through, once. The agent can retry that exact call. |
| `geo guard deny <id>` | Declines the call. Guard's approval request has no place for a reason, so the agent does not receive one, and a retrying agent is only held again. |
| `geo guard revoke <id>` | Takes back an approval that has not been used yet. |

## Say who may approve {#people}

Add an approver for one tool, with an optional limit on the amount. Guard prints the person's credential once. Give it to them. It is not kept on your computer.

```text
geo guard approver-add <name> --tool <tool> --max-amount 100
geo guard approvers
geo guard approver-remove <name>
```

Removing someone stops their credentials, and their earlier approvals are not used. A request goes first to the role with the lowest limit that covers it, then on to the next if nobody answers in time. Guard's own admin access never approves.

## Let specific calls skip one rule for a while {#exception}

An approver can grant an exception, for example for one order's refund up to an amount, for at most seven days. `geo guard exception-revoke` ends one at any time.

```text
geo guard exception-grant --tool payments --rule <rule> \
  --match order_id=1234 --max-amount 200 --hours 24 --reason "Customer escalation"
geo guard exception-revoke <id>
```

At least one `--match field=value` is required. An exception never skips the refund-once check, spending limits, a stop or a changed tool. Each one names who granted it and why.

## If something looks wrong {#stop}

Run `geo guard kill` to stop all new calls, or `geo guard agent-stop <agent>` to stop one agent. Both stop new calls only. Anything already sent is not undone. See [Guard, the check before an action](/agents/guard/#stop).

- [Watch with Guard](/agents/watch-with-guard/) (Setting Guard up.)
- [What each tool may do now](/agents/autonomy/) (How to read what Guard does with each action.)
