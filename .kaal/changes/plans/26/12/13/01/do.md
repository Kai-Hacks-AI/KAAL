# DO - kaal-plans CHG12: the PLANS command lives in the Skill

Implements the [CHG12 PLAN](../../../../../../../packages/kaal-plans/02-changes/CHG12/plan.md) ([#5035](https://github.com/Kai-Hacks-AI/KAAL/pull/5035)). The Skill source moved to `13-source/skills/kaal-plans/` (`SKILL.md`, `references/`, `scripts/kaal-plans.ts`); `kaalBuild.skill.source`, `bin`, `files` and `tsconfig.json` follow it, and the development `AGENTS.md` names the new place. The command's code is unchanged. GAP1 and its change Case TC46 stay through the DO and retire at the ACT. No Case text was changed in the DO.

Not claimed: that Pick and Pack deliver the Skill is PACKAGES' to report. Observed in a scratch copy only: Pick reports `ready-to-pack` with no advisory, the packed tarball holds `skills/kaal-plans/scripts/kaal-plans.js` beside `SKILL.md` and `references/plan.md`, and the command installed from it in a fresh consumer prints help and the SHARES result.

Execution evidence (Node 24): `npm run test:source`: 64 tests, 64 pass, 0 fail, TC45 among them. `npm run test:changes`: 29 tests, 2 pass (TC46 among them), 5 fail, 20 skipped, 2 todo; the 5 failures are the old C1 work (G2, G3, B1, B3, B4), RED by design and unchanged.
