---
id: CHG65
guid: 7adc8c64-508d-4db8-91ea-9817bb15edb8
---

# PLAN - standing Cases judge every rule of the workflow standard against the live workflows

## Why

Kai (2026-12-14): each capability should have one workflow, every rule of the standard should be verified, and Engineering should run that verification in CI. Read on main, none of the three holds, and it is one systemic gap, not eleven workflow problems:

- Only some capabilities have a wired workflow (guides, hosts and releases; tests exists only as source), and no per-capability impact conf exists.
- Of the standard's twelve items, only items 2 to 5, 6 (HOSTS only), 10 and 12 have a standing Case. Items 1, 7, 8, 9 and 11 have none that judges a workflow, and items 9 and 11 are checked only by Change Cases that die with their Change.
- The standing Cases read the source copies under `engineering/13-source/github/workflows`, never `.github/workflows`, so a workflow that drifted from its source, or a capability with no workflow at all, is not seen.
- `kaal-engineering.yml` (which would run them) is source only. `kaal-hosts.yml` shows the consequence: it is in the pre-CHG33 shape and nothing says so.

Kai (2026-12-14) also separates introducing a control from enforcing it. This Change is step 1 of his sequence: the judgement exists and is honest. It is not a gate.

## From

No single judgement answers whether the live workflows follow the standard. The standing Cases judge only some items, only on source copies, and say nothing of a missing workflow or conf.

## To

One judge, `engineering/13-source/github/scripts/judge-workflows.sh <root>`, reads a repository root and prints one JSON result (`outcome`, `items`, `findings`; exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR, as SHARES defines). It judges:

1. every numbered item of `standard.md` of that root: `items` holds one entry per item, and an item with no check is UNKNOWN, never PASS and never absent, so a new item in the standard cannot go unjudged;
2. the live tree, `.github/workflows` and `.github/.kaal/config`, not the source copies: a capability package under `packages/` with no `kaal-<capability>.yml`, or with no `<capability>.conf`, is a FAIL finding naming it; a second workflow for one capability is a FAIL; a workflow that is not any capability's (for example `kaal-publishing.yml`) is UNKNOWN, named, because the standard says nothing of it yet;
3. drift: a wired workflow that differs from its source copy is a FAIL finding.

Existing violations stay FAIL and are listed one by one. Missing or unreadable evidence is UNKNOWN. Nothing in the judge tolerates, hides or exempts a violation; a baseline or ratchet is the later step 3 and is not here. The judge changes no file.

## Because

A rule that nothing judges is a wish. Judging the live tree is the only way a missing workflow, a missing conf or a drifted copy shows up, and honest verdicts (FAIL stays FAIL, UNKNOWN stays UNKNOWN) are what a later ratchet and a later requirement can stand on. A requirement placed before the violations are corrected would block the very Changes that correct them (Kai), so the judge only reports.

## Test Cases

[TC697](gaps/GAP1-every-item-of-the-standard-is-judged.case.test.ts) verifies [GAP1](gaps/GAP1-every-item-of-the-standard-is-judged.md); [TC698](gaps/GAP2-the-live-tree-has-one-workflow-and-one-conf-per-capability.case.test.ts) verifies [GAP2](gaps/GAP2-the-live-tree-has-one-workflow-and-one-conf-per-capability.md); [TC699](gaps/GAP3-violations-stay-fail-and-missing-evidence-stays-unknown.case.test.ts) verifies [GAP3](gaps/GAP3-violations-stay-fail-and-missing-evidence-stays-unknown.md). Each runs the real script against a small repository root built in a temporary folder (the environment is faked, the judge is real) and reads the printed JSON and the exit code. RED today: the script does not exist.

## Order

Collector `kaal/engineering/workflow-judge` from main. The DO writes the judge and nothing else. Kai's sequence continues as separate Changes, none started here: WIRE and the CI row that runs the judge and records the baseline (step 2, with Kai's go on each WIRE); the ratchet (step 3, and making any check required is the Owner's separate decision); one Change per capability to remediate (step 4); removal of the transitional allowances (step 5). PACKAGES' release-tag verification can later be wired into the capability workflows on this foundation.

## Out of scope

Any WIRE, any workflow change, the wiring of `kaal-engineering.yml`, a ratchet or baseline file, any ruleset or required-check change, the remediation of a single workflow, and the standard's own wording. Whether `kaal-publishing.yml` and the GitHub workflows belong to a capability is left to the standard; the judge reports them as UNKNOWN until it says.
