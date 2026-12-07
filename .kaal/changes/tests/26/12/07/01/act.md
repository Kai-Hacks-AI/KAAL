# ACT - kaal-tests CHG10: run and the other commands exit through SHARES

Delivered by the DO (#4234): `run` and usage errors exit through SHARES; TC63 and TC64 GREEN; TC45 reconciled; Skill exit-code section on the SHARES meaning; eval 261207-01 (8/8, N=1, exploratory).

Learned
- Node reports a file that registered no test as one passing entry named after the file, which is no evidence; `run` ignores it, so an empty file is UNKNOWN.
- Two TAP/spec reporters with a destination let `run` keep printing the output and still read facts.

Carried forward
- Promotion: TC37 must be reconciled against the final Skill (CPO); CHG9's run 261205-03 and CHG10's 261207-01 both pin it, so the later eval re-run of the combined Skill decides.
- The `observe` alias is the one tracked exception to the SHARES exit contract; removal is its own Change before stable `0.0.1`.
- BOOTS TC9 registered-help equivalence is still to be pinned once on main.
