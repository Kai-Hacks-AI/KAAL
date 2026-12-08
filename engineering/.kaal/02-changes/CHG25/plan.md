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
2. `verify hosts`: on Linux, after `prepare hosts`, the package's own `npm ci --ignore-scripts`, `npm run build` and `npm test` on the source, with the fake GitHub target chosen explicitly (`HOSTS_TARGET_GITHUB=fake` in the step, never assumed). This is the **full package test**: every Case of the package, the GitHub Cases included.
3. `prepare hosts`: on Linux, only when HOSTS changed, PACKAGES Pick and Pack of HOSTS from the pull request head (the artifact is made the way rc.0 is made), uploaded once as one tarball with its digest in the summary. The row verbs of every KAAL workflow are `identify` (decide), `prepare` (make the artifact) and `verify` (judge); `prepare hosts` is step 1 after `identify hosts change` and the fail-fast gate: every `verify` row, `verify hosts` included, waits for it (`needs: prepare-hosts`), and the rows then run in parallel. If `prepare hosts` fails, nothing else runs: the rows show not-run and the workflow is red at `prepare hosts`, which saves runner time. A row is never green without a prepared artifact. Because a skipped job counts as passed for a required check, `prepare hosts` must itself be a required check whenever any row of this workflow is made one; that is a ruleset decision for the Owner.
4. `verify OS (Linux)`, `verify OS (Windows)`, `verify OS (macOS)`: on each operating system, the tarball of `prepare hosts` is downloaded, installed into an empty folder and `kaal-hosts verify self --abstraction os` is run from the installed copy. This is the **installed self test** for the operating system: HOSTS works on this operating system, from the Cases that declare `abstraction: os`. It needs nothing but the tarball and Node. The row names are the ones HOSTS' TC23 binds to.
5. `verify GitHub (fake)`: on Linux, the same installed tarball, `kaal-hosts verify self --abstraction github`: HOSTS' GitHub logic holds against the local fake, from the Cases that declare `abstraction: github` (HOSTS CHG16 amendment 4). The second layer shows the abstractions HOSTS offers, so nothing repeats: each labelled Case runs in one of the two rows. The Cases that touch neither abstraction (declarations and identity) carry no label and run only in `verify hosts`, the full source test, so that row is not optional. The installed rows say nothing about a real GitHub or the repository.
6. **Neither evidence substitutes for the other.** The full package test on source does not show that the installed artifact works on an operating system, and the installed self test does not show that the package is correct; the summary of each row says which of the two it is.
7. No Case name or guid is written in the workflow. A row whose run selects no Case, reports any Case skipped, or whose installed self test returns UNKNOWN, is a FAIL with the reason: UNKNOWN is never accepted and nothing is a vacuous green.
8. The pull request head is checked out, not the merge commit; Node 24; pinned actions; `contents: read` only; no `continue-on-error`.

The selection `--abstraction os|github` is an option of the installed self test that HOSTS provides (an abstraction HOSTS does not have is a wrong invocation, exit 3; a valid selection that finds no Case is UNKNOWN, exit 2, never a pass; without the option everything runs); the DO agrees it with the HOSTS thread. The DO waits for HOSTS CHG15 (#4395, merged) and HOSTS CHG16 (the shipped self test, `kaal-hosts verify self`) to be on the HOSTS collector. The row names are the evidence names HOSTS' TC23 binds to; the DO agrees them with the HOSTS thread before the ACT, so that TC23 reflects this layout before #4010. The `download-artifact` action is pinned by its commit in the DO, checked against its release, not recalled. Installing the file is a WIRE and needs the Owner's go, on the exact pull request; it must land before the HOSTS promotion #4010. Making any row required is a ruleset step, also his.

CHG21's TC40 describes the single-job layout and dies with CHG21. Everything in it that still holds (the three operating systems, nothing but kaal-hosts, head SHA, nothing masked) is kept in TC44; only the single-job layout assertions are replaced.

## Because

A Case should run where it belongs and say so, and a GitHub Case that the run cannot target must be seen as a failure of the workflow, not read as green.

## Cases

[TC44](gaps/GAP1-hosts-workflow-runs-each-case-where-it-belongs.case.test.ts) verifies [GAP1](gaps/GAP1-hosts-workflow-runs-each-case-where-it-belongs.md). RED today.

## Out of scope

The WIRE and any ruleset step, HOSTS' own Changes (CHG15, CHG16), the Case labels themselves.
