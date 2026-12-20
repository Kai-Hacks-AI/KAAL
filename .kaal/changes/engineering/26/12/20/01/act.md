# ACT - Engineering CHG62: the release tag precondition, the tag through PACKAGES and the provenance commit from HOSTS

This retrospective covers [CHG62](../../../../../../../engineering/.kaal/02-changes/CHG62/plan.md). All of it is CPO approved and merged on the collector `kaal/engineering/release-tag-precondition`:
- PLAN [#5102](https://github.com/Kai-Hacks-AI/KAAL/pull/5102), DO [#5104](https://github.com/Kai-Hacks-AI/KAAL/pull/5104) and amendment 2 [#5106](https://github.com/Kai-Hacks-AI/KAAL/pull/5106);
- SYNC [#5279](https://github.com/Kai-Hacks-AI/KAAL/pull/5279);
- amendment 3 [#5278](https://github.com/Kai-Hacks-AI/KAAL/pull/5278) and its DO [#5280](https://github.com/Kai-Hacks-AI/KAAL/pull/5280);
- amendment 4 [#5281](https://github.com/Kai-Hacks-AI/KAAL/pull/5281) and its DO [#5282](https://github.com/Kai-Hacks-AI/KAAL/pull/5282).

## Test results

All runs were on Linux with Node 24.24.0, against the collector after #5282.

- **The Change Cases.** All 10 are GREEN, 95 of 95 tests: TC683 to TC687, TC692, TC693, and TC773 to TC775. Before its DO, each new Case was RED against the collector:
  - TC773: 1 of 10 tests passed;
  - TC774: 2 of 33;
  - TC775: 5 of 9.
- **Regression detection is shown, not assumed.** I applied 12 mutations of the workflow source, one at a time, and every Case file was RED under at least one. The table is in #5282. The mutations include:
  - the tool's FAIL read as PASS;
  - P compared with M;
  - an overall UNKNOWN with an apparently valid attestation read as PASS;
  - the first attestation's commit taken instead of all;
  - `continue-on-error` put back.
- **Engineering CHG65's judge,** with the source placed as if wired, finds no finding on `kaal-publishing.yml` other than PASS. TC775 asserts item 5's PASS explicitly.
- **Other Cases.** Of the 23 other Case files that read `kaal-publishing.yml`, CHG71 GAP3 went from RED to GREEN, because the concealed failure is gone. CHG46 GAP2 and PACKAGES CHG30 GAP1 are RED on the collector without this Change as well, and are unchanged.
- **`observe engineering standard`:** 124 Cases, 122 GREEN. TC762 is known (D1). TC725 `workflow-drift: kaal-publishing.yml` is the only unlisted RED. It is the drift between this source and the installed workflow, which only a WIRE removes (see Lacked).

## Liked

- PACKAGES and HOSTS each answer the question that is theirs: the tag correspondence is `verify package tag` (REQ36), and P is `observeProvenance` (REQ22). The workflow reads results and resolves nothing of its own.
- Each GAP9 step names its verdict, so FAIL and UNKNOWN stay apart all the way to Confirm's overall verdict.
- The mutations proved that the Cases detect regressions. The first table showed which mutations reached which files, and M8 to M11 were added for the files the planned seven did not reach.

## Learned

- Judging a workflow source as if wired, before the promotion, catches what the live judge cannot see yet. That found item 5 against amendment 2's `continue-on-error`, which was older than amendment 3.
- A Case that runs a capability's own code behind a thin wrapper keeps the judgment where it belongs, unlike a stand-in. For example, TC683 runs PACKAGES' `verifyTag` against a bare repository of record that the Case builds, reached through git's `insteadOf`.
- A step that only reports should exit 0 and leave the decision to the step that always runs. Both `continue-on-error` and a decision split across two steps hide where a failure is raised.
- An approval survives a SYNC when the reviewed changes stay the same. The CPO's rule now covers that case (#5278).

## Lacked

- **P cannot be read yet.**
  - PACKAGES vendors HOSTS `0.0.1-rc.2`, which has no CHG28 `source`.
  - No verifier is supplied before Engineering CHG43.

  So the relation at Confirm is UNKNOWN by construction, and Confirm fails. That is the intended answer, never a PASS (Needs in amendment 3).
- **The installed workflow is the old one.** `.github/workflows/kaal-publishing.yml` has the old text, so TC725 reports drift. It needs its own WIRE with the Owner's own go. The WIRE is not opened and is not authorised by this Change.
- **Two reads remain until PACKAGES' Ship gate.** CHG28's pattern-level protection read stays until PACKAGES' Ship gate (BLK1 and BLK2), and so does the second read of the rulesets.

## Longed For

The promotion of CHG62 by itself, reviewed separately, with:
- an explicit disposition of the TC725 drift on main between the promotion and the WIRE;
- a coordinated WIRE plan of `kaal-publishing.yml`, for the Owner's separate authorisation.

The WIRE plan needs no item-5 precondition now, because TC775 holds the source to the standard. After that come CHG43 (the verifier), PACKAGES' re-vendored HOSTS, and the Ship gate, in the agreed order.

## Closed

The Change step is closed on its collector `kaal/engineering/release-tag-precondition`. Nothing is claimed about `main` before the promotion. It makes no WIRE, live run, tag, pin, candidate, evaluation, staging, publication, ruleset or authorization change. The HOSTS rc.2 publication HOLD and GUIDES CHG30 BLK1 are unchanged.
