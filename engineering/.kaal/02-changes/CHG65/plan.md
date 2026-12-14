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

One judge, `engineering/13-source/github/scripts/judge-workflows.sh <root>`, reads a repository root and prints one JSON result (`outcome`, `items`, `findings`; exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR, as SHARES defines). It changes no file and judges:

1. **Every existing numbered item has a working check, not a report.** Each of items 1 to 12 (and 13 below) is a static check of the live workflow text, and each has Cases that show it PASS on a conforming workflow and FAIL, naming the item and the file, on a workflow broken in that item alone (TC723). The checks: (1) no matrix name in a row, and a matrix has a fixed-name `always()` aggregate; (2) `identify <cap> impact` writes `decision` with `changed`, `files`, `rows` and a summary; (3) the rows write `result` with `outcome`, `counts`, `failed`, `artifact` and the four outcomes; (4) the result and its summary come from one value; (5) no `continue-on-error` and no `|| true`; (6) `counts: null` only in the HOSTS installed rows that state it unavailable; (7) a runner's exit code is captured and decides; (8) `test:source`, `test:changes` and `test:releases` are what the rows run; (9) the rows of item 9 by their fixed names; (10) the workflow is named `KAAL <name>`; (11) the lane rows, `KAAL_<CAP>_LANES` and the binding; (12) no run of a package by a repository source path. An item the standard has and the judge has no check for stays UNKNOWN, never PASS and never absent (TC697), so a later item cannot go unjudged.
2. **The live tree**, `.github/workflows` and `.github/.kaal/config`, not the source copies: a capability package with no `kaal-<capability>.yml`, or with no `<capability>.conf`, is a FAIL finding naming it; a second workflow for a capability, not owned by Engineering, is a FAIL (TC698).
3. **Ownership, a new item 13 of the standard** (Owner, via the CPO's review): every workflow belongs to a capability (its one `kaal-<capability>.yml`) or explicitly to Engineering, listed in the `workflows` key of `engineering/.kaal/config/engineering.conf`. Engineering owning a supporting workflow or a prototype is legitimate, not an exemption, and an Engineering-owned workflow is not counted against the one-workflow-per-capability rule. Engineering has the duty to prototype and to look actively for the capability that should own a workflow, and to transfer it when one is established; the list is where that stays visible. A demonstrably unowned workflow is FAIL, ownership evidence that cannot be read is UNKNOWN (TC700). The DO adds item 13 to `standard.md` and the `workflows` key to `engineering.conf` (the standard itself is amended there, with its Cases, and nowhere else).
4. **Drift and honesty:** a wired workflow that differs from its source copy is a FAIL finding; existing violations stay FAIL and are listed one by one; an unreadable tree is UNKNOWN. Nothing in the judge tolerates, hides or exempts a violation; a baseline or ratchet is the later step 3 and is not here (TC699).

## Because

A rule that nothing judges is a wish. Judging the live tree is the only way a missing workflow, a missing conf or a drifted copy shows up, and honest verdicts (FAIL stays FAIL, UNKNOWN stays UNKNOWN) are what a later ratchet and a later requirement can stand on. A requirement placed before the violations are corrected would block the very Changes that correct them (Kai), so the judge only reports.

## Test Cases

[TC697](gaps/GAP1-every-item-of-the-standard-is-judged.case.test.ts) verifies [GAP1](gaps/GAP1-every-item-of-the-standard-is-judged.md); [TC698](gaps/GAP2-the-live-tree-has-one-workflow-and-one-conf-per-capability.case.test.ts) verifies [GAP2](gaps/GAP2-the-live-tree-has-one-workflow-and-one-conf-per-capability.md); [TC699](gaps/GAP3-violations-stay-fail-and-missing-evidence-stays-unknown.case.test.ts) verifies [GAP3](gaps/GAP3-violations-stay-fail-and-missing-evidence-stays-unknown.md); [TC700](gaps/GAP4-every-workflow-has-an-owner.case.test.ts) verifies [GAP4](gaps/GAP4-every-workflow-has-an-owner.md); [TC723](gaps/GAP5-every-existing-item-has-a-working-check.case.test.ts) verifies [GAP5](gaps/GAP5-every-existing-item-has-a-working-check.md). Each runs the real script against a small repository root built in a temporary folder (the environment is faked, the judge is real) and reads the printed JSON and the exit code. TC723 judges one conforming workflow and that workflow broken in each item alone, and requires the other items to stay PASS. RED today: the script does not exist (26 tests across the five files; they pass 26 of 26 against a throwaway judge with item 13 appended to the standard, both removed).

## Order

Collector `kaal/engineering/workflow-judge` from main. The DO writes the judge and nothing else. Kai's sequence continues as separate Changes, none started here: WIRE and the CI row that runs the judge and records the baseline (step 2, with Kai's go on each WIRE); the ratchet (step 3, and making any check required is the Owner's separate decision); one Change per capability to remediate (step 4); removal of the transitional allowances (step 5). PACKAGES' release-tag verification can later be wired into the capability workflows on this foundation.

## Out of scope

Any WIRE, any workflow change, the wiring of `kaal-engineering.yml`, a ratchet or baseline file, any ruleset or required-check change, the remediation of a single workflow, and any wording of the standard other than the new item 13. Who owns `kaal-publishing.yml` and the GitHub workflows: the DO lists them as Engineering-owned in the `workflows` key only as a starting point, and the search for a capability that should own them is Engineering's continuing duty, not this Change.

## Amendment 1 - the Test Case number of GAP5, and the Cases that survive the Change

Two corrections, from the CPO's approval of this PLAN ("at DO, verify enduring standing Test Cases survive the Change") and from a check of the numbers.

1. **TC701 is renamed TC723.** TC701 is already TESTS' `REQ19` Case on main; Test Case numbers are shared across the repository and the highest in use on main and every open branch is TC722. GAP5's Case is now [TC723](gaps/GAP5-every-existing-item-has-a-working-check.case.test.ts). Nothing else about it changes.
2. **TC697 to TC700 and TC723 are Change Cases and die with the Change.** What the Change leaves behind are two standing Cases beside the standard, added by the DO (this amendment names them so that the DO does not add a Case unnamed): **TC724**, `engineering/13-source/github/workflows/judge.case.test.ts`, which verifies the standard (STD1, `5e0a19e5-6504-465a-8994-3b9291d03d45`) and holds the judge's behaviour as permanent Cases: every item judged, the live tree and ownership, honest verdicts, and the conforming workflow with each item broken alone (the content of TC697 to TC700 and TC723, with no change-specific wording); and **TC725**, `engineering/13-source/github/workflows/live.case.test.ts`, which runs the judge on the real repository root, on the live `.github/workflows` and `.github/.kaal/config`, and requires PASS. TC725 is RED today and stays RED while the live workflows have violations; that is declared debt, not an exemption, it is not wired, not required and gates nothing, and it turns GREEN only when the remediations of the later steps are done. Neither standing Case contains a tolerance list or a baseline.

The Change Cases stay as they are, so the DO proves the judge against them first; the standing Cases are then added in the same DO, and a final check confirms that after the Change folder is removed TC724 and TC725 remain and TC724 is GREEN.

## Amendment 2 - the judge must be reliable before anyone measures against it (GAP6, TC726)

The CPO's review of the DO (#5171): a false FAIL is a defect of the judge, not workflow debt, and so is a false PASS; the instrument must reliably judge the standard before a ratchet measures against it. The DO as first written has five such defects, shown by [TC726](gaps/GAP6-the-judge-neither-condemns-nor-passes-wrongly.case.test.ts), which verifies [GAP6](gaps/GAP6-the-judge-neither-condemns-nor-passes-wrongly.md) and is RED against it (five of its first eight tests, and the item 11 tests added after the CPO's second review; one test guards a failure reporter that still exits non-zero after `|| true`): item 5 flags every `|| true`, so an optional extraction (`grep ... || true`) is a false FAIL; items 2 and 3 accept their fields in a comment; item 7 accepts an exit-code capture that decides nothing; item 11 accepts lane names and variables without the aggregate reading the lanes; item 13 can PASS while an unowned second workflow is FAIL.

This sharpens the wording of the PLAN, it does not widen it: **item 5** is "no concealed failure": `continue-on-error`, or `|| true` on a verification or runner command, is FAIL; a harmless shell construct (an optional extraction such as `grep ... || true`) is accepted; an `|| true` the judge cannot classify is UNKNOWN. **Items 2 and 3** read the real construction of the decision and of the result with comments removed. **Item 7**: the captured exit code must decide the verdict. **Item 11**: the aggregate row derives its verdict from the binding lanes by calling the one shared helper `derive-verdict.sh` (GAP7, TC727) with the binding variable and the result of every lane; the helper's own Cases fake the lane results and show PASS when the binding lane succeeds whatever an advisory lane does, FAIL when a binding lane fails, UNKNOWN when a binding lane has no evidence or the binding is empty, and ERROR on a malformed call. An aggregate that only echoes the lanes, derives its own verdict, or omits the binding or a lane result is FAIL. The judge only reads: it runs no step of the judged workflow and changes nothing (the CPO's second review: verification must not modify the environment it judges or cause external side effects, wherever it runs). **Item 13** is FAIL whenever an unowned second workflow is (finding `workflow-second`). Where evidence cannot establish compliance the verdict is UNKNOWN.

The conforming workflow of TC723 is updated accordingly (its decision and result are real constructions, and its aggregate reads the lanes); the mutations of TC723 stay one item each. The DO adds the TC726 tests to the standing TC724 as isolated Cases, so they survive the Change. The baseline run on the live workflows, and any ratchet, wait for this correction.

### Amendment 2, addendum: the helper and its standing Case

[TC727](gaps/GAP7-one-tested-helper-derives-the-verdict-of-the-binding-lanes.case.test.ts) verifies [GAP7](gaps/GAP7-one-tested-helper-derives-the-verdict-of-the-binding-lanes.md). The helper is `engineering/13-source/github/scripts/derive-verdict.sh`, source only here (a later WIRE copies it to `.github/scripts` with the first capability workflow that has lanes; no WIRE is requested). TC727 is a Change Case; its tests stand on as the standing **TC728**, `engineering/13-source/github/workflows/derive-verdict.case.test.ts`, which verifies the standard (STD1) and which the DO adds, named here so it is not added unnamed. TC726 is extended with the cases that the aggregate must call the helper with the binding and every lane result and that the judge runs no step of the judged workflow. The earlier design (the judge runs the aggregate's own step in a temporary folder) is withdrawn: a temporary folder, a minimal environment and a time limit are not an isolation boundary.

### Amendment 2, second addendum: the helper's verdict must decide the job (CPO's review of the DO)

An aggregate can call the helper, discard its result and report success. TC726 is extended (nine more checks across three tests) and the judge corrected: a call whose exit status is discarded (`|| true`, `|| echo ...`, a condition that lets the job go on, negation, `set +e` before it) is FAIL; a call whose result is captured into a variable or piped to another command cannot be shown to decide the job and is UNKNOWN, never PASS; a plain call decides the job because the step fails on the helper's non-zero exit (FAIL, UNKNOWN and ERROR all exit non-zero), and commands after it do not mask it. The judge stays read-only. The DO carries the same checks into the standing TC724.
