# geometer-docs

Source of [docs.geometer.dev](https://docs.geometer.dev): Geometer's public documentation for its products (Agents at `/agents/`, Trust at `/trust/`), built with [Astro Starlight](https://starlight.astro.build) (open source), served as a static site from GitHub Pages.

## Products

One docs site, one path per product. The list is `src/products.json`; the home page cards, the header links and the sidebar groups are built from it (`src/products.mjs`). Add a product with one entry there plus a folder `src/content/docs/<path>/` that has an `index.md`.

| Product | Path | Source |
| --- | --- | --- |
| Geometer Agents | `/agents/...` | this repo and the public agents repo (below) |
| Geometer Trust | `/trust/...` | the private Trust repo, synced by hand, committed |

Notes (`/notes/`) belong to the whole site.

## Trust pages

`npm run pull:trust` runs `scripts/pull-trust.mjs`: it reads the Trust guides (`TRUST_DIR`, default `../trust`) and the public "what Trust does not protect" page, rewrites links, strips private references and writes `src/content/docs/trust/`, which is committed (CI cannot read the private repo). Each page's header names the Trust commit. The script fails if a private marker remains (`scripts/trust-leaks.mjs`; the same check runs in `tests/trust.test.mjs`). Never edit those pages by hand. Trust is English only; other languages show Starlight's English fallback.

## What is here

| Content | Where it lives | Source of truth |
| --- | --- | --- |
| Agents user docs (34 pages, same slugs as the old geometer.dev/docs/<slug>, now under `/agents/`) | `src/content/docs/agents/<slug>.md` | this repo |
| Notes (nine technical and assurance pieces, `/notes/<slug>/`) | `src/content/docs/notes/*.md`, images in `public/notes/` | this repo, editable in Pages CMS |
| Selling guides, `/agents/guides/<template>/` (English; `/hi`, `/ml`, `/kn` copies) | generated, git-ignored | the public agents repo |
| Template pages, `/agents/templates/<name>/` | generated, git-ignored | the public agents repo (each template's README.md) |
| Prices inside docs | `{{plan.basic.fee}}` placeholders, filled at build | agents repo `prices/*.json` |

## How the guides are pulled

`scripts/pull-agents.mjs` runs before every build (`npm run dev`, `npm run build`). It reads `templates/*/*/sell/guide.<lang>.md` (en, hi, ml, kn), the `sell/variants/`, the `sell/ask-card.<lang>.md` pages and the templates' `README.md`, rewrites their relative links, and writes them into `src/content/docs/agents/` and `<lang>/agents/` (git-ignored). One-pager sheets (`one-pager.<lang>.html`) are copied to `public/agents/guides/<name>/` for printing. Locally it reads `AGENTS_DIR` (default `../geometer-packs/templates`); in CI the workflow checks out `GeometerLabs/geometer-packs` into `packs-src/` and sets `AGENTS_DIR` to `packs-src/templates`. Nothing generated is committed. To pick up a change in `geometer-packs`, re-run the workflow (Actions tab, "Run workflow").

The language switch in the header moves between `/agents/guides/x/`, `/hi/agents/guides/x/`, `/ml/agents/guides/x/` and `/kn/agents/guides/x/`. Pages that exist only in English (the user docs) show in the other languages as Starlight's English fallback with a notice.

## Commands

```sh
npm ci            # install the pinned versions
npm run dev       # pull guides, then serve at localhost:4321
npm run build     # pull guides, build into dist/, then write the redirect pages
npm run check     # link check + old-path check + tests, including the /agents/ redirect proof (needs a build)
```

Pinned: astro 7.4.11, @astrojs/starlight 0.42.11, @fontsource/dm-sans 5.3.0. GitHub Actions: checkout v7.0.0, setup-node v7.1.0, configure-pages v6.0.0, upload-pages-artifact v5.0.0, deploy-pages v5.0.1.

## Writing user docs

Plain Markdown with these extras (all handled by `src/plugins/geometer-markdown.mjs`):

- A heading may end with `{#anchor-id}`: the id is stable even if the words change. Links to it: `[text](/page/#anchor-id)`.
- Prices are written as placeholders, `{{plan.basic.fee}}` or `{{date}}`, never typed; the build fills them from the newest agents-repo price list and fails on an unknown id.
- Callouts use Starlight's `:::note[Title]` / `:::caution[Title]` ... `:::`.
- Links to other pages of this site start with `/`; pages of geometer.dev are written as full `https://geometer.dev/...` addresses.

Wording rules: plain language, and never the words safe, guaranteed, proves, certified, 100%, bot, earn or income. Public contact is hello@geometer.dev only.

## Notes: file format

One file per note, `src/content/docs/notes/<slug>.md`. Front matter (all read by `src/components/PageTitle.astro` and `MarkdownContent.astro`):

```yaml
title, description (the one-line summary), label (idea | practical-guide | experiment | field-report | research | opinion),
topic (optional), author ("Geometer"), published, updated (YYYY-MM-DD),
image: { src: /notes/<file>.jpg, alt, credit, creditUrl }   # optional; 3:2, at least 1600 px wide
related: [slugs of other notes], sources: [{ title, url }], corrections: [lines],
relatedAssessmentIds: [ids], ending: { kind: next | reproduce, title, text, code?, href, linkText }
```

Body: `## Heading` per section, paragraphs, `- ` bullet lists, and a timeline as a numbered list `1. **When**: text`. The page shows the label, byline, read time (words / 200) and lead image above the body, and the closing box, sources and corrections below it. Edit Notes in Pages CMS (`.pages.yml`) or by hand. `scripts/migrate-notes.mjs` made them once from geometer.dev's old Journal data; it is kept only as a record.

### Pages CMS

Sign in at app.pagescms.org with a GitHub account that can write to this repo and open it. It offers the Notes collection (with the label and topic options and the image folder) and a simple User docs collection. Saving commits to `main`, which deploys.

## Redirects

`redirects.json` lists every old geometer.dev path and its new address: `/docs` and `/docs/<slug>` (34) now aim at `/agents/...`, and the nine `/journal/<slug>` pieces at `/notes/<slug>/`.

Agents moved from the site root to `/agents/`. GitHub Pages cannot send HTTP redirects, so `scripts/make-stubs.mjs` (run by `npm run build`) writes a static redirect page (meta refresh, canonical link, keeps the `#anchor`) at every old address, in all four languages. `tests/old-urls.txt` freezes every address served before the move and `tests/redirects.test.mjs` proves each still works. `npm run check:redirects` confirms each target exists in the built site. Regenerate with `node scripts/make-redirects.mjs`.

## Deploy

`.github/workflows/pages.yml` builds and deploys on every push to `main`. `public/CNAME` holds `docs.geometer.dev`. The print stylesheet (in `src/styles/geometer.css`) drops menus so a guide prints as plain text.
