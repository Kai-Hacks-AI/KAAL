---
id: CHG6
guid: acee1e3a-f338-4d72-b917-1d5a51aad55c
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 4b132d41-6bf5-419e-b586-757fc32789dc
    kind: planned
    reason: GAP1 - a clean checkout does not build; RED until the CHG6 DO
---

# PLAN CHG6 - kaal-releases builds in a clean checkout

## Why

Engineering's `KAAL releases` workflow (WIRE #4598, held) runs `npm ci --ignore-scripts && npm run build --if-present` before `verify releases`. On main that build exits 2: `tsc` reports 8 errors, mostly TS2591 (`process`, `node:fs`, `node:path` not found), because the package declares no `@types/node` and no `typescript`, and one TS2534 (a function returning `never` with a reachable end). The Cases pass only where a developer has these installed globally. Found by Engineering; I had met the same gap in CHG3 and carried it as an open question, which this Change closes. Kai (12-10): Engineering wires nothing on main before the capability is ready, so this blocks that WIRE.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-clean-build-fails.md) | `npm ci --ignore-scripts && npm run build` in a clean checkout exits 2. | REQ6 (guid `a32407ec-1a52-432a-baa1-2229d7d5daa5`, named by the gap): in a clean checkout of the package, `npm ci --ignore-scripts && npm run build` exits 0 and produces `dist/kaal-releases.js` and the built Skill (`dist/skills/kaal-releases/SKILL.md`). |

## What the DO does

Declares `typescript` and `@types/node` as devDependencies at the versions kaal-hosts already uses (5.9.3 and 24.19.4), with the lockfile, and removes the TS2534 error without changing what any command answers. It adds REQ6 and its permanent Case, which copies the package to a temp folder without `node_modules` and `dist` and runs the two commands. The existing Cases stay GREEN. It touches no command behaviour.

## Order with the WIRE

`test:source` is already on main (CHG4, TC9). What fails today is the step before it, the build, so this Change is what Engineering's WIRE #4598 waits for; the WIRE is not raised again until this DO is on main.

## Needs (stated, not placed)

Engineering: nothing new; the workflow's existing build step then succeeds. Whether packages share one toolchain version is a PACKAGES question, not decided here; this takes the versions HOSTS declares.

## Not here

No WIRE, ruleset or publication.
