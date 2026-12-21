# Geometer 2.0 Docs Migration (`geometer-docs`)

**Date:** 21 December 2026 · **Branch:** `revamp` · **Baseline commit:** `d3cbe3fb0256`

This branch introduces task-first navigation and public documentation for the **Geometer Open Standard** on `docs.geometer.dev` while keeping every existing product route, sidebar group, language fallback, and legacy redirect intact.

## What Changed

1. **Task-first landing strip (`src/content/docs/index.mdx`)**
   - Visitors now see the four Geometer stages (`1. Declare a Charter` -> `2. Crash-Test` -> `3. Guard Actions` -> `4. Verify Proof`) plus **Assurance Levels G1–G4** immediately above the existing product directory.
   - All six product bands (`agents`, `memory`, `trust`, `commerce`, `markets`, `quantum`), their quick links, their `band-<id>` anchors, and the `band-more` footer links remain intact so returning customers and `tests/products.test.mjs` continue working unchanged.
2. **Geometer Open Standard guide (`src/content/docs/standard/index.md`) & Open-Source Templates Callout**
   - Adds `/standard/` documenting `geometer.yaml` (`geometer.charter/1`), Assurance Levels `G1–G4`, the four Honesty Invariants, `geometer.proof` (`geometer.envelope/1`), and the 3-ring ecosystem.
   - Adds an **Open-Source Agent Templates (`geometer-packs/templates/`)** callout on both `/` and `/standard/` directing Builders and local Operators to `/agents/templates/` and `/agents/guides/`.
   - Updates `scripts/pull-agents.mjs` to resolve `../geometer-packs/templates` first (falling back to `../agents` if not present).
   - Adheres strictly to the `geometer-docs` plain-language wording rules and `hello@geometer.dev` contact convention.
3. **Preserved routes & redirects**
   - `src/products.json`, `redirects.json`, `tests/old-urls.txt`, `/agents/*`, `/trust/*`, `/memory/*`, `/commerce/*`, `/markets/*`, `/quantum/*`, `/notes/*`, and localized fallbacks (`/hi/`, `/ml/`, `/kn/`) are completely untouched.

## Rollback

Original `main` is preserved at `backup/main-pre-revamp-2026-12-21` (`d3cbe3fb0256`) and `.revamp-salvage/2026-12-21/bundles/geometer-docs.bundle`:

```sh
git -C geometer-docs checkout main
git -C geometer-docs reset --hard backup/main-pre-revamp-2026-12-21
git -C geometer-docs worktree remove ../.worktrees/geometer-docs-revamp --force
```
