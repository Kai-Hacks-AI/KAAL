// engineering/T158 to T161: static Cases for the activation of deferred attestation (B1, plan of 7 November 2026, window 3
// runbook approved by the CPO). Run by hand; no suite or lane names this file:
//
//   node --test engineering/github/activation.test.mjs
//
// Deferred attestation lets the PR-level `Change Isolation` job and the merge group's `Change Isolation` job admit a
// ledger-bearing promotion without its attestation, because `Change Isolation (review)` judges the attestation at merge
// time, on the queued group. The activation is one flag, KAAL_ATTESTATION=deferred, in exactly those two judging steps.
// It must never reach the review workflows (that would defeat Case 6) and must never be a value a candidate can influence.
//
// These Cases are RED on a tree where deferred is not active (strict R1 and R2) and GREEN once the activation lands. They are
// static: they do not show GitHub's queue behaviour. The live proof is the trial, above all Case 6: an unattested ledger-bearing
// promotion admitted by deferred R1 must FAIL `Change Isolation (review)` on its group and must not merge.
// KAAL_ROOT=<dir> points the Cases at another checkout. Do not edit a Case to make it pass.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = process.env.KAAL_ROOT ? resolve(process.env.KAAL_ROOT) : resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WF = join(ROOT, ".github", "workflows");
const names = readdirSync(WF).filter((f) => f.endsWith(".yml")).sort();
const wf = (name) => readFileSync(join(WF, name), "utf8");
const strip = (t) => t.split("\n").filter((l) => !/^\s*#/.test(l)).join("\n");

// One job: from its own header line up to the next job header (or the end).
const job = (text, id) => {
  const header = `\n  ${id}:\n`;
  const start = text.indexOf(header);
  assert.ok(start >= 0, `job ${id} exists`);
  const rest = text.slice(start + header.length);
  const next = rest.search(/\n  [a-z][a-z-]*:\n/);
  return next < 0 ? rest : rest.slice(0, next);
};
// One step of a job, by its name: from its `- name:` line up to the next step (or the end of the job).
const step = (jobText, name) => {
  const start = jobText.indexOf(`      - name: ${name}\n`);
  assert.ok(start >= 0, `step "${name}" exists`);
  const rest = jobText.slice(start + 8);
  const next = rest.search(/\n      - /);
  return jobText.slice(start, start + 8 + (next < 0 ? rest.length : next));
};


test("engineering/T160 B1 activation (live half): the merge group's review stays strict, never deferred, and still judges with the attestation it read", () => {
  // The first half of this Case (which workflows name the flag) read change-isolation.yml and merge-group.yml's Change Isolation job, retired by WIRE #3329.
  const t = strip(wf("merge-group-review.yml"));
  assert.doesNotMatch(t, /deferred|KAAL_ATTESTATION/, "merge-group-review.yml: never deferred");
  assert.match(t, /export KAAL_ATTESTED="\$ATTESTED"/, "merge-group-review.yml: still judges with the attestation it read");
});

test("engineering/T161 B1 activation (precondition): the judging script honours the flag only when no attestation is supplied", () => {
  const sh = readFileSync(join(ROOT, "engineering", "github", "change-isolation.sh"), "utf8");
  assert.match(sh, /elif \[ "\$KAAL_ATTESTATION" = deferred \]; then/, "the script reads the flag, and only the exact value 'deferred'");
  assert.match(sh, /--attestation deferred/, "and passes the checker's deferred mode");
  const attested = sh.indexOf('if [ -n "$KAAL_ATTESTED" ]');
  assert.ok(attested >= 0 && attested < sh.indexOf('elif [ "$KAAL_ATTESTATION" = deferred ]'), "an explicit attestation is tried first and wins");
});
