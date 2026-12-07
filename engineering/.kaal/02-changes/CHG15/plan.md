---
id: CHG15
guid: fa20affa-ad48-4138-955b-3a32bc3d1cab
---

# PLAN - a `KAAL guides` workflow verifies the Skill standard with what the guides Cases need

## Why

The promotion of GUIDES CHG3 (#4292) shows `KAAL tests - verify packages` red, and the only cause is kaal-guides: two Cases are UNKNOWN. TC7 (command contract) is UNKNOWN because the upstream `agentskills` validator (the Python distribution `skills-ref` 0.1.1) is an external prerequisite that the runner does not have, and TC11 (BLK1, SHARES delivered) is UNKNOWN because nothing supplies `KAAL_OBSERVER_REPORT`, the Observer reports of the two SHARES supplier Cases. Both Cases say so themselves and must stay as they are: UNKNOWN is never GREEN. Run locally with the validator installed and real reports, they are GREEN (Owner, 12-07). The generic gate cannot name a package or its prerequisites, so GUIDES needs its own domain workflow, as HOSTS has (CHG12, CHG14).

## From

No workflow gives the Cases of kaal-guides the validator and the supplier reports they declare they need. The generic `verify packages` run reads their UNKNOWN as red.

## To

1. **`KAAL guides` / `verify Skill standard`** (domain: GUIDES, the Agent Skill standard; target: the Cases of kaal-guides; instrument: `kaal-tests verify packages/kaal-guides`): an independent workflow on pull requests that touch `packages/kaal-guides`, reporting success without running otherwise. Non-required, `contents: read` only, no secret, no privileged trigger, no `workflow_call`, `workflow_run` or cross-workflow `needs`. Making it required is a ruleset change, Kai's go.
2. **The validator.** The pinned upstream distribution `skills-ref==0.1.1` is installed from a requirements file with hashes (`pip install --require-hashes`) kept beside the CI scripts, so the `agentskills` executable is on the PATH of the run. A failed or hash-mismatching installation fails the job and leaves the Cases UNKNOWN; the version is never floated.
3. **The supplier reports.** The two SHARES supplier Cases that BLK1 names are observed from this checkout (`kaal-tests verify <guid> packages/kaal-shares`, each) and their Observer reports are collected as one file whose path is handed to the run as `KAAL_OBSERVER_REPORT`. The reports are the evidence BLK1 reads; a missing or unreadable report keeps BLK1 UNKNOWN.
4. The package's own locked dependencies are installed (kaal-guides has a lock file and a vendored SHARES tarball, CHG5); both Observer reports are uploaded; nothing is skipped, no `continue-on-error` or `|| true` is used, no Case is edited or excluded, and the job exits with TESTS' own SHARES result.
5. Wiring is one `.github` WIRE with Kai's own go, no auto-merge.

## Because

The Cases declare what they need and must run with it, or the evidence is not valid. Naming the workflow for what it verifies keeps GUIDES' evidence independent of the `KAAL tests` redesign (CHG11).

## Open

The generic `KAAL tests - verify packages` job still verifies every affected package and reads kaal-guides' UNKNOWN as red until CHG11 replaces it with `verify Test Case standard`. Until then #4292 stays red on that interim job while `KAAL guides` is the valid evidence; whether the CPO accepts that is not decided here, and no UNKNOWN is accepted by this Change.

## Cases

[TC32](gaps/GAP1-no-guides-workflow-supplies-the-validator-and-reports.case.test.ts) verifies [GAP1](gaps/GAP1-no-guides-workflow-supplies-the-validator-and-reports.md). RED today: the workflow source does not exist.

## Out of scope

The `KAAL tests` and `KAAL controls` redesign (CHG11), making any check required, accepting UNKNOWN, any change to a GUIDES Case or package, and any ruleset change.
