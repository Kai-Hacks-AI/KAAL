---
id: CHG15
guid: fa20affa-ad48-4138-955b-3a32bc3d1cab
---

# PLAN - a `KAAL guides` workflow verifies kaal-guides with what its Cases need

## Why

The promotion of GUIDES CHG3 (#4292) shows `KAAL tests - verify packages` red, and the only cause is kaal-guides: two Cases are UNKNOWN. TC7 (command contract) is UNKNOWN because the upstream `agentskills` validator (the Python distribution `skills-ref` 0.1.1) is an external prerequisite that the runner does not have, and TC11 (BLK1, SHARES delivered) is UNKNOWN because nothing supplies `KAAL_OBSERVER_REPORT`, the Observer reports of the two SHARES supplier Cases. Both Cases say so themselves and must stay as they are: UNKNOWN is never GREEN. Run locally with the validator installed and real reports, they are GREEN (Owner, 12-07). The generic gate cannot name a package or its prerequisites, so GUIDES needs its own domain workflow, as HOSTS has (CHG12, CHG14).

## From

No workflow gives the Cases of kaal-guides the validator and the supplier reports they declare they need. The generic `verify packages` run reads their UNKNOWN as red.

## To

1. **The job model** (Owner, 12-07): CI has two kinds of job. **`verify <package>`**: the package's own Cases (`kaal-tests verify`) and `kaal-packages verify <package>`. **`verify skill <location>`**: `kaal-guides verify skill`, the Agent Skill standard applied to a Skill. This Change delivers the first kind for GUIDES: **`KAAL guides` / `verify kaal-guides`** (domain: the package kaal-guides; target: its own Cases, which is what GUIDES' Cases are, not the Skill standard itself). The job runs on pull requests that touch `packages/kaal-guides` and reports success without running otherwise. It is independent, non-required, `contents: read` only, no secret, no privileged trigger, no `workflow_call`, `workflow_run` or cross-workflow `needs`. Making it required is a ruleset change, Kai's go. Until `kaal-packages verify <package>` is on main the job runs the package's own Cases only and says so; it is added to the same job when it lands, not before. The second kind, `verify skill <location>`, is a separate job and a separate Change that waits for `kaal-guides verify skill` on main (today the command is `kaal-guides verify <skill-dir>`); nothing here pre-empts it.
2. **The validator.** The pinned upstream distribution `skills-ref==0.1.1` is installed from a requirements file with hashes (`pip install --require-hashes`) kept beside the CI scripts, so the `agentskills` executable is on the PATH of the run. A failed or hash-mismatching installation fails the job and leaves the Cases UNKNOWN; the version is never floated.
3. **The supplier reports.** The two SHARES supplier Cases that BLK1 names are observed from this checkout (`kaal-tests verify <guid> packages/kaal-shares`, each) and their Observer reports are collected as one file whose path is handed to the run as `KAAL_OBSERVER_REPORT`. The reports are the evidence BLK1 reads; a missing or unreadable report keeps BLK1 UNKNOWN.
4. The package's own locked dependencies are installed (kaal-guides has a lock file and a vendored SHARES tarball, CHG5); both Observer reports are uploaded; nothing is skipped, no `continue-on-error` or `|| true` is used, no Case is edited or excluded, and the job exits with TESTS' own SHARES result.
5. Wiring is one `.github` WIRE with Kai's own go, no auto-merge.

## Because

The Cases declare what they need and must run with it, or the evidence is not valid. The package's job is named for the package it verifies and hosts the prerequisites its Cases declare. A generic `verify <package>` for every package, with prerequisites declared by the package, is CHG11's design; until then each package that needs prerequisites has its own workflow (HOSTS CHG14, GUIDES here), and these jobs move into the generic one when it exists.

## Open

The generic `KAAL tests - verify packages` job still verifies every affected package and reads kaal-guides' UNKNOWN as red until CHG11 replaces it with `verify Test Case standard`. Until then #4292 stays red on that interim job while `KAAL guides` is the valid evidence; whether the CPO accepts that is not decided here, and no UNKNOWN is accepted by this Change.

## Cases

[TC32](gaps/GAP1-no-guides-workflow-supplies-the-validator-and-reports.case.test.ts) verifies [GAP1](gaps/GAP1-no-guides-workflow-supplies-the-validator-and-reports.md). RED today: the workflow source does not exist. It asserts the job `verify kaal-guides`, not a Skill-standard job.

## Out of scope

The `KAAL tests` and `KAAL controls` redesign (CHG11), making any check required, accepting UNKNOWN, any change to a GUIDES Case or package, and any ruleset change.
