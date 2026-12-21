// What must never appear on a public Trust page: the name of any repo that is not public, its internal documents and paths, and the maintainers' working
// vocabulary. Shared by scripts/pull-trust.mjs (fails the sync) and tests/trust.test.mjs (guards the committed pages).
export const LEAKS = [
  // Any GeometerLabs repo outside the public ones. An allow-list, so this public file names no private repo.
  [/GeometerLabs\/(?!(?:geometer-core|geometer-spec|geometer-sdk|geometer-packs|geometer-memory|geometer-privacy|geometer-docs|geometer)(?:\.git)?(?![\w.-]))[\w.-]+/i, "a repo that is not public"],
  [/docs\/adr|\bADRs?\b|\badr\//i, "an ADR reference"],
  [/Deferred(\.md)?\b/, "a Deferred.md reference"],
  [/\/Users\//, "a local path"],
  [/\.claude\b/, "a .claude path"],
  [/scratchpad/i, "a scratchpad path"],
  [/threat-model|test-vectors\.md|verifier\/README/, "a link into the private repo"],
  [/\bsdk\//, "an sdk/ path of the private repo"],
  [/owner question|owner's decision/i, "internal decision wording"],
  [/Matches the code at/, "an internal code-revision note"],
  [/\*\*Status\.\*\*|not yet (?:been )?run|has not been run|\blive (?:Tinfoil )?chat\b[^.]*\bnot\b|local fake (?:sealed )?server|\bstand-ins?\b|not been tested|\(owner\)|\bD\d{1,3}\b/, "an internal testing-status note"],
];

/** The problems found in a page's text, each as "reason: the matching line". Empty when the page is clean. */
export function leaksIn(text) {
  const found = [];
  for (const line of text.split("\n")) for (const [re, why] of LEAKS) if (re.test(line)) found.push(`${why}: ${line.trim().slice(0, 120)}`);
  return found;
}
