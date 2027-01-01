// scripts/check-release.mjs: a page that names an unpublished command stops the deploy, and the same page passes after the release.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { newerThanRelease, releasedVersion } from "../scripts/check-release.mjs";

test("the install page names one released version", () => {
  assert.match(releasedVersion(), /^\d+\.\d+\.\d+$/);
});

test("a command that is newer than the release is found, and it passes when the release has it", () => {
  const docs = mkdtempSync(join(tmpdir(), "release-"));
  try {
    mkdirSync(join(docs, "agents"));
    writeFileSync(join(docs, "agents/install.md"), "Both give version 0.2.5, with the same programs.");
    writeFileSync(join(docs, "agents/quickstart.md"), "npx -y @geometer/cli demo\n");
    assert.equal(releasedVersion(docs), "0.2.5");
    assert.deepEqual(newerThanRelease(docs), []);

    writeFileSync(join(docs, "agents/quickstart.md"), "npx -y @geometer/cli challenge double-refund\n");
    writeFileSync(join(docs, "agents/cli.md"), "geo ci --affected\n");
    assert.deepEqual(newerThanRelease(docs), [
      'agents/cli.md names "--affected", which comes with geo 0.2.6',
      'agents/quickstart.md names "@geometer/cli challenge", which comes with geo 0.2.6',
    ]);
    for (const version of ["0.2.6", "0.2.10", "1.0.0"]) assert.deepEqual(newerThanRelease(docs, version), [], version);
  } finally {
    rmSync(docs, { recursive: true, force: true });
  }
});
