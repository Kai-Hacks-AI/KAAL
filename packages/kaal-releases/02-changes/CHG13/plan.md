---
id: CHG13
guid: 87ad42a7-ca51-425f-8ea6-f5754fade2f8
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 3e410d0d-fe10-495b-9e1d-ec34958fefb9
    kind: planned
    reason: GAP1 - the first route config of a folder is refused on wire/*; RED until the CHG13 DO
---

# PLAN CHG13 - the first route config of a folder may ride `wire/*`

## Why

Engineering (12-13): Kai chose that RELEASES lets a folder's first route config ride `wire/*`. Today `route` refuses it. WIRE #5073 delivers `.agents/.kaal/config/release.conf` and `.claude/.kaal/config/release.conf`: from `wire/x` the real command answers `route: FAIL (... ungoverned path on reserved step wire/*)`, while the same paths pass from an ordinary branch (`PASS (2 paths, 0 governed)`). The folder has no config, so its paths are ungoverned, and an ungoverned path cannot use a reserved step; `.github` reserves `wire/*`. The same holds for every folder that wants its first route (the package configs of CHG54, `.githooks`, planning scope). CHG11 does not cover it: it finds configs below a `.kaal` folder and judges a SYNC; it never changes how an ungoverned path meets a reserved step.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-first-config-on-wire.md) | A route config that does not exist yet on main is an ungoverned path, refused on a reserved step, so a folder's first config cannot ship on `wire/*`. | REQ3 amended (guid `34c6fd5a-e37b-44d4-92f7-67210b03aec3`, named by the gap): an added `<folder>/.kaal/config/release.conf`, which does not exist on main and which no config governs, fits the hop `wire/* -> main`; once on main its routes govern the folder, and an existing config stays governed by its own routes. |

## What the DO does

- Recognises a path as a first config when all of these hold: it is exactly `<folder>/.kaal/config/release.conf` (also below a `.kaal` folder), the file does not exist on main, and no config at or above its folder governs it. Such a path is not an ungoverned path on a reserved step; it fits when `--from` matches `wire/*` and `--into` is `main`, and is otherwise judged as today (refused on a reserved step it does not belong to, passed from an unreserved branch).
- Changes nothing for an existing config: it governs its own file by its own routes (nearest config, as today), so an edit from `engineering/x` fails where `wire/*` is the route, and an edit from `wire/x` passes. A config path that is not exactly the config file (another file in `.kaal/config`, another name) is not a first config. A first config in a folder an ancestor config governs is judged by that ancestor (the rule applies only when nothing governs it).
- Content-blind, as before: the command does not read the delivery's config; Engineering and the DO of that WIRE validate its content, and the new routes govern the folder only once it is on main.
- Amends REQ3 by the sentences above and its permanent Case TC7 on touch, and documents the rule in the Skill. Nothing else.

## Test Cases

[TC32](gaps/GAP1-first-config-on-wire.case.test.ts) verifies [GAP1](gaps/GAP1-first-config-on-wire.md), RED today: with `.github` reserving `wire/*`, two first configs (`.agents/.kaal/config/release.conf`, `.claude/.kaal/config/release.conf`) pass from `wire/x` into `main`. Guards GREEN before and after: the same config edited later (it exists on main with `any -> wire/* -> main`) fails from `engineering/x` and passes from `wire/x`; another file of the new folder rides with it only on an unreserved branch (still refused on `wire/x`); a non-config file name is not a first config; a first config does not ride `wire/x` into a collector.

## Owner decision

The step name `wire/*` is stated in the command as the route of a first config (Kai's choice). If a later Change lets a config name that route itself, this constant becomes configuration; not planned here.

## Needs (stated, not placed)

Engineering: presenting the result, validating the content of the first config in the WIRE, and the WIRE #5073 itself with the Owner's go. No WIRE, ruleset, tag or publication here.

## Not here

No `delegate`, no SYNC change, no change to `NO_PATHS`, to discovery or to the complete-route rule of CHG12.
