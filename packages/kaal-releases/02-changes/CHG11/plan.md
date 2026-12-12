---
id: CHG11
guid: 6d6362ce-4399-4245-8992-92cec6e2b345
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 60a3096d-8aa6-424c-9b95-ac741c5cbf0f
    kind: planned
    reason: GAP1 - a route config below a .kaal folder is never discovered; RED until the CHG11 DO
  - guid: 8896e4b5-ed8d-40ee-9600-b59dd5742ecd
    kind: planned
    reason: GAP2 - a SYNC into a collector is refused by the collector's reserved step; RED until the CHG11 DO
  - guid: 8236ad6d-6a27-419a-bcd5-4bb1853ce4e9
    kind: planned
    reason: GAP3 - a SYNC that changes no path answers UNKNOWN; RED until the CHG11 DO
---

# PLAN CHG11 - package routes need three answers from `route`: configs below a `.kaal` folder, a SYNC into a collector, a SYNC with no paths

## Why

Engineering's package-routes PLAN (CHG54, collector `kaal/engineering/package-routes`) found BLK2 by running the real command: once a package declares `any -> kaal/<cap>/* -> main`, the step `kaal/<cap>/*` is reserved for that package's paths, and the ACT files of the package, `.kaal/changes/<cap>/...`, are ungoverned, and an ungoverned path cannot use a reserved step. Every ACT pull request into a collector would be refused. A config placed at `.kaal/changes/<cap>/.kaal/config/release.conf` would govern them, but `route` never finds it: discovery stops at every `.kaal` folder, reading only its `config/release.conf` and never descending, so a config below a `.kaal` folder does not exist for it. The place of the ACT folder is not RELEASES' to move; how configs are discovered is. This PLAN answers BLK2 (guid `8ce053cf-6dab-470d-bbf1-161828f86c34`, Engineering's TC653) from the discovery side only, and, because Engineering could not prototype BLK1 (any workaround outside RELEASES would repeat its judgement), answers BLK1 too (guid `dd41f703-7ebf-4d6b-9b5d-ce4d52cee746`, Engineering's TC652; with `route --sync` and no paths it answers UNKNOWN `NO_PATHS`). BLK3 (a step that names exactly one segment) stays with Engineering's prototype.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-config-below-a-kaal-folder.md) | `route` reads the config of a folder at `<folder>/.kaal/config/release.conf` and never looks inside a `.kaal` folder, so `.kaal/changes/<cap>/.kaal/config/release.conf` is not found and the ACT path stays ungoverned. | REQ3 amended (guid `34c6fd5a-e37b-44d4-92f7-67210b03aec3`, named by the gap): discovery also finds a config in a folder below a `.kaal` folder, and a path under that folder is governed by it like any other. |
| [GAP2](gaps/GAP2-sync-into-a-collector.md) | With `--sync`, the target collector (`kaal/releases/x`) still matches the reserved shipping step `kaal/releases/*`, so a SYNC that brings another capability's paths from main is refused as foreign, although REQ3 says a SYNC carries no content of its own. | REQ3 amended (same guid): the reservation is applied to the source and target of a shipping delivery; for an explicit SYNC it is not applied, the hop is judged against the SYNC routes only, as today. |
| [GAP3](gaps/GAP3-sync-without-paths.md) | `route` with no path answers UNKNOWN (`NO_PATHS`), also with `--sync`. A collector that main has not moved past has an empty SYNC, so its SYNC can never pass. | REQ3 amended (same guid): with `--sync`, no path is PASS with an empty `detail.paths`, since a SYNC carries no content of its own and nothing is delivered; without `--sync`, no path stays UNKNOWN. |

## What the DO does

- Lets discovery walk the real directories inside a `.kaal` folder, except its `config` folder, so a folder such as `.kaal/changes/<cap>` can carry its own `.kaal/config/release.conf`. Such a config governs the paths below its folder and the nearest config still wins, bottom-up, exactly as for every other folder.
- Changes nothing else about a config: the same grammar, the same reserved steps, the same tightening rule against the nearest ancestor config (a config below a `.kaal` folder with no ancestor config has nothing to tighten), the same fail-closed rules. A symlink on any part of a config location below a `.kaal` folder is UNKNOWN naming it; a symlinked folder is never followed, so a config behind it is not read and its paths stay ungoverned (refused on a reserved step).
- GAP2: for an explicit SYNC, the reserved steps touched are only those the source `main` matches (none), so the target collector's reservation is not applied and the paths of any package ride the SYNC. The hop must still fit a SYNC route of each path's nearest config, a SYNC into `main` is still refused, an ungoverned path is still ungoverned, and a delivery that is not `--sync` keeps every reservation, so a mixed pull request into the same collector stays refused. The `--sync` fact is still the consumer's.
- GAP3: with `--sync` and no path the answer is PASS, `detail.paths: []`, `detail.sync: true`; a SYNC into `main` is refused first, as today. Without `--sync`, no path is UNKNOWN as today. Stated risk: the command cannot tell an empty SYNC from a consumer that failed to compute the paths; the consumer that passes `--sync` also asserts the fact, so the safeguard is that fact and not the path list.
- Reads from main only, as today, so a delivery cannot declare the route of its own paths.
- Amends REQ3 (one sentence) and its permanent Case TC7 on touch, documents the discovery rule in the Skill, and adds nothing else. The command stays content-blind and reads no Git.

## Test Cases

[TC28](gaps/GAP1-config-below-a-kaal-folder.case.test.ts) verifies [GAP1](gaps/GAP1-config-below-a-kaal-folder.md), RED today: with a package config and a config at `.kaal/changes/releases/.kaal/config/release.conf`, the real command accepts a pull request into `kaal/releases/x` that carries a package path and its ACT file. The same file holds the guards, GREEN before and after: an ACT path of another capability stays refused, a symlinked folder is never followed so its config is not read, and a symlink on a config location below a `.kaal` folder is UNKNOWN (RED today as well, since the location is not looked at). Engineering's TC653 reads the same real command against the same shape and turns GREEN with the DO.

[TC29](gaps/GAP2-sync-into-a-collector.case.test.ts) verifies [GAP2](gaps/GAP2-sync-into-a-collector.md), RED today: a SYNC of main into `kaal/releases/x` passes carrying a releases path and a tests path. Guards GREEN before and after: the same two paths in a pull request that is not a SYNC stay refused, a SYNC into `main` is refused, and a path whose config has no SYNC route cannot ride a SYNC. Engineering's TC652 reads the same.

[TC30](gaps/GAP3-sync-without-paths.case.test.ts) verifies [GAP3](gaps/GAP3-sync-without-paths.md), RED today: `--sync` with no path is PASS with no paths. A guard GREEN before and after: no path without `--sync` stays UNKNOWN. `--sync` into `main` with no path is refused (RED today as well, it is UNKNOWN).

## Needs (stated, not placed)

Engineering: the package-route sources and the config for each capability's ACT folder (`engineering/13-source/packages/config/...`), their WIRE and the collector names, each with the Owner's own go. Nothing for CHANGES or PACKAGES.

## Decision for the Owner

This answers BLK2 by discovery, so the ACT folder stays where it is and each capability's folder declares its own route. The alternative, one config for all of `.kaal/changes` with a `delegate` of its child folders, needs a new concept (the follow-up Engineering names) and is not planned here. If the Owner prefers it, this Change is replaced, not extended.

## Owner decision on GAP3

An empty SYNC passes only because the consumer's `--sync` says the head is main merged in. If the Owner prefers that an empty SYNC stay UNKNOWN, the consumer must skip the row for an empty changed set instead; that is Engineering's choice, not RELEASES'. Only the GAP3 Case changes.

## Not here

No WIRE, ruleset, tag or publication; no BLK3 (exactly one segment, Engineering's prototype); no change to `status`, `check`, `next` or `composition`; no `delegate`.
