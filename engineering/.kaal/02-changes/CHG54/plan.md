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

1. **A route per package.** Each package `kaal-<cap>` declares, in `packages/kaal-<cap>/.kaal/config/release.conf`, two routes: `any -> kaal/<cap>/* -> main` (shipping) and `main -> kaal/*/*` (SYNC). The capability name is the package folder without the `kaal-` prefix (`kaal-releases` is `releases`). The step `kaal/<cap>/*` is reserved by RELEASES for that package's paths, on the hop into the collector and the hop out of it: a collector carries one capability only (Kai's byproduct), and a direct pull request into main fails `route`.
2. **The retrospective folder (BLK2).** The ACT files of a package live in `.kaal/changes/<cap>/`, which is ungoverned, and an ungoverned path cannot use a reserved step: every ACT pull request into `kaal/<cap>/<name>` would be refused once item 1 is installed. A config placed at `.kaal/changes/<cap>/.kaal/config/release.conf` is not discovered today (RELEASES does not descend into a `.kaal` folder). This is a need of RELEASES (or of the ACT folder's place), raised as BLK2, not solved here.
3. **Sources (Engineering):** one source per package, `engineering/13-source/packages/config/release.kaal-<cap>.conf`, installed byte for byte by a later WIRE (item 1).
4. **Names.** A collector is exactly `kaal/<capability>/<name>`, for example `kaal/releases/route-fix` (Kai: any other layout is forbidden: neither `kaal/<name>` nor `kaal/a/b/c`). The step is `kaal/<cap>/*` for shipping and `kaal/*/*` for SYNC, which needs `*` to mean one segment: BLK3. Engineering's own collectors `kaal/engineering/<name>` already have this shape (`engineering/` is not a package and carries no route here).
5. **Eval branches.** The earlier decision `kaal/eval/<name>` (one collector carrying a package's evaluation) names `eval` as a capability, which carries a package's paths: a mixed delivery under this rule. The proposal: the collector of an evaluation is `kaal/<capability>/eval` (for example `kaal/guides/eval`); the branch `eval/<pkg>` stays an ordinary source branch of the open eval pull request into it (the first step `any` accepts every branch). Only the collector's name changes.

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

[TC650](gaps/GAP1-every-package-has-a-route-source.case.test.ts) verifies [GAP1](gaps/GAP1-every-package-has-a-route-source.md), RED today (no sources): for every package folder, a source exists and holds exactly the two active routes of item 1.

[TC651](gaps/GAP2-the-routes-keep-one-capability-per-collector.case.test.ts) verifies [GAP2](gaps/GAP2-the-routes-keep-one-capability-per-collector.md), RED today: with the sources placed as the package confs in a temporary tree, the real RELEASES command (through `route-line.sh`, as the CI row runs it) refuses a direct pull request from `feature/x` into main, refuses a mixed collector (releases and tests paths) into main and as a pull request into it, refuses a collector of another capability and an old two-level name, and accepts a collector of the capability into main and a pull request into it (an old name with no capability is refused).

[TC652](blocks/BLK1-a-sync-into-a-collector-is-not-refused-by-its-reserved-step.test.ts) verifies [BLK1](blocks/BLK1-a-sync-into-a-collector-is-not-refused-by-its-reserved-step.md), RED today (one of two tests; the second guards that a non-SYNC mixed pull request stays refused).

[TC653](blocks/BLK2-the-retrospective-folder-of-a-capability-is-governed-with-it.test.ts) verifies [BLK2](blocks/BLK2-the-retrospective-folder-of-a-capability-is-governed-with-it.md), RED today.

[TC654](blocks/BLK3-a-step-can-name-exactly-one-segment.test.ts) verifies [BLK3](blocks/BLK3-a-step-can-name-exactly-one-segment.md), RED today (the fourth-segment tests; the three-segment test guards).

TC650 and TC651 were validated GREEN against throwaway sources, which were removed; the sources are the DO's.

## Out of scope

Any WIRE, route configuration on GitHub, ruleset or variable; the listing and re-cutting of open collectors; `engineering/` and `.kaal/` routes; the installer; legacy collectors; the answers to BLK1 and BLK2 (RELEASES').
