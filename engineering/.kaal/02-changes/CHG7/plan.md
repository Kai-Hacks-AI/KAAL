---
id: CHG7
guid: f8e5deb3-2cd3-4d08-97c4-1d5f9eaa4bad
---

# PLAN - a stable `hotfixing` branch behind a merge queue (station 00)

## Why

Kai 12-06: development (any branch) enters one stable branch, `hotfixing`, through a merge queue under a stable ruleset, guarded so that only hotfix work comes in; `hotfixing` then enters main through the promoting queue. Today `hotfix/**` heads only meet `10 - integrating` (a review and legacy stage checks), the old HOTFIX promotion is shut down, and no ruleset source exists for station 00 (lane design in PROPOSAL.md, project files). The first hotfixes (BUG1, BUG2) have no entry.

**Ownership (Kai 12-06 10:26).** The hotfix concept (what may enter, what must be protected) belongs to the DETECTS capability; Engineering owns only the specifics of the `00 - hotfixing` ruleset as its consumer, the same split as the tag protection (PACKAGES' concept, Engineering's `50 - publishing`). This Change therefore states no rule about what a hotfix is; it carries the branch name, the queue parameters and the required context names, and takes the concept from DETECTS once it is on main.

## From

No ruleset source for `hotfixing`. `KAAL tests - verify packages` reports only on `pull_request`, so a merge queue could never see it.

## To

1. A ruleset source `engineering/.kaal/config/rulesets/hotfixing.json` named `00 - hotfixing`: target exactly `refs/heads/hotfixing`; deletion, non_fast_forward, pull_request (1 approval), merge_queue (one entry at a time); no bypass; required checks only from the four `KAAL` prefixes. It starts from the hotfix thread's prepared draft.
2. The source of `kaal-tests.yml` also triggers on `merge_group` and uses the merge group's base when it runs there, so the queue can require it.

Both travel as solutions. Installing the workflow (a `.github` WIRE that travels alone), cutting the `hotfixing` branch and uploading the ruleset (Kai's own go) are separate WIRE steps, in that order: workflow, branch, ruleset.

## Because

A required check that cannot report in the queue would hold the first entry forever; a ruleset naming a context nobody produces is the same fault. Engineering owns the ruleset specifics and their wiring; the concept and the entry guard itself (`KAAL controls - hotfix`: one Defect, its Case RED to GREEN, only declared elements differ) is a later Change, and until it exists the pull request review is the guard.

## Cases

[TC13](gaps/GAP1-no-hotfixing-ruleset-source.case.test.ts) verifies [GAP1](gaps/GAP1-no-hotfixing-ruleset-source.md); [TC14](gaps/GAP2-required-check-cannot-report-in-the-queue.case.test.ts) verifies [GAP2](gaps/GAP2-required-check-cannot-report-in-the-queue.md). Both are RED today.

## Out of scope

The entry guard, the hotfix gate and its Defect format (DETECTS and the hotfix thread), how a hotfix lands on main from `hotfixing` (Promoting), the route by which the BUG1 and BUG2 records reach main, and any live ruleset change.
