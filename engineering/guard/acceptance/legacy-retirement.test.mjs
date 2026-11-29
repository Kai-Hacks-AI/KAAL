// guard/T1848, planned in guard/C213 and amended after the CPO's hold on its DO: KAAL's own Guard Cases (guard/T32, guard/T34,
// guard/T35) judge a check by its declared identity and successor, not by an installed legacy workflow file. Nothing here
// manufactures evidence: the successors are the files installed on main, and an identity a successor does not carry fails.
//  - a swap WIRE that has landed (SWAPPED) preserves the identity in its successor: with its legacy file removed, the Cases pass;
//  - the same tree with the identity lines taken out of the successor fails with `lost:`, and so does a swap whose WIRE has not
//    landed (its successor carries no identity yet), so the retirement of its legacy file is refused until it does;
//  - with the legacy workflow and its successor both missing, the Cases fail, never skip.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../..");
const FIXTURE = JSON.parse(readFileSync(join(HERE, "fixtures", "check-identities.json"), "utf8"));
import { landed } from "./landed.mjs";
const installed = (f) => (existsSync(join(REPO, ".github", "workflows", f)) ? readFileSync(join(REPO, ".github", "workflows", f), "utf8") : null);
// A swap has landed on the evidence of its WIRE (landed.mjs), read from the installed files: a swap WIRE needs no edit here, and a
// sync of main cannot turn this file red. The rest are refused, and identity coverage alone does not make one landed.
const ALL = Object.keys(FIXTURE.successors ?? {});
const SWAPPED = ALL.filter((w) => landed({ legacy: installed(w), successor: installed(FIXTURE.successors[w]), identity: FIXTURE.workflows[w] }).landed);
// Only a successor that lacks the identity is refused with `lost:`; a swap in between (identity present, legacy not yet marked) is
// neither landed nor judged here.
const PENDING = ALL.filter((w) => landed({ legacy: installed(w), successor: installed(FIXTURE.successors[w]), identity: FIXTURE.workflows[w] }).reason === "identity-missing");

/** A copy of what the three Cases read, with a legacy workflow removed as its retirement removes it. */
function without(legacy, mutate) {
  const root = mkdtempSync(join(tmpdir(), "guard-t1848-"));
  cpSync(join(REPO, ".github", "workflows"), join(root, ".github", "workflows"), { recursive: true });
  cpSync(join(REPO, ".kaal", "config", "guard"), join(root, ".kaal", "config", "guard"), { recursive: true });
  cpSync(HERE, join(root, "engineering", "guard", "acceptance"), { recursive: true });
  rmSync(join(root, ".github", "workflows", legacy), { force: true }); // already absent once its retirement has landed
  mutate?.(root);
  return root;
}

function cases(root) {
  const test = join(root, "engineering", "guard", "acceptance", "kaal.test.mjs");
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== "NODE_TEST_CONTEXT"));
  const run = spawnSync(process.execPath, ["--test", "--test-name-pattern", "guard/T3[245]", test], { encoding: "utf8", env });
  return { status: run.status, out: run.stdout + run.stderr };
}

const check = (root, expect) => {
  try {
    return expect(cases(root));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

describe("guard/N7, guard/A11: KAAL's Cases do not depend on an installed legacy workflow", () => {
  it("guard/T1848 [guard/N7]: at least one swap has landed, so the positive and negative Cases below are not vacuous", () => {
    assert.ok(SWAPPED.length > 0, "no successor carries its legacy identity");
  });

  for (const legacy of SWAPPED) {
    it(`guard/T1848 [guard/N7, guard/A11]: with ${legacy} retired, its landed successor carries the identity and the Cases pass`, () => {
      check(without(legacy), (r) => assert.equal(r.status, 0, r.out.split("\n").filter((l) => /not ok|lost|ENOENT|neither/.test(l)).slice(0, 4).join(" | ")));
    });

    it(`guard/T1848 [guard/N7]: with ${legacy} retired and its successor lacking the identity, the Cases fail with lost`, () => {
      const root = without(legacy, (r) => {
        const file = join(r, ".github", "workflows", FIXTURE.successors[legacy]);
        const identity = new Set(FIXTURE.workflows[legacy]);
        writeFileSync(file, readFileSync(file, "utf8").split(/\r?\n/).filter((l) => !identity.has(l.trim())).join("\n"));
      });
      check(root, (r) => {
        assert.notEqual(r.status, 0);
        assert.match(r.out, /lost:/);
      });
    });

    it(`guard/T1848 [guard/N7]: with ${legacy} and its successor both missing, the Cases fail, never skip`, () => {
      const root = without(legacy, (r) => rmSync(join(r, ".github", "workflows", FIXTURE.successors[legacy])));
      check(root, (r) => {
        assert.notEqual(r.status, 0);
        assert.match(r.out, /neither itself nor as its declared successor|installed neither/);
      });
    });
  }

  for (const legacy of PENDING) {
    it(`guard/T1848 [guard/N7]: ${legacy} cannot retire before its swap WIRE has installed the identity in its successor`, () => {
      check(without(legacy), (r) => {
        assert.notEqual(r.status, 0);
        assert.match(r.out, /lost:/);
      });
    });
  }
});
