---
id: CHG17
guid: e4320908-0d4f-441e-a771-a5686f389d53
---

# PLAN - the GUIDES workflow gets SHARES from a verified tarball and supplies the report its CHG4 block reads

## Why

Two facts about `KAAL guides` / `verify kaal-guides` (CHG15), found on 12-08:

1. The workflow compiles SHARES from source with plain `tsc` into `dist/` so that the SHARES Cases and the guides Cases can run. SHARES CHG4 moves all of SHARES' TypeScript into its Skill and drops `dist`; the compile step then finds no input, and the job fails on the next pull request that touches `packages/kaal-guides`. A SHARES-only pull request skips the job and shows nothing. Kai's rule of 12-05 is that a bundled dependency comes from a verified local tarball, until the package is on npmjs. The compile step is a private build; PACKAGES Pick and Pack are the build that is verified.
2. The CHG4 block Case TC16 of kaal-guides ("CHG3 is delivered") reads an Observer report of GUIDES' own requirement Case TC7 (`24f485bc-13e0-4c6d-81c3-15f39328ab64`). The workflow supplies only the SHARES report, so TC16 reports UNKNOWN and the job exits 2 on every pull request that touches kaal-guides. Measured locally: 12 GREEN and 1 UNKNOWN; with the TC7 report added, 13 GREEN, complete.

## From

`engineering/.kaal/wiring/workflows/kaal-guides.yml` compiles `packages/kaal-shares` with the PACKAGES toolchain's `tsc`, observes SHARES, and hands only that report to `verify packages/kaal-guides`.

## To

1. **SHARES from a verified tarball.** The job takes SHARES from the pull request's base commit (a detached worktree of `BASE_SHA`), runs `kaal-packages pick` on it with PACKAGES' own toolchain and `kaal-packages pack` with a tarball of the running PACKAGES tool; Pack verifies the identity and the integrity itself. The tarball is installed as the npm dependency of kaal-guides (`npm install --no-save --no-package-lock --ignore-scripts`), and its `dist/` is what the SHARES Cases read. No `tsc` and no compiler version is chosen in the workflow. The plan holds for both layouts of the supplier: today's SHARES ships `dist/` and the job places the tarball's `dist/` where the SHARES Cases read it; after SHARES CHG4 the tarball has `skills/kaal-shares` and `package.json` and no `dist/`, nothing is placed and the Cases read the Skill. The workflow chooses by what the verified tarball holds, never by a version, and a Case that then fails is red or UNKNOWN, not skipped. A failed Pick, Pack or install fails the job and leaves the evidence UNKNOWN; it is never skipped or masked.
2. **The TC7 report.** The job observes TC7 (`kaal-tests verify 24f485bc-13e0-4c6d-81c3-15f39328ab64 packages/kaal-guides`) before the package run, and `KAAL_OBSERVER_REPORT` names one file holding the SHARES report and the TC7 report as an array. TC16 then reads a complete report. Nothing is waived: a missing or incomplete report still leaves TC16 UNKNOWN.
3. The order, the independence, the hashed validator and the kept reports of CHG15 stay as TC32 asserts them. The workflow is installed only by a WIRE, which needs the Owner's GO; this Change edits the source.

## Because

The base commit's SHARES is the stable supplier a GUIDES change is judged against; a verified tarball is how a supplier reaches a consumer before npmjs, and it keeps working when SHARES changes its inner layout. The report TC16 reads must be supplied, or the job can never pass.

## Cases

[TC34](gaps/GAP1-guides-workflow-supplier-from-tarball-and-block-report.case.test.ts) verifies [GAP1](gaps/GAP1-guides-workflow-supplier-from-tarball-and-block-report.md). RED today: the workflow compiles with `tsc` and supplies one report.

## Out of scope

The installing WIRE, any ruleset change, kaal-hosts, `verify skill`, the interim declaration debt of SHARES (it ships no type declarations; guides needs none).
