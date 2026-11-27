# Deferred

## 27 Nov 2026 — left after adding Trust and the /agents/ move

- The Trust pages are synced by hand (`npm run pull:trust`) because CI cannot read the private Trust repo. To make them follow Trust automatically, CI needs a read token or deploy key for that repo; the owner decides.
- Trust pages show the Trust guides' own status notes (for example, Sealed AI "has not had a live chat yet"). Whether to word those more confidently on a public page is the owner's call.
- Trust has no Hindi, Malayalam or Kannada text; those languages show the English page with Starlight's fallback notice.
- The redirect pages need a browser (meta refresh); search engines treat them as soft redirects. A hosting move to something that can send real 301s would replace `scripts/make-stubs.mjs`.
- Notes stay at `/notes/` (site-wide). Revisit if a product wants its own notes.
- `scripts/migrate-user-docs.mjs` is retired and its link rewriting predates `/agents/`; delete it with the next clean-up.
- The sidebar group id `partners` is now only the Agents group's first entry in `src/products.json`; the earlier note about `src/sidebar.json` is obsolete (the file is gone).

## 16 Nov 2026 — left after the Operator rename

- `src/sidebar.json` group id `partners` and the `partners` variable in `astro.config.mjs`: identifiers. Rename with the later identifier migration.
- `src/content/docs/notes/what-you-depend-on.md` front-matter history line "Updated 9 November 2026 ... partners": a dated log entry, left as written.
- `src/content/docs/privacy.md` "design-partner evaluation": a privacy policy text that people accepted, and a different meaning (pilot company). Change with the next terms version, with the owner's approval.
- Selling guides pulled from the agents repo (`guides/`, `templates/`) come from that repo; their wording follows its rename.
