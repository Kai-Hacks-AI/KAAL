# DO - kaal-plans CHG11: the PLANS command speaks the SHARES contract

Implements the [CHG11 PLAN](../../../../../../../packages/kaal-plans/02-changes/CHG11/plan.md) ([#5000](https://github.com/Kai-Hacks-AI/KAAL/pull/5000), amended by [#5003](https://github.com/Kai-Hacks-AI/KAAL/pull/5003)). `kaal-plans ready` prints one `kaal-shares/result@1` as its last stdout line (the former report under `detail.report`) and exits 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR. `--json` is removed, `help` stays plain text, and `@kaihacksai/kaal-shares` is declared in `dependencies` (nothing bundled or vendored). The Skill text follows the new command line. GAP1 and its change Case TC44 stay through the DO and retire at the ACT. No Case text was changed in the DO.

Not claimed: the RH2 scorer still reads the old output and is reconciled in a separate PLAN before any re-pin. Observed in a scratch copy only: Pick reports `ready-to-pack` with no advisory, and the packed command, installed in a fresh consumer, prints the envelope with outcome FAIL for the red fixture.

Execution evidence (Node 24): `npm run test:source`: 61 tests, 61 pass, 0 fail, TC41, TC42 and TC43 among them. `npm run test:changes`: 29 tests, 2 pass, 5 fail, 20 skipped, 2 todo; the 5 failures are the old C1 work (G2, G3, B1, B3, B4), RED by design and unchanged, and TC44 passes.
