---
id: CHG21
guid: 86c3d9a6-9b88-484e-b88a-bdf83d2e2c94
---

# PLAN - kaal-hosts runs its own Cases on Linux, Windows and macOS with nothing but kaal-hosts

## Why

Kai, 12-08: kaal-hosts is in charge of operating-system handling, it has Test Cases, and it must run on three operating systems, so that run must work with nothing but kaal-hosts. The workflow source of CHG12 (`kaal-hosts.yml`) instead goes through `kaal-tests verify`, installs the dependencies of kaal-tests, selects the package with `affected-packages.mjs` and reports as an Observer report, which needs TESTS and, through it, SHARES. A plain `node --test` of the HOSTS Cases on the HOSTS head (`cf762d06`) fails on Linux for one reason only: the Cases import the package by name and its exports point at an unbuilt `dist/`. Kai chose that HOSTS builds itself (decision of 12-08, 09:26): a locked compiler and a build and a test script in the package. That package change belongs to the HOSTS thread; this PLAN is the workflow that uses it.

## From

`engineering/.kaal/wiring/workflows/kaal-hosts.yml` (CHG12) verifies the package through `kaal-tests` and keeps an Observer report per operating system.

## To

The workflow runs the package's own scripts and nothing else of the repository, once on each of Linux, Windows and macOS, as one check each:

1. It runs for a pull request that touches `packages/kaal-hosts` (path filter on the trigger; no helper script), and checks out the pull request head SHA itself, not the merge commit, so that the result is bound to that SHA.
2. In `packages/kaal-hosts` it runs `npm ci --ignore-scripts`, `npm run build` and `npm test`. The package defines the build and the test; the workflow chooses neither a compiler nor a runner.
3. Each operating system passes or fails by the exit code of `npm test`; the job judges nothing else, uploads no report, and does not skip, mask or weaken: a failed install or build fails the job.
4. No `kaal-tests`, no `kaal-shares`, no `kaal-packages`, no `affected-packages`, no other package.
5. Independent and non-required as before, `contents: read`, no secret, no privileged trigger, no queue trigger. Making it required is a ruleset change for the Owner. The workflow is installed only by a WIRE, which needs the Owner's GO; this Change edits the source.

## Because

The operating-system handling of HOSTS is judged by HOSTS' own Cases on the operating systems it must run on; any other package in the path would make the result depend on something that is not HOSTS. The check name carries the head SHA in its run, which is what the promotion needs as evidence.

## Cases

[TC40](gaps/GAP1-hosts-three-os-needs-only-hosts.case.test.ts) verifies [GAP1](gaps/GAP1-hosts-three-os-needs-only-hosts.md). RED today: the workflow goes through kaal-tests.

## Out of scope

The package's lock file, build script and test script (HOSTS Change), the installing WIRE, any ruleset or required check, Observer reports of HOSTS.
