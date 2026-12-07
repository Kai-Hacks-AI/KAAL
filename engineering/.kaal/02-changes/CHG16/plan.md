---
id: CHG16
guid: ebdf23de-a618-4ead-9f90-7d42c6314b65
---

# PLAN - the generic KAAL tests gate does not judge a package that has its own verification

## Why

GUIDES owns the Agent Skill standard and its judgement; Engineering owns execution and wiring (Owner/CPO decision on #4294). The generic `KAAL tests - verify packages` gate also verifies kaal-guides, without the validator and the SHARES reports the guides Cases declare they need, and reads their UNKNOWN as red. That is an accidental overlap with GUIDES' own verification (`KAAL guides` / `verify kaal-guides`, CHG15). It keeps the promotion of GUIDES CHG3 (#4292) red, and CHG4 (#4289) behind it. The Owner asked for it to be removed through a narrow Change, without waiting for CHG11, without making a new required check a prerequisite and without waiving an UNKNOWN.

## From

`tests-gate.mjs` judges every package the pull request touches, including kaal-guides, from the generic job's reports.

## To

1. **A declared list of packages with their own verification.** `engineering/.kaal/ci/dedicated-verification.json` maps a package to the workflow and job that verify it, today only `kaal-guides` to `KAAL guides` / `verify kaal-guides`. A package is listed only when that workflow source exists in `engineering/.kaal/wiring/workflows/` and names the job; the list is Engineering's, GUIDES' own verification is GUIDES'.
2. **The gate does not judge a listed package.** `tests-gate.mjs` prints, for a listed package, that it is verified by the named job and judges the other affected packages exactly as before. Its verdict for an unlisted package is unchanged: RED, UNKNOWN, empty, incomplete, failed, missing or unreadable is still exit 1. It is not a waiver: nothing is accepted, the judgement of this package lives in its own job. The change is in a CI script, not in a `.github` file, so there is no WIRE, no ruleset change and no new required check.
3. Package verification (KAAL tests verifying GUIDES' own package requirements) stays distinct from Skill verification (GUIDES verifying Skills across packages, `verify skill <location>`); this Change touches neither the Cases nor the Skill checks of GUIDES.
4. Evidence for the next steps (not part of this Change): the installing WIRE of `kaal-guides.yml` with its live GREEN run is a separate GO; readiness of Skill verification needs GUIDES' own requirements GREEN and the validator shown across the existing package Skills, with deliberately invalid fixtures and explicit disposition of findings (CHG3 evidence, CHG4 sweep).

## Because

A package's judgement belongs to the job that gives it what it needs. Excluding it from the generic gate by a declared, tested list removes the overlap without hiding anything: the dedicated job is the evidence, and a listed package without a dedicated workflow cannot exist.

## Cases

[TC33](gaps/GAP1-generic-gate-judges-a-package-with-its-own-verification.case.test.ts) verifies [GAP1](gaps/GAP1-generic-gate-judges-a-package-with-its-own-verification.md). RED today: the list does not exist and the gate judges kaal-guides.

## Out of scope

CHG11 (the redesign of `KAAL tests` and `KAAL controls`), the same overlap for another package (kaal-hosts has its own workflow; whether it is listed is the CPO's and Owner's call), the installing WIRE of `kaal-guides.yml`, `verify skill`, making any check required and any ruleset change.
