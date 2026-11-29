// guard/T1848, planned in guard/C213 and RED until its DO: KAAL's own Guard Cases (guard/T32, guard/T34, guard/T35) judge a
// check by its declared identity and successor, not by an installed legacy workflow file. When a swap WIRE removes a legacy
// workflow, the Cases keep passing, and the retired job is named, so the skip cannot hide a later removal.
import assert from "node:assert/strict";
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { describe, it } from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../..");
const FIXTURE = JSON.parse(readFileSync(join(HERE, "fixtures", "check-identities.json"), "utf8"));

/**
 * A copy of what the three Cases read, with one legacy workflow removed as its swap WIRE removes it. The successor then
 * carries the identity lines the legacy file carried (its aggregator job), as the swap installs them, unless `bare`.
 */
function swapped(legacy, { bare = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), "guard-t1848-"));
  cpSync(join(REPO, ".github", "workflows"), join(root, ".github", "workflows"), { recursive: true });
  cpSync(join(REPO, ".kaal", "config", "guard"), join(root, ".kaal", "config", "guard"), { recursive: true });
  cpSync(join(HERE), join(root, "engineering", "guard", "acceptance"), { recursive: true });
  rmSync(join(root, ".github", "workflows", legacy));
  const successor = join(root, ".github", "workflows", FIXTURE.successors[legacy]);
  if (!bare) {
    const have = readFileSync(successor, "utf8");
    const missing = FIXTURE.workflows[legacy].filter((l) => !have.split(/\r?\n/).some((x) => x.trim() === l));
    if (missing.length) appendFileSync(successor, `\n# the swap's aggregator job carries the identity\n${missing.map((l) => `    ${l}`).join("\n")}\n`);
  }
  return root;
}

function cases(root) {
  const test = join(root, "engineering", "guard", "acceptance", "kaal.test.mjs");
  return spawnSync(process.execPath, ["--test", "--test-name-pattern", "guard/T3[245] ", test], { encoding: "utf8", env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== "NODE_TEST_CONTEXT")) });
}

describe("guard/N7 [guard/I4], guard/A11: KAAL's Cases do not depend on an installed legacy workflow", () => {
  it("guard/T1848 [guard/N7]: with a legacy workflow and its successor both missing, the Cases fail, never skip", () => {
    const legacy = "promotion-source.yml";
    const root = swapped(legacy);
    try {
      rmSync(join(root, ".github", "workflows", FIXTURE.successors[legacy]));
      assert.notEqual(cases(root).status, 0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  for (const legacy of Object.keys(FIXTURE.successors ?? {})) {
    it(`guard/T1848 [guard/N7, guard/A11]: with ${legacy} removed by its swap, guard/T32, guard/T34 and guard/T35 still pass`, () => {
      assert.ok(existsSync(join(REPO, ".github", "workflows", FIXTURE.successors[legacy])), `${legacy}'s successor ${FIXTURE.successors[legacy]} is not installed`);
      const root = swapped(legacy);
      try {
        const run = cases(root);
        assert.equal(run.status, 0, `${legacy} retired: ${run.stdout.split("\n").filter((l) => /not ok|lost|ENOENT|no such/.test(l)).slice(0, 4).join(" | ")}`);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    });
  }
});
