// What must never appear on a Trust page: the name of a repo that is not public, a local path, and the maintainers' working notes and numbers. The
// guides and the code are in the public repository geometer-privacy, so its own folders may be named. Shared by scripts/pull-trust.mjs (fails the sync) and tests/trust.test.mjs (guards the committed pages).
export const LEAKS = [
  // Any GeometerLabs repo outside the public ones. An allow-list, so this public file names no private repo.
  [/GeometerLabs\/(?!(?:geometer-core|geometer-spec|geometer-sdk|geometer-packs|geometer-memory|geometer-privacy|geometer-docs|geometer)(?:\.git)?(?![\w.-]))[\w.-]+/i, "a repo that is not public"],
  [/docs\/adr|\bADRs?\b|\badr\//i, "an ADR reference"],
  [/Deferred(\.md)?\b/, "a Deferred.md reference"],
  [/\/Users\//, "a local path"],
  [/\.claude\b/, "a .claude path"],
  [/scratchpad/i, "a scratchpad path"],
  [/owner question|owner's decision/i, "internal decision wording"],
  [/Matches the code at/, "an internal code-revision note"],
  [/\*\*Status\.\*\*|not yet (?:been )?run|has not been run|\blive (?:Tinfoil )?chat\b[^.]*\bnot\b|local fake (?:sealed )?server|\bstand-ins?\b|not been tested|\(owner\)|\bD\d{1,3}\b/, "an internal testing-status note"],
];

/** The problems found in a page's text, each as "reason: the matching line". Empty when the page is clean. */
export function leaksIn(text) {
  const found = [];
  // The address of a page in the public repository may hold a word such as "adr": only what a reader sees is checked.
  const shown = text.replace(/https:\/\/github\.com\/GeometerLabs\/geometer-privacy\/[^\s)]*/g, "");
  for (const line of shown.split("\n")) for (const [re, why] of LEAKS) if (re.test(line)) found.push(`${why}: ${line.trim().slice(0, 120)}`);
  return found;
}
