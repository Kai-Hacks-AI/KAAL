# PLAN - kaal-tests CHG10: run and the other commands exit through SHARES

See the capability [PLAN](../../../../../../../packages/kaal-tests/02-changes/CHG10/plan.md). It answers the exit-code finding of the independent evaluation (#4086, run 261205-02): `run`, usage errors and a failing scan still use the old codes, and the Skill documents them.

## Records

- REQ20 and its target Case TC63, GAP1 and its change Case TC64. Both are RED for the right reason: `run` exits 1, 3 and 2 where SHARES says 2, 2 and 3. One TC63 test (the output is still printed) passes today.
- `verify` and `observer@1` are untouched; `observe` keeps its alias behaviour.
- The DO reconciles every consumer that calls `run` first. No DO, WIRE or publication.
