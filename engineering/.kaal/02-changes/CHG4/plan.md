---
id: CHG4
guid: 7b11c226-1825-4697-be34-0a61af6761a6
---

# PLAN - CI verifies the Cases of kaal-hosts on every operating system

## Why

HOSTS is the one operating-system boundary, so what differs between operating systems is shown by HOSTS' own Cases, run on Linux, Windows and macOS (HOSTS CHG5, need N3: one named check per operating system, each retaining its Observer report). Today the OS evidence comes from the legacy `Hosting (Windows|Linux|macOS)` jobs of `ci.yml`, which run the legacy `kaal-hosting` package. Owner direction (12-05): HOSTS runs OS-specific Cases and the old hosting setup retires, stepwise, slowly and clean. The promotion of HOSTS is blocked only by this evidence.

## From

The `KAAL tests` check ([CHG3](../CHG3/plan.md)) verifies the packages a pull request touches, on one Linux runner. No workflow runs the Cases of `kaal-hosts` on Windows or macOS.

## To

A second workflow source, `engineering/.kaal/wiring/workflows/kaal-tests-hosts.yml`, named with the prefix **KAAL tests**, on `pull_request`, with `contents: read`, no secret and no `pull_request_target`:

- a matrix of `ubuntu-latest`, `windows-latest` and `macos-latest`, one job per operating system, named `KAAL tests - hosts (<OS>)`, so the GitHub UI shows three checks and a missing one is visible;
- each job installs what the package needs (the package's own locked dependencies, such as the bundled SHARES tarball, with scripts off), runs `kaal-tests verify packages/kaal-hosts` with Node 24, keeps its Observer report as an artifact named per operating system, and gates on it with the existing `tests-gate.mjs` of CHG3 (complete, non-empty, every Case GREEN and succeeded; UNKNOWN never passes);
- on a pull request that does not touch `packages/kaal-hosts` the job reports success without running (selection by the existing `affected-packages.mjs`), so the check can become required later without a path filter that never reports;
- nothing about the platform is decided in Engineering: the Cases and their host conditions are HOSTS'. The shell is `bash` on every runner.

The check starts non-required. Making it required, and every retirement of a legacy hosting job, is a ruleset or workflow change and a WIRE for the Owner's own go. The workflow travels as a source (`.github` travels alone, CTL42) and a separate WIRE installs it byte for byte. `verify Workflow names` (release/CTL36) must accept the new name; the DO shows it.

## Needs

[HOSTS CHG5 N3](../../../../packages/kaal-hosts/02-changes/CHG5/needs/N3-hosts-cases-run-on-three-operating-systems.md) states the need; this Change answers it. `kaal-tests verify <package-dir>` is on main (CHG3 BLK1). Installing the package's own dependencies is part of this Change for HOSTS only; generalising it to every package stays with the `KAAL tests` workflow of CHG3 and is its own small Change.

## Case

[TC9](gaps/GAP1-hosts-cases-run-on-one-os-only.case.test.ts) verifies [GAP1](gaps/GAP1-hosts-cases-run-on-one-os-only.md). It reads the workflow sources and expects one that runs `kaal-tests verify packages/kaal-hosts` on `pull_request` with the three runners taken from a matrix, every workflow and job name starting with `KAAL tests` and at least one carrying the matrix value, an uploaded report, the gate `tests-gate.mjs` of CHG3 run after `verify` in the same job so each operating system's check fails on its own report, `contents: read` and no `pull_request_target`. It is RED today: no such workflow source exists. Whether the workflow really passes on the three operating systems is the evidence of the first runs after the WIRE, recorded in the ACT.

## Out of scope

The retirement of `Hosting (Windows|Linux|macOS)`, `Acceptance` and `Guard` jobs, the root `test:hosting` scripts and the legacy `packages/kaal-hosting` (each its own WIRE or deletion with the Owner's go, after this evidence exists), making any check required, the other packages, and the nightly three-OS run. Ids follow Core's assignment at DO.
