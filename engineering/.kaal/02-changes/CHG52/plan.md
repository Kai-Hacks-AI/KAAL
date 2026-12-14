---
id: CHG52
guid: 6c36379f-0d8f-47ba-8593-fed3132a756c
---

# PLAN - the `.githooks/` folder gets the route of `.github/`

## Why

Owner and CPO (PR comment, confirmed by Kai 12-12): split the concerns. Re-scope CHG52 to the lockdown of the `.githooks/` delivery, analogous to `.github/`: Engineering-owned source, a governed WIRE route and SYNC route, no activation and no choice of what runs. What runs in which hook, and whether it is binding, is a separate discussion and a separate Change. A hook shapes what happens on every developer's push, so its content must reach main by the same hardest route as `.github/`: wired, byte-identical from main, never authored in place.

## From

No route is declared for `.githooks/`, and the folder does not exist on main. A pull request from any branch could add a hook there, and RELEASES `route` would not treat the path as governed.

## To

1. One source, installed byte for byte by a later WIRE (like `release.github.conf`): `engineering/13-source/githooks/config/release.githooks.conf` for `.githooks/.kaal/config/release.conf`.
2. It holds exactly the two routes `.github/` holds: `any -> wire/* -> main` (the WIRE route) and `main -> kaal/**` (the SYNC route), and nothing else active.
3. With the conf in place on main, every path under `.githooks/` is governed by RELEASES `route`, which is already a required check of the default branch (no ruleset change is needed).

## Because

One mechanism for every live place: a folder declares its route in `<folder>/.kaal/config/release.conf`, RELEASES judges it, the required `route` check enforces it. Locking the delivery first keeps the later decisions (which control runs in which hook, local execution, binding or advisory) from deciding where a hook may come from.

## Needs (stated, not solved here)

- Installing the conf is a WIRE with Kai's go on the exact PR. No WIRE is authorized by this PLAN.
- No hook is added, no activation (`core.hooksPath`, BOOTS init) and no control selection happens here.

## Test Cases

[TC646](gaps/GAP1-the-githooks-folder-has-a-route-source.case.test.ts) verifies [GAP1](gaps/GAP1-the-githooks-folder-has-a-route-source.md), RED today (no source): the source exists and holds exactly the two active routes.

[TC647](gaps/GAP2-the-route-locks-the-githooks-folder.case.test.ts) verifies [GAP2](gaps/GAP2-the-route-locks-the-githooks-folder.md), RED today: with the source placed as the conf of `.githooks/` in a temporary tree, the real RELEASES route command (through `route-line.sh`, as the CI row runs it) refuses a change from `feature/x` into `main`, accepts it from `wire/x`, and accepts main into `kaal/engineering/x`. Both were validated GREEN against a throwaway source, then removed.

## Parked for its own Change

The earlier scope of this PLAN (a `pre-push` that asks TESTS through the declared entry, UNKNOWN blocking) is parked, not discarded: `/mnt/project-files/engineering/chg52-pre-push-parked/`. The CPO's constraints for it: verify the content actually pushed, reconcile with agreed RED governance (never blanket-block Planned RED), and treat any CI control as a candidate for local execution, not automatically binding.

## Out of scope

Any WIRE, ruleset or variable; hook content; activation; which control runs where; whether a hook is binding.
