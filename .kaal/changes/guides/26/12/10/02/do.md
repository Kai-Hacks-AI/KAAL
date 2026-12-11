# DO - GUIDES first-publication runbook standard

The DO is on the CHG11 PLAN [#4556](https://github.com/Kai-Hacks-AI/KAAL/pull/4556), merged as [#4646](https://github.com/Kai-Hacks-AI/KAAL/pull/4646), after its blocks were met.

## Blocks

BLK1 (Engineering CHG30: TC601, TC602) and BLK2 (PACKAGES CHG28: TC70, TC71) were GREEN in complete Observer reports bound to main `452e117cc773501c2fbbdc2238ad50a9e36fcdab` (`kaal-tests observe <guid> <package>` there; files in the project's `guides/chg11-block-evidence-452e117c/`, sha256 of the two report files on the PR). TC46 and TC47 passed with those reports supplied. The workflow supplies neither, so `verify kaal-guides` read them UNKNOWN in CI; no waiver.

## What changed

- **Skill.** `references/first-publication.md`: the runbook for a manual first publication of a **new** package (an Owner or authorized local agent runs a locally initiated `npm publish` of the authorized tarball; authorization first; the actual npm response kept verbatim as `npm-response.txt`, a proposed name; no second Ship run and no manufactured `receipt.json`; Confirm independent), the release folder under `02-releases`, the stage-only trusted publisher only after the package exists, the Owner's declaration kept apart from verification, the bounded first-publication policy as data, and what is observable. rc.1 and every later release of an existing package go through staging and Ship, with no manual fallback. `assets/first-publication-authorization.json` follows the authorization of CHG30 and PACKAGES CHG28 plus who and when. `SKILL.md` links the reference.
- **Requirement.** REQ11 text finished; permanent Case TC51.

## Verified

TC45 (GAP1) RED before, GREEN after. With locked dependencies installed: `test:source` 22 pass; `test:changes` 26 pass, 0 fail, 6 todo (TC11, TC16, TC23, TC32 awaiting their supplied reports or retirement by CHG12, and TC46 and TC47 without a supplied report). No field was invented; no workflow, WIRE, ruleset, trusted-publisher setting or publication.
