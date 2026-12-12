---
id: CHG54
guid: aa708516-cb0b-4253-afc4-0ecc28a99ac1
---

# PLAN - package routes: a collector carries one capability, `kaal/<capability>/<name>`

## Why

Kai: "We go after 3 levels atm? kaal/<capability>/name? I think it's clean. And byproduct: 2 capabilities can't travel together." Today the packages have no route: a pull request from any branch may change `packages/<pkg>`, and a collector may carry several capabilities at once. The route that already locks `.github/` can lock the packages and, by its own reservation rule, keep two capabilities apart.

## From

`packages/<pkg>/` has no `release.conf`: its paths are ungoverned. Collectors are named by convention (`kaal/<name>`, `kaal/<area>/<name>`, `kaal/engineering/<name>`), and nothing refuses a collector that carries two capabilities or a direct pull request from a feature branch into main.

## To

1. **A route per package.** Each package `kaal-<cap>` declares, in `packages/kaal-<cap>/.kaal/config/release.conf`, three routes: `any -> kaal/<cap>/* -> main` (shipping), `any -> eval/<cap> -> main` (evaluation, item 5) and `main -> kaal/*/*` (SYNC). The capability name is the package folder without the `kaal-` prefix (`kaal-releases` is `releases`). The step `kaal/<cap>/*` is reserved by RELEASES for that package's paths, on the hop into the collector and the hop out of it: a collector carries one capability only (Kai's byproduct), and a direct pull request into main fails `route`.
2. **The retrospective folder (BLK2).** The ACT files of a package live in `.kaal/changes/<cap>/`, which is ungoverned, and an ungoverned path cannot use a reserved step: every ACT pull request into `kaal/<cap>/<name>` would be refused once item 1 is installed. A config placed at `.kaal/changes/<cap>/.kaal/config/release.conf` is not discovered today (RELEASES does not descend into a `.kaal` folder). This is a need of RELEASES (or of the ACT folder's place), raised as BLK2, not solved here.
3. **Sources (Engineering):** one source per package, `engineering/13-source/packages/config/release.kaal-<cap>.conf`, installed byte for byte by a later WIRE (item 1).
4. **Names.** A collector is exactly `kaal/<capability>/<name>`, for example `kaal/releases/route-fix` (Kai: any other layout is forbidden: neither `kaal/<name>` nor `kaal/a/b/c`). The step is `kaal/<cap>/*` for shipping and `kaal/*/*` for SYNC, which needs `*` to mean one segment: BLK3. Engineering's own collectors `kaal/engineering/<name>` already have this shape (`engineering/` is not a package and carries no route here).
5. **Eval route (Kai 12-12: an evaluation does not change the capability, it evaluates it).** Each package also declares `any -> eval/<cap> -> main`: a branch named exactly `eval/<capability>` (two levels) ships that package's evaluation into main directly, with no collector. The step is a literal, so `eval/a/b` and `eval/<cap>/x` are refused without any change to RELEASES, and the reservation keeps one capability per `eval/` branch and the paths of another package off it. `eval/guides` is the live example; the evidence of RH2 on #5027 reaches main by it. `kaal/<cap>/eval` as a collector is dropped.

## Deviation from the request, for decision

Kai's note gives the SYNC route as `main -> kaal/<pkg>/**`. This PLAN proposes `main -> kaal/*/*` (the same as `.github`): a SYNC brings whatever main changed since the collector was cut, in other packages too, and the narrow route would refuse every ordinary SYNC as soon as main has moved in another package. The one-capability rule stays where it belongs, on shipping (the pull request into the collector and the promotion into main). If Kai prefers the narrow SYNC, the sources change by one line.

## Blocks (needs of RELEASES, found by running the real command)

- **BLK1:** with the sources in place, `route --sync` still refuses a SYNC into `kaal/releases/x` that carries another package's paths, because the collector's name matches the reserved step `kaal/releases/*` and the reservation is applied to the target of a SYNC too, whatever the SYNC route says. REQ3 says a SYNC carries no content of its own; the command must judge it so. Verified by TC652.
- **BLK3 / TC654:** `*` in a step matches any run of characters including `/`, so `kaal/releases/*` also accepts `kaal/releases/a/b`; exact three segments cannot be expressed. RELEASES must let a step name exactly one segment (for example `*` one segment and `**` any depth). TC654 is RED for the deeper names.
- **BLK2:** the ACT folder cannot be governed (item 2). Verified by TC653.

The three Cases are RED until RELEASES (or the place of the ACT folder) answers; the DO waits for them (no partial DO).

## Because

One mechanism for every live place: a folder declares its route, RELEASES judges it, the required `route` check enforces it. The reservation rule already refuses a mixed collector and a direct pull request; this PLAN only declares the routes.

## Needs (stated, not solved here)

- **Transition.** The open collectors of the new bootstrap with a two-level name that carry a package (`kaal/<name>`, `kaal/<area>/<name>` where `<area>` is not the capability) would fail `route` when promoted once a conf is installed. The WIRE of a package's confs must wait until that package has no open collector under the old name, or the collector is re-cut under the new name. Listing them is the first step of the WIRE, with Kai's go.
- **WIRE.** Installing the confs is a WIRE (one per package or one for all; Kai decides), each with Kai's own go on the exact pull request. Nothing is wired here.
- **Rulesets.** The collector ruleset pattern `kaal/**` already covers the depth of `kaal/engineering/<name>` (observed: the required checks apply to those pull requests). If a new name is not covered, GitHub's `**` is one level and a second pattern would be needed, as for `wire/*/**/*`. That step is separate and needs Kai's go; none is made here.
- **`.kaal`.** When the `.kaal` folder gets its own route, a nested config only tightens its ancestor: the confs of item 2 sit under it and its design must account for them.

## Test Cases

[TC650](gaps/GAP1-every-package-has-a-route-source.case.test.ts) verifies [GAP1](gaps/GAP1-every-package-has-a-route-source.md), RED today (no sources): for every package folder, a source exists and holds exactly the three active routes of item 1.

[TC651](gaps/GAP2-the-routes-keep-one-capability-per-collector.case.test.ts) verifies [GAP2](gaps/GAP2-the-routes-keep-one-capability-per-collector.md), RED today: with the sources placed as the package confs in a temporary tree, the real RELEASES command (through `route-line.sh`, as the CI row runs it) refuses a direct pull request from `feature/x` into main, refuses a mixed collector (releases and tests paths) into main and as a pull request into it, refuses a collector of another capability and an old two-level name, and accepts a collector of the capability into main and a pull request into it (an old name with no capability is refused). It also shows that `eval/<capability>` into main passes with that package's paths, and that `eval/a/b`, `eval/<cap>/x`, another capability's `eval/`, two capabilities on one `eval/` branch and `eval/x` are refused.

[TC652](blocks/BLK1-a-sync-into-a-collector-is-not-refused-by-its-reserved-step.test.ts) verifies [BLK1](blocks/BLK1-a-sync-into-a-collector-is-not-refused-by-its-reserved-step.md), RED today (one of two tests; the second guards that a non-SYNC mixed pull request stays refused).

[TC653](blocks/BLK2-the-retrospective-folder-of-a-capability-is-governed-with-it.test.ts) verifies [BLK2](blocks/BLK2-the-retrospective-folder-of-a-capability-is-governed-with-it.md), RED today.

[TC654](blocks/BLK3-a-step-can-name-exactly-one-segment.test.ts) verifies [BLK3](blocks/BLK3-a-step-can-name-exactly-one-segment.md), RED today (the fourth-segment tests; the three-segment test guards).

TC650 and TC651 were validated GREEN against throwaway sources, which were removed; the sources are the DO's.

## Amendment 1 - the eval route (Kai 12-12)

Kai: eval routes are worth it; an evaluation does not change the capability, it evaluates it. From: one `kaal/<cap>/eval` collector proposed for evaluations. To: item 5 as above (route `any -> eval/<cap> -> main`, exactly two levels). Test Cases: TC650 now expects three active routes, TC651 gains one test (the `eval/` cases above); no block is added, since a literal step already refuses deeper names (validated GREEN against throwaway sources, removed).

## Follow-up (not in this PLAN)

Once RELEASES supports `delegate` (a parent conf handing its direct child folders their own routes, also needed for `02-plans`), the eval route moves from the package conf into `20-learnings/`, so that it governs only definitions and runs, next to `02-plans`. Until then it lives in the package conf and also covers any other path of the package under an `eval/<cap>` branch.

## Out of scope

Any WIRE, route configuration on GitHub, ruleset or variable; the listing and re-cutting of open collectors; `engineering/` and `.kaal/` routes; the installer; legacy collectors; the answers to BLK1 and BLK2 (RELEASES').
