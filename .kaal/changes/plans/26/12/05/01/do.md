# DO - kaal-plans C1: readiness script, Skill and package entry

Implements the [C1 PLAN](../../../../../../../packages/kaal-plans/02-changes/C1/plan.md). Adds the readiness script `13-source/scripts/kaal-plans.ts` (`kaal-plans ready <change-dir> --results <results.json> [--json]`: ready, not ready or UNKNOWN; exit 0, 1, 2; writes no status), the Skill `13-source/skill/SKILL.md`, and `package.json` with the build declared through PACKAGES (`kaalBuild`, output `dist`, bin `kaal-plans`). P4 and P8 are GREEN. G1 and G7 are closed and removed with their change Cases. No Case text was changed in the DO.

Open: G2 (the Cases ship as compiled `.js`: the Cases name `kaal-plans.ts` and read data fixtures, which a build does not copy) and G3 (the Skill is not deployed: the installer reads `skills/<skill>/SKILL.md`, the reference lives at `13-source/skill`).
