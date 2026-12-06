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
2. Isolated testing, the smallest possible, at plan level: `verify packages` (workflow `KAAL tests`) is not required on `hotfixing`. A new workflow source `kaal-tests-hotfix.yml`, job `verify hotfix` (workflow `KAAL tests`), runs on `pull_request` into `hotfixing` and on `merge_group` and observes only the Defect's own Cases (found by `verifies: [<Defect guid>]` in the Defect folder, see Amendment 2; the known-red list is not the selector) and the Cases that sit in the elements the Defect declares (the unit tests the fix brings), by guid through TESTS. The boundary of a hotfix is its declared scope, not a wider test set: what hotfixing must protect against is a hotfix being used to change everything, and that protection is the scope judgement (`check hotfix` (workflow `KAAL controls`), only the declared elements differ), which CONTROLS supplies later; until then the pull request review and Engineering's interim gate hold the scope.
3. Main may be changed too, to succeed and learn (Kai 12-06 10:30): the `40 - promoting` rules can be adapted in the same sequence. Its specifics are not decided here; a later amendment states them once Kai has chosen main's required list.

The workflow source travels as a solution outside `.github`. Installing it (a `.github` WIRE that travels alone), cutting the `hotfixing` branch and uploading the ruleset (Kai's own go) are separate WIRE steps, in that order: workflow, branch, ruleset. Stray branches of the hotfix thread are deleted by Kai's agent in the same go.

## Amendment (CPO, Owner-authorized, on #4146)

1. **Two entry kinds, told apart by content.** Main flowing down into `hotfixing` is not a hotfix admission. The ruleset source is accompanied by `engineering/.kaal/config/hotfixing-entries.json`, which declares the two kinds: a *hotfix admission* (bound to a Defect, DETECTS' concept) and a *flow-down of main* (no Defect; every element that differs from `hotfixing` equals main's version). The future entry guard reads this declaration, so it admits flow-downs and does not reject them for lacking a Defect. [TC15](gaps/GAP3-flow-down-and-admission-are-not-told-apart.case.test.ts) verifies [GAP3](gaps/GAP3-flow-down-and-admission-are-not-told-apart.md).
2. **Behavior, not only structure.** TC13 and TC14 establish the ruleset's structure and the workflow triggers; they do not show that the isolated verification works. A command `engineering/.kaal/ci/hotfix-verify.mjs <defect-folder> <reports-dir>` (first written as `<known-red.json> <reports-dir>`, superseded by Amendment 2: the Cases are found by `verifies` in the Defect folder) judges the Defect's Cases from Observer reports: PASS only when every one is GREEN and succeeded and the report is complete; RED, failed, incomplete or missing is FAIL or UNKNOWN; an unrelated RED Case elsewhere does not matter. [TC16](gaps/GAP4-isolated-hotfix-verification-has-no-behavior.case.test.ts) verifies [GAP4](gaps/GAP4-isolated-hotfix-verification-has-no-behavior.md). The workflow `verify hotfix` (workflow `KAAL tests`) runs this command.
3. **Evidence before activation.** The ruleset is not uploaded until the DO shows the behavior on a real pull request. *Superseded by amendment 2 below:* the dry run is on the one hotfix pull request of BUG2 (Defect record, Case and fix in two commits), where the same Case must be RED on the fix-less state and GREEN on the head, and likewise for BUG1. The earlier idea of a separate record pull request that must fail and a separate fix pull request that must pass no longer applies. No WIRE is authorized by this amendment.

## Amendment 2 (Owner, 12-06 14:08): the Defect, its Case and the fix travel in one pull request

The Defect and its Test Case(s) travel in the development pull request into `hotfixing`, together with the fix, limited to hotfix work only, the smallest path to close. The pull request carries two commits (Owner, 12-06 14:09): the first establishes the fact (the Defect record and its Case, RED), the second solves it (the fix, GREEN). The check does not read the commits, because nothing is judged from Git facts: it builds the fix-less state from content, which equals the first commit when the two-commit shape is kept and also catches extras that the first commit sneaked in. The hotfix admission is therefore judged on that one pull request:

1. the Defect record and its Case are new in it, and the Case is GREEN on the head (TC16, as before);
2. the Case is RED on the fix-less state, the head with every element outside the Defect record restored to the base, so a Case that never failed does not pass ([TC18](gaps/GAP5-hotfix-does-not-prove-its-case-red-without-the-fix.case.test.ts), [TC19](gaps/GAP5-hotfix-fix-less-state.case.test.ts) verify [GAP5](gaps/GAP5-hotfix-does-not-prove-its-case-red-without-the-fix.md));
3. only the elements the Defect declares differ: the scope judgement stays `check hotfix` (workflow `KAAL controls`), later, and the pull request review until then.

**Where the Case sits and what stays the same.** The verifying Case sits in the Defect folder beside the record (`15-defects/BUG<n>/`), tied to the Defect by `verifies: [<Defect guid>]`. It is part of the record, so it is the same Case in both observations: the fix-less state and the head hold it with the same guid and byte-identical content. A Case outside the Defect folder that the fix changes (BUG1's `hosting/T174`) is a different Case; it is declared by the record, restored in the fix-less state, and never the verifying Case. If the verifying Case would differ between the two observations, or is missing, the check fails: a Case that changed between RED and GREEN proves nothing.

**Naming (Owner; the verb scheme of [CHG9](../CHG9/plan.md) supersedes the earlier prefix rule).** A check is named for the capability that executes. `verify hotfix` (workflow `KAAL tests`) executes `kaal-tests`: it observes the Defect's Cases by guid on the fix-less state and on the head and publishes the Observer reports; it judges nothing. The judgement over those reports is executed by Engineering's own script, so its check is `compose hotfix` (workflow `KAAL engineers`), a separate job, in its own workflow source `kaal-engineers-hotfix.yml` (each workflow source names one family), that runs `hotfix-entry.mjs` and `hotfix-verify.mjs` over the reports (and treats a missing or failed observation as UNKNOWN, never as skipped-so-green). The ruleset requires both job names, `verify hotfix` and `compose hotfix`; both workflows trigger on `merge_group`. When CONTROLS supplies `check hotfix` (workflow `KAAL controls`), it replaces the Engineering judgement by a later amendment. The selection that precedes the observation (which Cases, from the Defect folder, and the fix-less state) is Engineering's preparation inside the observing job, as the affected-package selection is for `verify packages`.

**Command contract.** `ci/hotfix-verify.mjs <defect-folder> <reports-dir> [--expect red]` finds the Defect's Cases by `verifies: [<Defect guid>]` in the Defect folder and judges their reports; it does not read the known-red list, which is empty on the head. TC16 and TC18 use this contract.

Two commands: `ci/hotfix-fixless.mjs <repo> <base-sha>` builds the fix-less state from content, keeps the Defect folder as it is on the head, prints each verifying Case with its guid, path and sha256 taken before and after the restore, and exits non-zero unless they are identical, and `ci/hotfix-verify.mjs <defect-folder> <reports-dir> --expect red` judges that the Cases are RED and executed. The observing job observes on the fix-less state and on the head; the judging job requires RED on the fix-less state and GREEN on the head. The Defect's Cases are found as DETECTS defines them, by `verifies: [<Defect guid>]` in the Case frontmatter beside the Defect record, not through the known-red list: on the head that list is empty (the entry is removed with the fix, which is part of closure), and the fix-less state keeps the record as it is on the head. Main flowing down stays the second entry kind and needs no Defect. TC18 and TC19 are RED today. No WIRE is authorized by this amendment.

## Because

A required check that cannot report in the queue would hold the first entry forever; a ruleset naming a context nobody produces is the same fault. A hotfix has to be fast, so it is tested on itself and its boundary, not on every touched package. Engineering owns the ruleset specifics and their wiring; the concept and the entry guard itself (`check hotfix` (workflow `KAAL controls`): one Defect, its Case RED to GREEN, only declared elements differ) is a later Change, and until it exists the pull request review is the guard.

## Cases

[TC13](gaps/GAP1-no-hotfixing-ruleset-source.case.test.ts) verifies [GAP1](gaps/GAP1-no-hotfixing-ruleset-source.md); [TC14](gaps/GAP2-required-check-cannot-report-in-the-queue.case.test.ts) verifies [GAP2](gaps/GAP2-required-check-cannot-report-in-the-queue.md). TC13 to TC16, TC18 and TC19 are RED today.

## Out of scope

The entry guard, the hotfix gate and its Defect format (DETECTS and the hotfix thread), how a hotfix lands on main from `hotfixing` (Promoting), the route by which the BUG1 and BUG2 records reach main, and any live ruleset change.
