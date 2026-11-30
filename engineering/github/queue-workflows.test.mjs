// engineering/T137 to T142: static Cases for the workflows that let Branching and the review check work under a
// merge queue (B1 F1b and F2, plan of 7 November 2026). Run by hand; no suite or lane names this file:
//
//   node --test engineering/github/queue-workflows.test.mjs
//
// These Cases are static and predicate-level. They do not show GitHub's queue behaviour. The live proof is the trial on
// main, above all Case 6: a ledger-bearing promotion admitted to the queue on the pull request head's success must FAIL
// the merge group's own `Change Isolation (review)` run and must not merge. Do not edit a Case to make it pass.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WF = join(ROOT, ".github", "workflows");
const wf = (name) => readFileSync(join(WF, name), "utf8");
const strip = (t) => t.split("\n").filter((l) => !/^\s*#/.test(l)).join("\n");
const SYNC = strip(wf("lineage-synchronization.yml"));
const GROUP = strip(wf("merge-group.yml"));
const REVIEW = strip(wf("merge-group-review.yml"));
// The text of one job: from its own header line up to (not including) the next job header, or the end. Fails if the job is absent.
const block = (text, id) => {
  const header = `\n  ${id}:\n`;
  const start = text.indexOf(header);
  assert.ok(start >= 0, `job ${id} exists`);
  const rest = text.slice(start + header.length);
  const next = rest.search(/\n  [a-z][a-z-]*:\n/);
  const body = next < 0 ? rest : rest.slice(0, next);
  assert.ok(!/\n  [a-z][a-z-]*:\n/.test(body), `job ${id} holds no other job header`);
  return `${id}:\n${body}`;
};

test("engineering/T137 helper: block() returns exactly the requested job", () => {
  assert.match(block(GROUP, "branching"), /^branching:\n    name: Branching\n/, "starts at the requested job");
  assert.doesNotMatch(block(GROUP, "branching"), /name: Change Isolation|promotion-source:/, "contains neither neighbour");
  assert.match(block(GROUP, "promotion-source"), /^promotion-source:\n/, "the last job is returned too");
  assert.match(block(SYNC, "lineage-synchronization"), /^lineage-synchronization:\n/, "the pull request job");
  assert.throws(() => block(GROUP, "no-such-job"), /exists/, "an absent job fails");
});

test("engineering/T137 F1b: both Branching jobs read the base branch's rules before judging, only for the default branch, and fail closed", () => {
  for (const [label, t] of [["pull request", block(SYNC, "lineage-synchronization")], ["merge group", block(GROUP, "branching")]]) {
    assert.match(t, /gh api "repos\/\$GITHUB_REPOSITORY\/rules\/branches\/\$\{?BASE(_REF)?\}?"/, `${label}: reads rules/branches/<base>`);
    assert.match(t, /KAAL_RULES=\$RUNNER_TEMP\/rules\.json" >> "\$GITHUB_ENV"/, `${label}: exports KAAL_RULES`);
    assert.match(t, /cannot be read"; exit 2/, `${label}: an unreadable response fails the job (exit 2)`);
    assert.ok(t.indexOf("rules/branches") < t.indexOf("--check Branching"), `${label}: the rules are read before Branching judges`);
  }
  assert.match(block(SYNC, "lineage-synchronization"), /if: github\.event\.pull_request\.base\.ref == github\.event\.repository\.default_branch/, "pull request path: only for the default branch");
  assert.match(block(GROUP, "branching"), /if \[ "\$BASE" = "\$KAAL_DEFAULT" \]/, "merge group path: only for the default branch");
  assert.doesNotMatch(SYNC + GROUP, /\|\|\s*true|continue-on-error/, "no read failure is swallowed");
});

test("engineering/T138 F1b: reading the rules adds no permission and takes nothing from the candidate", () => {
  assert.match(block(SYNC, "lineage-synchronization"), /permissions:\n      contents: read\n    steps:/, "pull request Branching job holds contents: read only");
  assert.match(block(GROUP, "branching"), /permissions:\n      contents: read\n      pull-requests: read\n    steps:/, "group Branching job keeps its two read permissions");
  assert.doesNotMatch(SYNC + GROUP, /(contents|pull-requests|checks|statuses|actions|id-token): write/, "no write permission anywhere");
  assert.match(SYNC, /ref: \$\{\{ github\.event\.repository\.default_branch \}\}/, "the checkout is still the default branch");
});

test("engineering/T141 F2: the merge group review workflow keeps its kind: merge_group only, own read-only token, judges", () => {
  assert.match(REVIEW, /^on:\n  merge_group:\n    types: \[checks_requested\]\n/m, "triggers only on merge_group");
  assert.doesNotMatch(REVIEW, /pull_request/, "no pull request trigger");
  assert.match(REVIEW, /\n    name: Change Isolation \(review\)\n/, "same context name");
  assert.doesNotMatch(REVIEW, /\n\s+if:/, "no step is skipped");
  assert.match(REVIEW, /\n    permissions:\n      contents: read\n      pull-requests: read\n      checks: read\n    steps:/, "exactly the three read permissions, as approved, and nothing added");
  assert.match(REVIEW, /attest\.mjs/, "it still derives the attestation");
  assert.match(REVIEW, /--check Change-Isolation/, "it still judges the group");
});
