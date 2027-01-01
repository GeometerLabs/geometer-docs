---
title: "Read the scope before the signature."
description: "Three questions to ask of a certificate: what was checked, is the record intact, and does it still apply?"
label: practical-guide
author: "Geometer"
published: 2026-10-17
updated: 2026-11-04
image:
  src: "/notes/reading-an-assessment.jpg"
  alt: "A brass magnifying glass resting on a polished wooden desk beside an antique lamp base."
  credit: "Photo: Alexandr Popadin / Unsplash"
  creditUrl: "https://unsplash.com/@irrabagon"
related:
  - lost-acknowledgements
  - different-behavior-and-drift
  - reading-a-geometer-certificate
sources:
  - title: "Inspect the illustrative certificate"
    url: "https://agents.geometer.dev/assessments/illustrative-refund/"
  - title: "Local evidence verification"
    url: "https://agents.geometer.dev/verify/"
corrections: []
ending:
  kind: next
  title: "Inspect an example assessment"
  text: "Follow the scope, problems and exclusions in the illustrative certificate."
  href: "https://agents.geometer.dev/assessments/illustrative-refund/"
  linkText: "Read the illustrative certificate"
formerPath: "/research/reading-an-assessment"
---
## What did the certificate establish?

Start with the exact subject revision, configuration and rule versions. Read the method, explored cases, budget, assumptions and exclusions. No violation seen in the cases tried says nothing about the cases not tried.

A useful certificate can report a failure or an incomplete result. Check whether each rule was exercised and whether the evidence supports the claimed outcome. Distinguish an attempted action from a confirmed external effect.

## What is protected?

A digest identifies bytes. A signature can authenticate a message under a key. A retained anchor can tie a portion of a ledger to a checkpoint you trust. None of these makes the underlying observation true, or shows that every action was recorded.

The existing evidence-pack verifier checks ledger integrity relative to retained anchors. It ignores derived action and coverage summaries. A certificate manifest needs its own supported protection profile; a pretty rendering is not automatically signed because it sits beside a ledger.

## Does it still apply?

Check the subject, policy, configuration and assumptions against the system you are considering. Look for later fixes, rechecks, invalidations, withdrawals and key-status records.

Offline verification can establish historical integrity under its supplied inputs. Without a fresh trusted status snapshot, current applicability or non-revocation may remain unknown. Keep the snapshot date and age with your decision.
