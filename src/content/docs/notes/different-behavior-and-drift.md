---
title: "Taking a different route is not the same as breaking a rule."
description: "Measure adherence to active constraints, rather than similarity to a preferred path."
label: research
author: "Geometer"
published: 2026-10-17
updated: 2026-11-04
image:
  src: "/notes/different-behavior-and-drift.jpg"
  alt: "Overhead view of a roundabout at night, with long-exposure light trails circling a green island."
  credit: "Photo: mark wang / Unsplash"
  creditUrl: "https://unsplash.com/@hnwangjy"
related:
  - exact-call-approval
  - reading-an-assessment
sources:
  - title: "Freedom within constraints: interactive explanation"
    url: "https://geometer.dev/vision"
corrections: []
ending:
  kind: next
  title: "Keep checking as the agent changes"
  text: "Re-run kept checks when code or tools change."
  href: "/agents/run-in-ci/"
  linkText: "Run your kept checks in CI"
formerPath: "/research/different-behavior-and-drift"
---
## Compare the obligation

Two agents can choose different tool calls while respecting the same business rule. One might reconcile immediately; another might defer and escalate within its authority. A different permissible path is not automatically a regression.

Track explicit constraints and authorized changes. Do not treat inferred hidden beliefs, text similarity or a changed plan as an authoritative policy.

## Ask three separate questions

Session adherence asks whether an active obligation was respected in one execution. Version comparison checks matched tasks under a baseline and a candidate. Production drift asks whether adherence changed across comparable operational cohorts.

A task-mix change, a newly approved exception or a revised policy can change observations without showing deterioration. Keep policy meanings, observation coverage and workload cohorts visible in the comparison.

## Unknown stays unknown

Missing observations cannot establish compliance. One well-supported violation can still be useful even when the sample is too small to claim a trend.

Monitoring is not automatic prevention or authority. An alert cannot deploy a new rule, refresh an old certificate or take away permissions without a separately authorized control decision. The vision interaction illustrates these distinctions; production drift remains planned work.
