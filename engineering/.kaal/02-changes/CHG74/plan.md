---
id: CHG74
guid: aee6ec16-44e2-415f-b013-5bc97ff099f8
---

# PLAN - the seven red HOSTS workflow Cases state the shape the workflow has, with the intent they had

## Why

Seven tests in four Case files of closed Engineering Changes have been red for a long time and are red on main and on the collectors with or without any recent Change. The Owner authorised this PLAN (CPO handover 17 December: "preserve existing test intent and expected behavior; any substantive behavioural change requires explicit justification and review"; implementation is not yet authorised). The investigation is on issue #5226 (comments of 17 December). Six of the seven assert a workflow shape from before CHG25-27 that was replaced deliberately (the matrix row name, the inline SHARES build, `npm test` in the package, the pull request head instead of the merge result, no PACKAGES, a path filter). One (TC635) asserts a transition that is finished.

The aim is not to retire them. Each Case keeps its intent and is restated against the workflow as it is, so that a regression of that intent is caught again. A red Case that proves nothing hides a real regression, a green Case that proves nothing is worse; each new assertion must be able to fail.

## From

TC29, TC31, TC40 and TC635 are RED because they match text that the standard-conforming `kaal-hosts.yml` (CHG25-27, CHG73) no longer contains.

## To

Each of the seven tests keeps its title (its intent), keeps its Case id and guid and its file, and asserts the same property in the words of the current workflow. Nothing is deleted from the property, nothing is skipped, no `.todo` or `skip` is used; each new assertion is shown RED against a deliberately broken copy of the workflow (a mutation) in the DO, before it is accepted.

| # | Case, test | Intent kept | Old assertion (red today) | New assertion (must be able to fail) |
|---|---|---|---|---|
| 1 | TC29, "an independent KAAL hosts workflow verifies the OS interface on Linux, Windows and macOS" | HOSTS is verified on three operating systems by an independent workflow | `verify OS (${{ matrix.host }})` matrix name, `host:` entries, a kaal-tests call; no merge_group | the workflow is named `KAAL hosts`; the rows `verify OS (Linux)`, `verify OS (Windows)`, `verify OS (macOS)` exist by fixed name (item 1 forbids a matrix name) on `ubuntu-latest`, `windows-latest`, `macos-latest`; each runs the installed self test (`kaal-hosts verify self --abstraction os`); `contents: read`. The CHG27 merge-queue trigger is a later, deliberate decision (TC48): this Case no longer forbids it |
| 2 | TC31, "SHARES is compiled and installed, kaal-hosts compiled and kaal-shares observed before kaal-hosts is verified" | What the Cases need exists before kaal-hosts is verified | inline `tsc` of kaal-shares, `--install-links`, kaal-shares verify, report path | `prepare hosts` (Pick and Pack by PACKAGES, the one tarball) is a `needs` of every verify and installed row; `verify hosts standard` runs `npm ci` and `npm run build` before its `test:source`; the installed rows bind to the digest of the one tarball. The SHARES dependency is the published one (HOSTS CHG14 of its own numbering) and needs no inline build |
| 3 | TC31, "nothing is skipped, masked or weakened" | No row hides a failure | no `continue-on-error`, `\|\| true`, `--skip`, `--exclude`, `--grep` anywhere in the text | the real judge (judge-workflows.sh, item 5) run on the source reports no item 5 finding of any verdict for `kaal-hosts.yml`; `continue-on-error` and `--skip`/`--exclude`/`--grep` are still absent from the code (comments stripped); `contents: read`. The judge accepts only the harmless `jq`/`sed` extractions the text match used to trip on |
| 4 | TC40, "the three operating systems run the package install, build and test, in the package" | The package is installed, built and tested on each system | matrix with the three runner names, `npm test` | the three runner names are present; the source package test (`npm run build`, `npm run test:source`) runs in `packages/kaal-hosts` on Linux (`verify hosts standard`); each OS row installs the packed tarball (`npm install` of `hosts-tarball/kaal-hosts.tgz`) and runs its self test (the bounded item 6 exception states counts as unavailable, not zero) |
| 5 | TC40, "nothing but kaal-hosts is used" | HOSTS verification depends on nothing but HOSTS and what it names as its own | no kaal-tests / kaal-shares / kaal-packages / controls / affected-packages, no upload-artifact or observer | no kaal-tests, kaal-controls, affected-packages or selection helper; the only other package named is kaal-packages, only through `.github/scripts/packages-tool.sh` for Pick and Pack (item 12); the only artifact is the one tarball `kaal-hosts-tarball`; no Observer report |
| 6 | TC40, "the result is bound to the head SHA, triggered by the package path, nothing masked" | A result is bound to the revision that was verified, the decision is made by path | checkout of `pull_request.head.sha`, a `paths:` trigger, no masking | every checkout of the package is `github.sha` (the merge result, CHG27; TC48 holds the property in full) except the one conf checkout of `main`; there is no `paths:` filter and `identify hosts impact` decides by the conf; the decision states the verified revision; nothing masked as in row 3 |
| 7 | TC635, "under the old paths only the six scripts remain, ..." | The old paths stay clean and nothing drifts | at least one installed workflow still calls a script under `engineering/.kaal/wiring/workflows/`; the six copies match the new home | **the one behavioural change, justified here:** the obligation was "keep the old copies exactly as long as an installed workflow calls them". No installed workflow calls them any more (the kaal-publishing.yml WIRE moved the last one), so the transition it guarded is finished. The Case now asserts that no installed workflow calls the old path and that no file remains under `engineering/.kaal/wiring` and `engineering/.kaal/config/rulesets`; the DO removes the six leftover copies. If any installed workflow ever calls the old path again the Case is RED. Needs the CPO's explicit agreement |

## Amendment 1 - one more Case reads the old path and is re-pointed, not changed

Found at the start of the DO, while checking (as the CPO asked) that nothing depends on the six leftover script copies before they are removed. Of the installed workflows and scripts none calls the old path. Of the Cases, all but one read the old copy only as a fallback (`existsSync(home) ? home : old`: CHG49 GAP1, CHG55 fixture, CHG56 GAP1-3) or accept either home (CHG39 BLK1 TC618, `some`). One reads it unconditionally:

- TC637 (CHG48 GAP1, `CHG48/gaps/GAP1-pick-and-pack-print-one-shape.case.test.ts`) runs `engineering/.kaal/wiring/workflows/packages-tool.sh`. The DO re-points its one constant to the same file at its new home, `engineering/13-source/github/scripts/packages-tool.sh` (the two copies are byte-identical today, so the Case proves the same behaviour of the same bytes). No assertion is touched.

Only the path constant of TC637 changes; the fallbacks of the other Cases stay as they are and fall through to the new home when the old copies are gone. Old documents that mention the old path (`packages/kaal-tests/14-operations/retirement-inventory.md`, a historical inventory) are not dependencies and are not touched.

## Out of scope

The Cases are updated in place. No workflow is changed, nothing is wired, no ruleset, required check or publication, and no Case is waived or retired outside this table. Item 11 (lanes) is its own Change. The six old-path scripts are removed only in the DO and only after the CPO accepts row 7.

## Because

A red Case that no one can act on has no value as evidence; a restated Case with the same intent gives it back. The standard says a Case must be able to fail and a pass must be positive evidence, so every new assertion is proved against a mutation in the DO.

## Test Cases

The seven tests are their own Cases (TC29, TC31, TC40, TC635; ids and guids unchanged). RED today, GREEN after the DO. No new Case is added. The DO states, per row, the mutation under which the new assertion goes RED.

## Order

The collector `kaal/engineering/hosts-case-cleanup` is cut from main. PLAN (this), then DO (the four Case files and, for row 7 only, the removal of the six copies), then ACT. No WIRE is part of it.
