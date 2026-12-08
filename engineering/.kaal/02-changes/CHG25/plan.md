---
id: CHG25
guid: 4d7e1b36-0c85-4a92-b6f3-8a21c9d05e74
---

# PLAN - KAAL hosts shows what each Case is about: operating system, GitHub, and the package's own test

## Why

Kai, 12-08: HOSTS Cases now say what they are about (HOSTS CHG15: `hosts: abstraction: os|github` and, for a GitHub Case, `target: [fake]`), and the run chooses the target with `HOSTS_TARGET_GITHUB`. A GitHub Case without a chosen target is UNKNOWN, so the workflow of CHG21 (one job per operating system running everything) would leave TC7 and TC8 UNKNOWN in the promotion evidence. Kai chose to rewire before HOSTS promotion (#4010), so those Cases run GREEN.

## From

`kaal-hosts.yml` (CHG21): workflow `KAAL hosts`, one job `verify OS (<host>)` per operating system, run on any pull request touching `packages/kaal-hosts/**`, running the package's `npm test` with no target chosen.

## To

Workflow `KAAL hosts` on `pull_request`, read-only, nothing but kaal-hosts, no secret:

1. `identify hosts change`: outputs whether the pull request touches `packages/kaal-hosts`. The path filter of the trigger is removed; the other jobs are skipped, never green, when nothing changed (as in the guides workflow).
2. `verify hosts`: on Linux, the package's own `npm ci --ignore-scripts`, `npm run build` and `npm test` with the fake GitHub target chosen. It is the whole package's own test; HOSTS CHG16 turns that into its shipped self test with no change to this workflow.
3. `verify OS (Linux)`, `verify OS (Windows)`, `verify OS (macOS)`: on each operating system, the same install and build, then only the Cases that declare `abstraction: os`, run with plain `node --test` on that list. No GitHub target is chosen there.
4. `verify GitHub (fake)`: on Linux, the same install and build, then only the Cases that declare `abstraction: github`, with `HOSTS_TARGET_GITHUB=fake`.
5. The Cases of each row are selected from what the Cases declare, by reading their front matter; no Case name or guid is written in the workflow. A row that selects no Case, or whose run reports any Case skipped, is a FAIL with the reason: UNKNOWN is never accepted and nothing is a vacuous green.
6. The pull request head is checked out, not the merge commit; Node 24; pinned actions; `contents: read` only; no `continue-on-error`.

The DO waits for HOSTS CHG15 (#4395) to be on its collector with the labels and `HOSTS_TARGET_GITHUB` it defines. Installing the file is a WIRE and needs the Owner's go, on the exact pull request; it must land before the HOSTS promotion #4010. Making any row required is a ruleset step, also his.

CHG21's TC40 describes the single-job layout and dies with CHG21. Everything in it that still holds (the three operating systems, nothing but kaal-hosts, head SHA, nothing masked) is kept in TC44; only the single-job layout assertions are replaced.

## Because

A Case should run where it belongs and say so, and a GitHub Case that the run cannot target must be seen as a failure of the workflow, not read as green.

## Cases

[TC44](gaps/GAP1-hosts-workflow-runs-each-case-where-it-belongs.case.test.ts) verifies [GAP1](gaps/GAP1-hosts-workflow-runs-each-case-where-it-belongs.md). RED today.

## Out of scope

The WIRE and any ruleset step, HOSTS' own Changes (CHG15, CHG16), the Case labels themselves.
