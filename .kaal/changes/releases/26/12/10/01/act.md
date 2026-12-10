# ACT - kaal-releases CHG6: builds in a clean checkout

This retrospective covers [CHG6](../../../../../../../packages/kaal-releases/02-changes/CHG6/plan.md): the PLAN, which landed together with CHG5's in [#4619](https://github.com/Kai-Hacks-AI/KAAL/pull/4619), and the DO [#4638](https://github.com/Kai-Hacks-AI/KAAL/pull/4638), both on main. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

Engineering found the gap by trying the real workflow step and sent it as a block; the Owner's rule that Engineering wires nothing on main before the capability is ready turned a would-be broken check into a planned Change. The fix was two exact devDependencies, as HOSTS declares them, and no source change.

## Learned

- A Case run inside a developer's checkout hides a missing toolchain. The clean-copy Case (copy the package without `node_modules` and `dist`, then `npm ci --ignore-scripts && npm run build`) is what shows it, and it checks the built Skill as well as the command.
- The one TS2534 error was a symptom: with the Node type declarations installed it disappeared. Read the first error class before fixing the last.
- CHG4 made `test:source` work and still left the step before it, the build, broken. `verify` readiness is a chain; each link needs its own Case.
- The clean-build Case runs `npm ci` and so needs the network; it sits in `test:source` and `test:changes` as TC12 and TC11.

## Lacked

- Whether packages share one toolchain version is a PACKAGES question; this Change took the versions HOSTS declares and decided nothing more.
- The CHG6 debt marker in the approved `plan.md` still names TC11, now GREEN; it dies with the Change.

## Longed For

A package standard that makes "builds from a clean checkout" a check every package gets, not one each Change rediscovers.

## Closed

CHG6 is closed. Engineering's WIRE #4598 is no longer blocked by the build; whether and when to raise it again is Engineering's and the Owner's. No WIRE, ruleset, tag or publication was done or implied. CHG5 (release status) is a separate Change: its PLAN is on main and its DO waits on CHANGES defining the `release:` pointer and delivery verdict.
