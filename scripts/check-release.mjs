#!/usr/bin/env node
// Stops a deploy of pages that name a command which is not published yet.
// The pages are often ready before the release. A reader who copies such a command gets only an error, so the workflow runs this check before the
// upload. `npm run check` does not run it, because on a computer the pages may be ahead of the release.
// The released version is the one that the install page names ("Both give version …"). Change that page after the release, and this check lets
// the pages out.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = fileURLToPath(new URL("../src/content/docs", import.meta.url));

/** Commands and options of geo, with the first version that has them. Remove a row when the install page names that version or a newer one. */
const SINCE = [
  [/(?:@geometer\/cli|\bgeo) (?:challenge|skill|map|effects)\b/, "0.2.6"],
  [/--(?:baseline-cmd|affected)\b/, "0.2.6"],
];

const older = (a, b) => a.localeCompare(b, "en", { numeric: true }) < 0;

/** The version that the install page tells a reader to expect. */
export function releasedVersion(docs = DOCS) {
  const found = /Both give version (\d+\.\d+\.\d+)/.exec(readFileSync(join(docs, "agents/install.md"), "utf8"));
  if (!found) throw new Error('agents/install.md no longer says "Both give version …". Change scripts/check-release.mjs to read the new sentence.');
  return found[1];
}

/** One line for each page that names a command newer than `version`. */
export function newerThanRelease(docs = DOCS, version = releasedVersion(docs)) {
  const needed = SINCE.filter(([, since]) => older(version, since));
  const found = [];
  for (const name of readdirSync(docs, { recursive: true }).filter((file) => /\.mdx?$/.test(file)).sort()) {
    const text = readFileSync(join(docs, name), "utf8");
    for (const [command, since] of needed) {
      const hit = command.exec(text);
      if (hit) found.push(`${name} names "${hit[0]}", which comes with geo ${since}`);
    }
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const version = releasedVersion();
  const found = newerThanRelease(DOCS, version);
  if (found.length > 0) {
    console.error(`The install page names geo ${version}, but these pages need a newer one. Publish it, then change the version on the install page:`);
    for (const line of found) console.error(`  ${line}`);
    process.exit(1);
  }
  console.log(`Every command on the pages is in geo ${version}.`);
}
