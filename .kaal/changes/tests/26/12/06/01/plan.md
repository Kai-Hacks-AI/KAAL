# PLAN - kaal-tests CHG9: the report names its subject

See the capability [PLAN](../../../../../../../packages/kaal-tests/02-changes/CHG9/plan.md). It answers BOOTS finding F7: an Observer report cannot be bound to a source revision or an artifact digest.

## Records

- REQ19 and its target Case TC61, GAP1 and its change Case TC62. Two of TC61's three tests already pass on main (no subject without the options, and a malformed subject is refused because `--revision` is not yet a known option); the carrying test and TC62 are RED for the right reason: the subject is not in the report.
- Declared, not discovered: TESTS has no Git behaviour and records the subject the consumer declares.
- The schema stays `kaal-tests/observer@1`, additive. No DO, WIRE or publication.
