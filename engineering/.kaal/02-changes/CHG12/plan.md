---
id: CHG12
guid: d54ff18c-0064-48c1-ba99-d41b3a440a26
---

# PLAN - an independent `KAAL hosts` workflow verifies the OS interface on three systems

## Why

HOSTS is the interface to Git, GitHub and the operating system. Its Cases have to run on Linux, Windows and macOS, and the legacy three-OS jobs are retired. The CPO and Owner agreed (#4224) that this is an independent `KAAL hosts` workflow, not part of the `KAAL tests` redesign (CHG11), so BOOTS publication does not wait for that redesign.

## From

No workflow runs the Cases of kaal-hosts on all three operating systems. The earlier prepared workflow (`KAAL tests - hosts`) broke the naming rule and was never installed.

## To

1. **`KAAL hosts` / `verify OS (<name>)`** (domain: HOSTS, the OS interface; target: the Cases of kaal-hosts; verification: the Cases run on the operating system named, `kaal-tests verify packages/kaal-hosts` as the instrument): a matrix over Linux, Windows and macOS, one check each (`verify OS (Linux)`, `verify OS (Windows)`, `verify OS (macOS)`).
2. The workflow runs on pull requests that touch `packages/kaal-hosts` and reports success without running otherwise. It is non-required (making it required is a ruleset change, Kai's go), uses no token beyond `contents: read`, no secret and no privileged trigger, installs the package's own locked dependencies (CHG5) and uploads each Observer report. It is independent: no `workflow_call`, no `workflow_run`, no `needs` outside its own matrix, and no dependence on the CHG10 or CHG11 scripts.
3. A failed install is UNKNOWN for the package, as in CHG5. The job exits with TESTS' own SHARES result and judges nothing itself.
4. Wiring is one `.github` WIRE with Kai's own go, no auto-merge; the first three-OS runs on a pull request touching kaal-hosts are the evidence for the HOSTS promotion.

## Because

The OS interface is HOSTS' domain and must be evidenced on each OS before HOSTS is promoted. An independent workflow named for what it verifies keeps that evidence available without waiting for the wider workflow redesign.

## Cases

[TC29](gaps/GAP1-no-three-os-workflow.case.test.ts) verifies [GAP1](gaps/GAP1-no-three-os-workflow.md). RED today: the workflow source does not exist.

## Out of scope

The `KAAL tests` / `KAAL controls` redesign (CHG11), making the check required, retiring the legacy three-OS jobs (already done) and any ruleset change.
