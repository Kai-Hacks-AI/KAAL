---
id: CHG10
guid: 6c62ad37-c443-4de3-98b7-74e6f042fc1c
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 9a2111d4-a0af-44d6-81a0-7b35917d513e
    kind: planned
    reason: GAP1 - The installed `kaal-hosts` command cannot run; RED until the CHG10 DO lands it
  - guid: a1ab2b94-b2fe-4a62-8693-bba354daa2a2
    kind: planned
    reason: GAP2 - The package carries no README, LICENSE or AGENTS.md; RED until the CHG10 DO lands it
  - guid: 72f1507b-71b7-4128-945d-682f79e62efc
    kind: planned
    reason: GAP3 - SHARES is bundled, not a normal dependency; RED until the CHG10 DO lands it
  - guid: d4dfd268-df2d-4f0b-985b-0bdcc5be9cfe
    kind: planned
    reason: GAP4 - The readiness record is stale; RED until the CHG10 DO lands it
---

# PLAN - The HOSTS package is complete for rc.0

## Why

CHG9 states what HOSTS expects before its first release, and BLK7 asks that the package a person installs is complete. These are the HOSTS-owned gaps found when reading the package for rc.0 (Kai, 2026-12-07: first foundations, even as a weak rc.0). A PLAN only: the DO is small and follows.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-bin-is-not-runnable.md) | `kaal-hosts` has no `#!/usr/bin/env node` line, so the bin that npm installs does not run on a Unix host. | The first line of the source of the bin is `#!/usr/bin/env node` (SHARES' `cli.ts` does the same). |
| [GAP2](gaps/GAP2-package-files-missing.md) | The package folder holds no `README.md`, `LICENSE` or `AGENTS.md`, which SHARES has, and `files` ships only `dist/`. | The package folder holds README.md, LICENSE and AGENTS.md, and `files` of `package.json` lists AGENTS.md. |
| [GAP3](gaps/GAP3-shares-is-bundled.md) | `package.json` lists `@kaihacksai/kaal-shares` in `bundleDependencies`, the interim decision of 2026-12-05. | SHARES is a normal dependency (Kai, 2026-12-07): `bundleDependencies` is gone. Blocked by CHG9 BLK3 (SHARES rc.0 on npmjs). |
| [GAP4](gaps/GAP4-readiness-record-is-stale.md) | `14-operations/release-readiness.md` still says there is no `package.json` and that HOSTS is not on the BOOTS path. | The record names the next version of `package.json` and no longer says there is no `package.json`. |

## Order

GAP1, GAP2 and GAP4 can be done now. GAP3 is blocked by CHG9 BLK3 (SHARES rc.0 published on npmjs): until then `bundleDependencies` stays, because the package could not be installed without it. Its change Case TC40 stays RED until then, which is a planned RED of a change context.

## Not here

Pick and Pack passing for HOSTS (PACKAGES, CHG9 BLK4) and anything publication, tag, WIRE or ruleset.
