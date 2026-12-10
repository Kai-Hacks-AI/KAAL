---
id: CHG41
guid: b2489950-4724-45bd-b2ab-95a0301ee3f1
---

# PLAN - the `route` row: a delivery is checked against the routes its paths declare

## Why

RELEASES already answers the question (`kaal-releases route`, REQ3): does a delivery from one branch into another fit the routes its paths declare in `release.conf`? Nothing asks it yet. The Owner's sequence is 1 the route row, 2 the `release.conf` WIRE (`any -> wire/* -> main`), 3 route verification, 4 ruleset installation. This Change is step 1. `engineering/CHG31` item 3 left the row out on purpose ("there is no `route` row in this workflow") until the package command existed; it does now, on main.

## From

`kaal-releases.yml` has no `route` row. A pull request that touches `.github/` from a branch that is not a `wire/*` branch is not noticed by anything.

## To

1. **A row `route` in `kaal-releases.yml`** (domain RELEASES, shown as `KAAL releases / route`), a job of its own, independent of `identify releases change` and `prepare releases`: it asks about any delivery, not only one that touches kaal-releases. It runs on `pull_request` and on `merge_group`, so the question is asked again where a merge actually happens (the queue). On a pull request the source and the target are its head and base branches. **On a merge group the queue branch has no source branch, so the row recovers the pull request from the queue branch name** (`gh-readonly-queue/<base>/pr-<n>-<sha>`) and reads that pull request's head and base branch with the job's own read-only token (`pull-requests: read` on this job alone; every other job keeps `contents: read`). **Every governed path must be attributed to one pull request without ambiguity.** A merge group may carry several pull requests, and its branch name names only one. So the row requires that the group holds exactly one pull request: the first-parent commits between the group's base and its head are counted (a squash is one commit per pull request, a merge one merge commit), and anything other than one is UNKNOWN, naming the number it found. A name that does not carry a pull request number, a pull request that cannot be read, or a group of more than one is UNKNOWN, never PASS. The group size is also enforced at the source: the ruleset step (step 4, the Owner's go) sets the merge queue to merge one pull request per group, so the UNKNOWN is the net under it and not the way groups normally end. The paths are the files the pull request or the group changes against its base. This resolves merge-queue enforcement before the ruleset step: a required `route` is reported, and judged, in the queue too.
2. **The row is quiet and not required.** A pass is one line, verdict first, in the job summary: `route: PASS (n paths, m governed)`. A refusal is one line naming each refused path and its reason, with the Skill that fixes it: `route: FAIL (<path>: <reason>; ...) → skill kaal-releases`. A configuration that cannot be read, or no result, is `route: UNKNOWN (...)`, never PASS and never FAIL (UNKNOWN stays distinct). A misused command is `route: ERROR (...)`. The row fails on anything but PASS; making it required is step 4 and needs the Owner's go.
3. **The tool, the line and the configs are read from the authoritative `main`, never from the delivery and never from the pull request's target.** The row checks out `main` itself (`ref: main`, the tip of the default branch), beside the merge result, installs the package there (`npm ci --ignore-scripts --prefix packages/kaal-releases`), and runs the package's own command from that checkout (REQ3: configs are read from a checkout of `main`). It does not use `BASE_SHA`: for a pull request into a collector `kaal/**` the base is the collector, whose copy of the policy may have diverged from main's, and the policy that judges is main's. A delivery that edits the command, the line script or `release.conf`, or a collector that carries another policy, cannot change the verdict. `--from` is the pull request's head branch, `--into` its base branch, and the paths are the files the pull request changes.
4. **Two new scripts next to `pick-line.sh`:** `route-source.sh <queue-branch> <group-base> <group-head>` (the source and the target of the one pull request behind a queue branch, one line `<from> <into>`, or UNKNOWN as above) and `route-line.sh` (runs the command, forms the line above and exits 0 only on PASS). The row calls both from the `main` checkout. It decides nothing itself: the verdict is the package's, the script only states it.
5. **The comment in `kaal-releases.yml` that says there is no `route` row is replaced** by what the row is.
6. **One assertion of CHG31's TC603 is removed, and only that one.** TC603 holds `no route row in this Change` (`assert.doesNotMatch(w, /name: route/)`). It is scoped to CHG31 and rests on CHG31 item 3, which this Change lifts by adding the row, so with the row it cannot stay GREEN. The DO removes that one line and nothing else of TC603: every other assertion of it (the row set of the standard, quiet skipping, one report per package) stays as it is, and the row this Change adds is covered by TC624. CHG31's PLAN is not amended.
7. No WIRE, no `release.conf`, no ruleset and no required-check change is part of this Change: the file is changed under `engineering/.kaal/wiring/workflows/` only. `.github/workflows/kaal-releases.yml` stays as it is until the WIRE, which needs the Owner's go.

## Because

The route is only worth installing if it is first shown to judge: the row gives the verification of step 3 something to read, and it can run beside the old rules without blocking any existing WIRE (it is not required). Reading the command from main, and not from the delivery or its target collector, keeps the judgement outside what it judges.

## Test Cases

[TC624](gaps/GAP1-a-delivery-is-checked-against-its-route.case.test.ts) verifies [GAP1](gaps/GAP1-a-delivery-is-checked-against-its-route.md). RED today: there is no `route-line.sh`, no `route-source.sh` and no `route` row. It runs the real package command and the real line script against a temporary main checkout, and the real queue script, in a temporary repository whose group holds one pull request or two, with a fake `gh` that answers as the pull request API does (`head.ref`, `base.ref`): a governed delivery that fits passes; one that does not fit fails with the Skill pointer; an unreadable configuration is UNKNOWN and an exit that is not PASS; no result and a misused command are never PASS; an ungoverned delivery passes. It also covers a divergent collector policy (a collector whose own `release.conf` would allow the delivery, judged by main's policy, is refused), and reads the workflow: the row exists, runs on pull requests and merge groups, checks out `main` and never `BASE_SHA`, holds `pull-requests: read` on this job alone, and calls the script from that checkout and never from the delivery.

## Out of scope

The `release.conf` file (step 2), the verification test pull request (step 3), the ruleset (step 4), the `hotfix` route and `wire` instead of `wire/*` (follow-ups the Owner named for after the route lands), and any change to the package command.
