# DO - kaal-plans CHG7: PLANS answers the first step of BASS

Implements the [CHG7 PLAN](../../../../../../../packages/kaal-plans/02-changes/CHG7/plan.md) ([#4898](https://github.com/Kai-Hacks-AI/KAAL/pull/4898)). The package has an `AGENTS.md` at its root, listed in `files`, that points to the Skill source by a link that resolves and restates neither the Skill nor the command contract. GAP1 and its change Case TC32 stay through the DO and are retired at the ACT. No Case text was changed in the DO.

The link resolves in the source only. The Skill is not yet part of the built package, so the installed link is not verified and package readiness is not claimed; declaring the Skill in the build is a separate Change.

Execution evidence (Node 24): `npm run test:source`: 44 tests, 44 pass, 0 skipped, 0 fail, TC31 among them. `npm run test:changes`: 27 tests, 2 pass, 5 fail, 18 skipped, 2 todo; the 5 failures are the old C1 work (G2, G3, B1, B3, B4), RED by design and unchanged, the CHG4 release blocks are UNKNOWN, and TC32 passes.
