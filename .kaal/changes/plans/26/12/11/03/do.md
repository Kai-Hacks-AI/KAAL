# DO - kaal-plans CHG9: the PLANS command answers help

Implements the [CHG9 PLAN](../../../../../../../packages/kaal-plans/02-changes/CHG9/plan.md) ([#4957](https://github.com/Kai-Hacks-AI/KAAL/pull/4957)). `kaal-plans help`, `--help` and `-h` print plain text on stdout and exit 0, with no file read and nothing written. The text names the command, its purpose and usage, says what `ready` reads, prints and judges, and refers to `kaal-shares help` for the exit codes. Wrong usage is unchanged (usage line, exit 2). GAP1 and its change Case TC38 stay through the DO and retire at the ACT. No Case text was changed in the DO.

Execution evidence (Node 24): `npm run test:source`: 49 tests, 49 pass, 0 fail, TC37 among them. `npm run test:changes`: 29 tests, 2 pass, 5 fail, 20 skipped, 2 todo; the 5 failures are the old C1 work (G2, G3, B1, B3, B4), RED by design and unchanged, and TC38 passes.

For the usefulness review the CPO asked for: the help text is in `13-source/scripts/kaal-plans.ts` (`HELP`); the Cases judge only that it exits 0, is non-empty, leaves stderr empty and names `kaal-plans` and `kaal-shares`.
