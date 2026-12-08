---
id: CHG25
guid: 4d7e1b36-0c85-4a92-b6f3-8a21c9d05e74
---

# PLAN - KAAL hosts shows what each Case is about: operating system, GitHub, and the package's own test

## Why

Kai, 12-08: HOSTS Cases now say what they are about (HOSTS CHG15: `hosts: abstraction: os|github` and, for a GitHub Case, `target: [fake]`), and the run chooses the target with `HOSTS_TARGET_GITHUB`. A GitHub Case without a chosen target is UNKNOWN, so the workflow of CHG21 (one job per operating system running everything) would leave TC7 and TC8 UNKNOWN in the promotion evidence. Kai chose to rewire before HOSTS promotion (#4010), so those Cases run GREEN: from source in `verify hosts` and, once shipped, inside the installed self test.

## From

`kaal-hosts.yml` (CHG21): workflow `KAAL hosts`, one job `verify OS (<host>)` per operating system, run on any pull request touching `packages/kaal-hosts/**`, running the package's `npm test` with no target chosen.

## To

Workflow `KAAL hosts` on `pull_request`, read-only, nothing but kaal-hosts, no secret:

1. `identify hosts change`: outputs whether the pull request touches `packages/kaal-hosts`. The path filter of the trigger is removed; the other jobs are skipped, never green, when nothing changed (as in the guides workflow).
2. `verify hosts`: on Linux, the package's own `npm ci --ignore-scripts`, `npm run build` and `npm test` on the source, with the fake GitHub target chosen explicitly (`HOSTS_TARGET_GITHUB=fake` in the step, never assumed). This is the **full package test**: every Case of the package, the GitHub Cases included.
3. `pack hosts`: on Linux, only when HOSTS changed, PACKAGES Pick and Pack of HOSTS from the pull request head (the artifact is made the way rc.0 is made), uploaded as one tarball with its digest in the summary.
4. `verify OS (Linux)`, `verify OS (Windows)`, `verify OS (macOS)`: on each operating system, the tarball of `pack hosts` is downloaded, installed into an empty folder and `kaal-hosts verify self` is run from the installed copy. This is the **installed self test**: HOSTS works on this operating system and its GitHub logic holds against the local fake, because the package ships the OS Cases and the GitHub Cases (HOSTS CHG16 amendment 4). It says nothing about a real GitHub or the repository. It needs nothing but the tarball and Node; the fake target is part of the shipped self test, so the row sets no target of its own.
5. There is no separate GitHub row: the GitHub Cases run inside the installed self test of each operating system and, from source, inside `verify hosts`. The repository Cases (not shipped) run only in `verify hosts`. This replaces the `verify GitHub (fake)` row of the first layout, which the shipped GitHub Cases make redundant; Kai confirms the change of layout in review.
6. **Neither evidence substitutes for the other.** The full package test on source does not show that the installed artifact works on an operating system, and the installed self test does not show that the package is correct; the summary of each row says which of the two it is.
7. No Case name or guid is written in the workflow. A row whose run selects no Case, reports any Case skipped, or whose installed self test returns UNKNOWN, is a FAIL with the reason: UNKNOWN is never accepted and nothing is a vacuous green.
8. The pull request head is checked out, not the merge commit; Node 24; pinned actions; `contents: read` only; no `continue-on-error`.

The DO waits for HOSTS CHG15 (#4395, merged) and HOSTS CHG16 (the shipped self test, `kaal-hosts verify self`) to be on the HOSTS collector. The row names are the evidence names HOSTS' TC23 binds to; the DO agrees them with the HOSTS thread before the ACT, so that TC23 reflects this layout before #4010. The `download-artifact` action is pinned by its commit in the DO, checked against its release, not recalled. Installing the file is a WIRE and needs the Owner's go, on the exact pull request; it must land before the HOSTS promotion #4010. Making any row required is a ruleset step, also his.

CHG21's TC40 describes the single-job layout and dies with CHG21. Everything in it that still holds (the three operating systems, nothing but kaal-hosts, head SHA, nothing masked) is kept in TC44; only the single-job layout assertions are replaced.

## Because

A Case should run where it belongs and say so, and a GitHub Case that the run cannot target must be seen as a failure of the workflow, not read as green.

## Cases

[TC44](gaps/GAP1-hosts-workflow-runs-each-case-where-it-belongs.case.test.ts) verifies [GAP1](gaps/GAP1-hosts-workflow-runs-each-case-where-it-belongs.md). RED today.

## Out of scope

The WIRE and any ruleset step, HOSTS' own Changes (CHG15, CHG16), the Case labels themselves.
