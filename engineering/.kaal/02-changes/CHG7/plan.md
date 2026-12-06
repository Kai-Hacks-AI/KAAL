---
id: CHG7
guid: f8e5deb3-2cd3-4d08-97c4-1d5f9eaa4bad
---

# PLAN - a stable `hotfixing` branch behind a merge queue (station 00)

## Why

Kai 12-06: development (any branch) enters one stable branch, `hotfixing`, through a merge queue under a stable ruleset, guarded so that only hotfix work comes in; `hotfixing` then enters main through the promoting queue. Today `hotfix/**` heads only meet `10 - integrating` (a review and legacy stage checks), the old HOTFIX promotion is shut down, and no ruleset source exists for station 00 (lane design in PROPOSAL.md, project files). The first hotfixes (BUG1, BUG2) have no entry.

**Ownership (Kai 12-06 10:26).** The hotfix concept (what may enter, what must be protected) belongs to the DETECTS capability; Engineering owns only the specifics of the `00 - hotfixing` ruleset as its consumer, the same split as the tag protection (PACKAGES' concept, Engineering's `50 - publishing`). This Change therefore states no rule about what a hotfix is; it carries the branch name, the queue parameters and the required context names, and takes the concept from DETECTS once it is on main.

## From

No ruleset source for `hotfixing`. No `KAAL tests` check reports on `merge_group`, so a merge queue could never see one, and `verify packages` is the wrong test for a hotfix anyway.

## To

1. A ruleset source `engineering/.kaal/config/rulesets/hotfixing.json` named `00 - hotfixing`: target exactly `refs/heads/hotfixing`; deletion, non_fast_forward, pull_request (1 approval), merge_queue (several entries, each tested with the entries ahead, as in the main design); no bypass. Development from any branch is allowed in, by pull request through the queue; the branch is protected, and what may enter is guarded by the DETECTS concept (a later guard), not by a branch name. Main may move while a hotfix is worked: `hotfixing` takes main in by a flow-down pull request through the same queue, with the merge method MERGE so hotfix commits and flow-downs keep their identity.
2. Isolated testing, the smallest possible, at plan level: `KAAL tests - verify packages` is not required on `hotfixing`. A new workflow source `kaal-tests-hotfix.yml`, job `KAAL tests - hotfix`, runs on `pull_request` into `hotfixing` and on `merge_group` and observes only the Defect's own Cases (those listed in its `known-red.json`) and the Cases that sit in the elements the Defect declares (the unit tests the fix brings), by guid through TESTS. The boundary of a hotfix is its declared scope, not a wider test set: what hotfixing must protect against is a hotfix being used to change everything, and that protection is the scope judgement (`KAAL controls - hotfix`, only the declared elements differ), which CONTROLS supplies later; until then the pull request review and Engineering's interim gate hold the scope.
3. Main may be changed too, to succeed and learn (Kai 12-06 10:30): the `40 - promoting` rules can be adapted in the same sequence. Its specifics are not decided here; a later amendment states them once Kai has chosen main's required list.

The workflow source travels as a solution outside `.github`. Installing it (a `.github` WIRE that travels alone), cutting the `hotfixing` branch and uploading the ruleset (Kai's own go) are separate WIRE steps, in that order: workflow, branch, ruleset. Stray branches of the hotfix thread are deleted by Kai's agent in the same go.

## Amendment (CPO, Owner-authorized, on #4146)

1. **Two entry kinds, told apart by content.** Main flowing down into `hotfixing` is not a hotfix admission. The ruleset source is accompanied by `engineering/.kaal/config/hotfixing-entries.json`, which declares the two kinds: a *hotfix admission* (bound to a Defect, DETECTS' concept) and a *flow-down of main* (no Defect; every element that differs from `hotfixing` equals main's version). The future entry guard reads this declaration, so it admits flow-downs and does not reject them for lacking a Defect. [TC15](gaps/GAP3-flow-down-and-admission-are-not-told-apart.case.test.ts) verifies [GAP3](gaps/GAP3-flow-down-and-admission-are-not-told-apart.md).
2. **Behavior, not only structure.** TC13 and TC14 establish the ruleset's structure and the workflow triggers; they do not show that the isolated verification works. A command `engineering/.kaal/ci/hotfix-verify.mjs <known-red.json> <reports-dir>` judges the Defect's Cases from Observer reports: PASS only when every one is GREEN and succeeded and the report is complete; RED, failed, incomplete or missing is FAIL or UNKNOWN; an unrelated RED Case elsewhere does not matter. [TC16](gaps/GAP4-isolated-hotfix-verification-has-no-behavior.case.test.ts) verifies [GAP4](gaps/GAP4-isolated-hotfix-verification-has-no-behavior.md). The workflow `KAAL tests - hotfix` runs this command.
3. **Evidence before activation.** The ruleset is not uploaded until the DO shows the behavior on a real pull request: a dry run of `KAAL tests - hotfix` on the BUG2 record PR (Defect Case RED, so the check must fail) and on its fix (GREEN, so it must pass), recorded in the DO. No WIRE is authorized by this amendment.

## Because

A required check that cannot report in the queue would hold the first entry forever; a ruleset naming a context nobody produces is the same fault. A hotfix has to be fast, so it is tested on itself and its boundary, not on every touched package. Engineering owns the ruleset specifics and their wiring; the concept and the entry guard itself (`KAAL controls - hotfix`: one Defect, its Case RED to GREEN, only declared elements differ) is a later Change, and until it exists the pull request review is the guard.

## Cases

[TC13](gaps/GAP1-no-hotfixing-ruleset-source.case.test.ts) verifies [GAP1](gaps/GAP1-no-hotfixing-ruleset-source.md); [TC14](gaps/GAP2-required-check-cannot-report-in-the-queue.case.test.ts) verifies [GAP2](gaps/GAP2-required-check-cannot-report-in-the-queue.md). TC13 to TC16 are RED today.

## Out of scope

The entry guard, the hotfix gate and its Defect format (DETECTS and the hotfix thread), how a hotfix lands on main from `hotfixing` (Promoting), the route by which the BUG1 and BUG2 records reach main, and any live ruleset change.
