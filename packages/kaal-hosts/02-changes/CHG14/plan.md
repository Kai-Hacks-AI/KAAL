---
id: CHG14
guid: 6189855c-dad1-4287-b03b-ba4c99ac93dc
---
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 4f3ba55b-0448-4766-a9eb-674c5589d774
    kind: planned
    reason: GAP1 - HOSTS has no lock file, compiler or build script; RED until the CHG14 DO
  - guid: 1e0f07bc-e2f8-48e2-9628-c600e9cff918
    kind: planned
    reason: GAP2 - HOSTS has no test script; RED until the CHG14 DO
---

# PLAN - HOSTS builds itself and tests itself

## Why

Kai (2026-12-08): the three-operating-system evidence of HOSTS must work with nothing but HOSTS itself. Today a fresh checkout of `packages/kaal-hosts` cannot run its own Cases: there is no lock file, no compiler of its own, no `build` script and no `test` script, so plain `node --test` fails on every Case that imports the package because `dist` is not built (8 pass and 18 fail on cf762d06). Engineering's workflow (CHG21) runs `npm ci --ignore-scripts`, `npm run build` and `npm test` in the package on each operating system at the promotion commit. HOSTS delivers the package side of that.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-cannot-build-itself.md) | No lock file, no compiler, no `build` script. | A lock file, a locked compiler (and Node types) as devDependencies, and a `build` script that compiles `13-source` to `dist`. |
| [GAP2](gaps/GAP2-hosts-cannot-test-itself.md) | No `test` script. | `test` is plain `node --test`. |

## What the DO does

- Adds `devDependencies` `typescript` 5.9.3 and `@types/node` 24.19.4 (the versions PACKAGES pins), both exact, and the `package-lock.json` that pins them.
- Adds the scripts `build` (`tsc -p tsconfig.json --outDir dist`) and `test` (`node --test`).
- Changes nothing in the shipped package: `files`, `exports` and the `kaalBuild` declaration stay as they are, and dev dependencies are not published.

## Not here

The workflow that runs it (Engineering CHG21), any WIRE, ruleset, tag or publication, and the release blocks of CHG9.
