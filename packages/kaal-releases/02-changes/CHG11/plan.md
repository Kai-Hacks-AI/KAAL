---
id: CHG11
guid: 6d6362ce-4399-4245-8992-92cec6e2b345
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 60a3096d-8aa6-424c-9b95-ac741c5cbf0f
    kind: planned
    reason: GAP1 - a route config below a .kaal folder is never discovered; RED until the CHG11 DO
---

# PLAN CHG11 - a route config may sit inside a `.kaal` folder (the retrospective folder of a capability)

## Why

Engineering's package-routes PLAN (CHG54, collector `kaal/engineering/package-routes`) found BLK2 by running the real command: once a package declares `any -> kaal/<cap>/* -> main`, the step `kaal/<cap>/*` is reserved for that package's paths, and the ACT files of the package, `.kaal/changes/<cap>/...`, are ungoverned, and an ungoverned path cannot use a reserved step. Every ACT pull request into a collector would be refused. A config placed at `.kaal/changes/<cap>/.kaal/config/release.conf` would govern them, but `route` never finds it: discovery stops at every `.kaal` folder, reading only its `config/release.conf` and never descending, so a config below a `.kaal` folder does not exist for it. The place of the ACT folder is not RELEASES' to move; how configs are discovered is. This PLAN answers BLK2 (guid `8ce053cf-6dab-470d-bbf1-161828f86c34`, Engineering's TC653) from the discovery side only, and leaves BLK1 (a SYNC into a collector) and BLK3 (a step that names exactly one segment) to Engineering's prototype as the coordinator asked.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-config-below-a-kaal-folder.md) | `route` reads the config of a folder at `<folder>/.kaal/config/release.conf` and never looks inside a `.kaal` folder, so `.kaal/changes/<cap>/.kaal/config/release.conf` is not found and the ACT path stays ungoverned. | REQ3 amended (guid `34c6fd5a-e37b-44d4-92f7-67210b03aec3`, named by the gap): discovery also finds a config in a folder below a `.kaal` folder, and a path under that folder is governed by it like any other. |

## What the DO does

- Lets discovery walk the real directories inside a `.kaal` folder, except its `config` folder, so a folder such as `.kaal/changes/<cap>` can carry its own `.kaal/config/release.conf`. Such a config governs the paths below its folder and the nearest config still wins, bottom-up, exactly as for every other folder.
- Changes nothing else about a config: the same grammar, the same reserved steps, the same tightening rule against the nearest ancestor config (a config below a `.kaal` folder with no ancestor config has nothing to tighten), the same fail-closed rules. A symlink on any part of a config location below a `.kaal` folder is UNKNOWN naming it; a symlinked folder is never followed, so a config behind it is not read and its paths stay ungoverned (refused on a reserved step).
- Reads from main only, as today, so a delivery cannot declare the route of its own paths.
- Amends REQ3 (one sentence) and its permanent Case TC7 on touch, documents the discovery rule in the Skill, and adds nothing else. The command stays content-blind and reads no Git.

## Test Cases

[TC28](gaps/GAP1-config-below-a-kaal-folder.case.test.ts) verifies [GAP1](gaps/GAP1-config-below-a-kaal-folder.md), RED today: with a package config and a config at `.kaal/changes/releases/.kaal/config/release.conf`, the real command accepts a pull request into `kaal/releases/x` that carries a package path and its ACT file. The same file holds the guards, GREEN before and after: an ACT path of another capability stays refused, a symlinked folder is never followed so its config is not read, and a symlink on a config location below a `.kaal` folder is UNKNOWN (RED today as well, since the location is not looked at). Engineering's TC653 reads the same real command against the same shape and turns GREEN with the DO.

## Needs (stated, not placed)

Engineering: the package-route sources and the config for each capability's ACT folder (`engineering/13-source/packages/config/...`), their WIRE and the collector names, each with the Owner's own go. Nothing for CHANGES or PACKAGES.

## Decision for the Owner

This answers BLK2 by discovery, so the ACT folder stays where it is and each capability's folder declares its own route. The alternative, one config for all of `.kaal/changes` with a `delegate` of its child folders, needs a new concept (the follow-up Engineering names) and is not planned here. If the Owner prefers it, this Change is replaced, not extended.

## Not here

No WIRE, ruleset, tag or publication; no BLK1 or BLK3; no change to `status`, `check`, `next` or `composition`; no `delegate`.
