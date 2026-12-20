# DO - kaal-plans CHG8: PLANS declares its Skill in the build

Implements the [CHG8 PLAN](../../../../../../../packages/kaal-plans/02-changes/CHG8/plan.md) ([#4922](https://github.com/Kai-Hacks-AI/KAAL/pull/4922)). The build declares `kaalBuild.skill {name: "kaal-plans", source: "13-source/skill"}`, `files` lists `skills/kaal-plans/` and no longer lists the source folder. GAP1 and its change Case TC34 stay through the DO and are retired at the ACT. No Case text was changed in the DO.

Not claimed: BLK1 (Pick assembles the Skill) and BLK2 (consumer AGENTS.md convention) stay UNKNOWN; the assembled `skills/kaal-plans/` is not verified here, and the delivered AGENTS.md is a separate Change.

Execution evidence (Node 24): `npm run test:source`: 46 tests, 46 pass, 0 skipped, 0 fail, TC33 among them. `npm run test:changes`: 29 tests, 2 pass, 5 fail, 20 skipped, 2 todo; the 5 failures are the old C1 work (G2, G3, B1, B3, B4), RED by design and unchanged, and TC34 passes.
