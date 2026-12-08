---
id: CHG24
guid: 8e2a6c91-7d04-4b3f-a1e5-4c90d7b25f18
---

# PLAN - KAAL shares judges a SHARES change by what SHARES is and by what its consumers do with it

## Why

Kai, 12-08: main defends the current quality and the incoming change shows its own. For SHARES that means two things: SHARES passes its own self test, and every package that depends on SHARES still passes its own self test with the SHARES of the pull request head instead of its pinned one. Today no workflow judges SHARES, and CHG20 (SHARES-changing PRs judged inside the guides workflow) is superseded by CHG23.

## From

No `KAAL shares` workflow. A SHARES change is seen only through other packages' checks, on the SHARES their base pins.

## To

Workflow `KAAL shares` (source `engineering/.kaal/wiring/workflows/kaal-shares.yml`), on `pull_request`, read-only, no secret:

1. `identify shares change`: outputs whether the pull request touches `packages/kaal-shares`.
2. `verify shares`, only when that is true, on Linux only (SHARES has no operating-system access): the package's own `npm ci`, `npm run build`, and its own self test (`kaal-shares verify self` once it is on main), nothing but SHARES.
3. `identify shares consumers`, only when SHARES changed: reads each package's `package.json` and outputs, as a JSON list, the packages that declare a dependency on `@kaihacksai/kaal-shares`. No package name is written in the workflow.
4. `prepare shares`: on Linux, only when SHARES changed, PACKAGES Pick and Pack of SHARES from the pull request head, once, uploaded as one tarball with its digest in the summary. The row verbs of every KAAL workflow are `identify`, `prepare` and `verify`; `prepare shares` is step 1 after `identify shares change` and the fail-fast gate: `verify shares` and every consumer row wait for it (`needs`), then run in parallel. If it fails nothing else runs: the rows show not-run and the workflow is red at `prepare shares`, which saves runner time; a row is never green without a prepared artifact. A skipped job counts as passed for a required check, so `prepare shares` must itself be required whenever any row of this workflow is, an Owner ruleset decision.
4a. `verify consumer compatibility (<consumer>)`: a dynamic matrix over that list. Each row takes the candidate SHARES tarball of `prepare shares` (not a pack of its own), then packs the consumer **with that candidate tarball as its bundled SHARES** (the consumer's declared supplier is replaced by the candidate tarball), extracts the packed consumer as a deployment, and runs the deployed consumer's `kaal-<consumer> verify self`. Installing the candidate into the consumer's `node_modules` is not enough: the SHARES the deployed consumer actually loads must be the candidate. Before the result counts, the row reads the supplier that is bundled in the deployed consumer and compares its digest with the candidate's digest; a different digest (a stale bundled pin) is a FAIL with the reason, never a GREEN compatibility. A consumer without a `verify self` command is a FAIL for that row with the reason, never skipped. The job name carries the package, for unique check names.
5. The job summary of each compatibility row shows the SHARES the consumer pins, the candidate digest and the digest of the supplier actually bundled in the deployed consumer (they must be equal), the command, the result, the Case counts and the failed Cases.
6. No SHARES change means the verify jobs are skipped, never a passing check that verified nothing. A failed install, pack or command fails the row; missing evidence is UNKNOWN and fails the job.

The DO waits for SHARES CHG4 (`verify self`) and the GUIDES `verify self` command to be on main. Installing the workflow is a WIRE needing the Owner's go; making any row required is a ruleset step, also his.

## Because

A change to the supplier must show what it does to each consumer before it merges, on the consumer's own self test, with no consumer named in the workflow and nothing judged from a base that does not contain the change.

## Cases

[TC43](gaps/GAP1-shares-workflow-judges-supplier-and-consumers.case.test.ts) verifies [GAP1](gaps/GAP1-shares-workflow-judges-supplier-and-consumers.md). RED today: there is no `kaal-shares.yml` source.

## Out of scope

The WIRE, rulesets, the `verify self` commands themselves (SHARES CHG4, GUIDES), consumer pin bumps (each consumer's own PR), CHG20 and the guides workflow (CHG23).
