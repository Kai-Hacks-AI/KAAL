# DO - kaal-plans CHG10: PLANS declares its consumer AGENTS.md

Implements the [CHG10 PLAN](../../../../../../../packages/kaal-plans/02-changes/CHG10/plan.md) ([#4975](https://github.com/Kai-Hacks-AI/KAAL/pull/4975)). `kaalBuild.agents.source` names `13-source/agents/AGENTS.md`, a consumer file that links `skills/kaal-plans/SKILL.md` and restates neither the Skill nor the command contract. The development `AGENTS.md` at the package root (REQ14) is unchanged. GAP1 and its change Case TC40 stay through the DO and retire at the ACT. No Case text was changed in the DO. The REQ17 index row in `requirements.md`, dropped by SYNC #4983, is restored in a separate amendment.

Not claimed: that Pick delivers the file is PACKAGES' to report. Observed in a scratch copy only: Pick of the package reports `ready-to-pack` with no advisory, and the packed tarball holds `AGENTS.md` with the consumer text beside `skills/kaal-plans/`.

Execution evidence (Node 24): `npm run test:source`: 51 tests, 51 pass, 0 fail, TC39 among them. `npm run test:changes`: 29 tests, 2 pass, 5 fail, 20 skipped, 2 todo; the 5 failures are the old C1 work (G2, G3, B1, B3, B4), RED by design and unchanged, and TC40 passes.
