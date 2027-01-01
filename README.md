# geometer-docs

Source of [docs.geometer.dev](https://docs.geometer.dev): Geometer's public documentation for its six products, the Open Standard and the Notes, built with [Astro Starlight](https://starlight.astro.build) (open source), served as a static site from GitHub Pages.

## Products

One docs site, one path per product. `src/products.json` lists the products: name, colour, one line, the links on the home page and the groups of the menu. The home page, the header, the product switcher, the menu and the footer are all built from it (`src/products.mjs`, which also holds the Standard and the Notes). Add a product with one entry there plus a folder `src/content/docs/<path>/` that has an `index.md`. `tests/products.test.mjs` checks the entry, the folder and that every page is in a menu.

| Section | Path | Source |
| --- | --- | --- |
| Geometer Agents | `/agents/...` | this repo and the public templates repo (below) |
| Geometer Memory, Commerce, Markets, Quantum | `/memory/...`, `/commerce/...`, `/markets/...`, `/quantum/...` | this repo |
| Geometer Trust | `/trust/...` | the guides in `GeometerLabs/geometer-privacy`, pulled by hand, committed |
| Open Standard | `/standard/...` | this repo |
| Notes | `/notes/...` | this repo, editable in Pages CMS |

## How it looks

The docs use the design of the product sites: a leaning line with a light field on one side and a deep field on the other. The rules of that design are in `docs/design.md` of the website repo. Here it means:

- **One product at a time.** The menu shows only the product that the reader is in (`src/route.ts`). The switcher on top of the menu leads to the others.
- **Each page says what it is for.** `title` is a plain name. `description` is one sentence, shown under the title, in the lists of pages, in search engines and in link previews.
- **The line beside the title** has a point on it. The point is as far down the line as the page is down its group.
- **Colours.** Each section has one hue in six steps (`--zone`, `--rule`, `--after`, `--tint`, `--pale`, `--ink` in `src/styles/geometer.css`), set by `data-accent`.
- **Phones.** A table becomes a list, and each value keeps the name of its column (the `tables` plugin).

The parts are Starlight overrides in `src/components/`, and the styles are `src/styles/geometer.css` (all pages) and `home.css` (the home page). Starlight's own styles are in cascade layers, so these files win without `!important`.

## Trust pages

The Trust guides live beside the code, in the public repo `GeometerLabs/geometer-privacy` (`docs/guides/` and `docs/security/limits.md`). `npm run pull:trust` runs `scripts/pull-trust.mjs`: it reads them from a local copy (`TRUST_DIR`, default `../geometer-privacy`), rewrites the links, leaves out the working notes of the maintainers and writes `src/content/docs/trust/`. Read the result, then commit it. Each page names the commit that it came from. The script writes nothing when a working note remains (`scripts/trust-leaks.mjs`; the same check runs in `tests/trust.test.mjs`).

Never edit those pages here: change the guide and pull again. Only `trust/install.md` is written by hand in this repo. Trust is English only; other languages show Starlight's English fallback.

## What is here

| Content | Where it lives | Source of truth |
| --- | --- | --- |
| Agents user docs (same slugs as the old geometer.dev/docs/<slug>, now under `/agents/`) | `src/content/docs/agents/<slug>.md` | this repo |
| Notes (nine technical and assurance pieces, `/notes/<slug>/`) | `src/content/docs/notes/*.md`, images in `public/notes/` | this repo, editable in Pages CMS |
| Selling guides, `/agents/guides/<template>/` (English; `/hi`, `/ml`, `/kn` copies) | generated, git-ignored | the public agents repo |
| Pages of the ready-made helpers, `/agents/templates/<name>/` | generated, git-ignored | `src/data/templates/<name>.md` in this repo when it exists, else the template's README.md in the public agents repo |
| Prices inside docs | `{{plan.basic.fee}}` placeholders, filled at build | agents repo `prices/*.json` |

## How the guides are pulled

`scripts/pull-agents.mjs` runs before every build (`npm run dev`, `npm run build`). It reads `templates/*/*/sell/guide.<lang>.md` (en, hi, ml, kn), the `sell/variants/`, the `sell/ask-card.<lang>.md` pages and the templates' `README.md`, rewrites their relative links, and writes them into `src/content/docs/agents/` and `<lang>/agents/` (git-ignored). One-pager sheets (`one-pager.<lang>.html`) are copied to `public/agents/guides/<name>/` for printing. Locally it reads `AGENTS_DIR` (default `../geometer-packs/templates`); in CI the workflow checks out `GeometerLabs/geometer-packs` into `packs-src/` and sets `AGENTS_DIR` to `packs-src/templates`. Nothing generated is committed. To pick up a change in `geometer-packs`, re-run the workflow (Actions tab, "Run workflow").

A helper that Operators set up in the panel has a short page of its own in `src/data/templates/<name>.md`, for the person who sets it up. The script puts it in the place of the README, and adds a link to the code for engineers. A template folder that holds only a plan gets no page; the list names it with a link to GitHub.

`src/data/retired-pages.json` lists the pages that are gone and where their readers go now. `scripts/make-stubs.mjs` writes a redirect for each of them, in every language.

The language switch in the header moves between `/agents/guides/x/`, `/hi/agents/guides/x/`, `/ml/agents/guides/x/` and `/kn/agents/guides/x/`. Pages that exist only in English (the user docs) show in the other languages as Starlight's English fallback with a notice.

## Commands

```sh
npm ci            # install the pinned versions
npm run dev       # pull guides, then serve at localhost:4321
npm run build     # pull guides, build into dist/, then write the redirect pages
npm run check     # link check + old-path check + tests, including the /agents/ redirects (needs a build)
node scripts/check-release.mjs   # does a page name a geo command that is newer than the release on the install page?
node scripts/pull-commands.mjs geometer-markets=/path/to/it   # after a release: ask our programs again which commands they know
```

The last check runs only in the deploy workflow. So the pages for the next release can be ready on your computer, and they go out when the install page names that release.

Astro keeps finished pages in a cache. After a change in `src/plugins/`, build once with `npx astro build --force`.

Pinned: astro 7.4.11, @astrojs/starlight 0.42.11, @fontsource/dm-sans 5.3.0, @fontsource/dm-mono 5.3.0. GitHub Actions: checkout v7.0.0, setup-node v7.1.0, configure-pages v6.0.0, upload-pages-artifact v5.0.0, deploy-pages v5.0.1.

## Writing user docs

Write for a reader who is new to this, and put the technical part second. A page has this order:

1. `title` and `description` in the front matter. No label with a colon, no list of features.
2. A few sentences on what the reader gets from the page.
3. The steps or the parts, each with a plain sentence before the command, the table or the code.
4. The detail for engineers, folded: `<details><summary>In technical terms</summary> ... </details>`, with an empty line after the summary.

`pages: true` in the front matter of a section's first page adds the list of all its pages at the end.

Pages that another repository generates (Trust, the templates and the selling guides) get their title and description from `src/data/pages.json`. The order in that file is the order in the menu.

Plain Markdown (`.md`, not `.mdx`: MDX cannot read a `{#anchor-id}`) with these extras, all handled by `src/plugins/geometer-markdown.mjs`:

- A heading may end with `{#anchor-id}`: the id is stable even if the words change. Keep it when you reword a heading, because other sites link to it. Links to it: `[text](/page/#anchor-id)`.
- Prices are written as placeholders, `{{plan.basic.fee}}` or `{{date}}`, never typed; the build fills them from the newest agents-repo price list and fails on an unknown id.
- A list of the three answers of a rule is written `- **Goes ahead** ...`, `- **Needs approval** ...`, `- **Blocked** ...`; each gets its mark. Use these three words everywhere.
- Callouts use Starlight's `:::note[Title]` / `:::caution[Title]` ... `:::`.
- A code block with the language `message` holds the words of a chat. It is set in the text font, wraps, and keeps the copy button.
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

Agents moved from the site root to `/agents/`. GitHub Pages cannot send HTTP redirects, so `scripts/make-stubs.mjs` (run by `npm run build`) writes a static redirect page (meta refresh, canonical link, keeps the `#anchor`) at every old address, in all four languages. `tests/old-urls.txt` freezes every address served before the move and `tests/redirects.test.mjs` checks that each one still works. `npm run check:redirects` confirms each target exists in the built site. Regenerate with `node scripts/make-redirects.mjs`.

## Deploy

`.github/workflows/pages.yml` builds and deploys on every push to `main`. `public/CNAME` holds `docs.geometer.dev`. The print stylesheet (in `src/styles/geometer.css`) drops menus so a guide prints as plain text.
