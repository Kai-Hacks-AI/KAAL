# ACT - kaal-tests CHG9: the report names its subject

This retrospective covers [CHG9](../../../../../../../packages/kaal-tests/02-changes/CHG9/plan.md), planned in [#4117](https://github.com/Kai-Hacks-AI/KAAL/pull/4117), for BOOTS finding F7.

## Liked

A need from another capability became one additive field without touching the schema name, the exit mapping or any consumer. Two of the target Case's tests passed before the DO for the wrong or neutral reason (no subject without options, and a malformed subject refused because the option was unknown), which the PLAN said openly.

## Learned

- A report can be bound to a release only by what the consumer declares, because TESTS has no Git behaviour and its Cases run against sources, not tarballs.
- The declared subject is not verified identity; the consumer establishes correspondence (CPO).

## Lacked

BOOTS' release Cases must treat a report without a matching subject as UNKNOWN; that rule is theirs. No verification of the revision or digest exists anywhere yet.

## Longed For

The CHG9 promotion, then the `run` exit codes (SHARES mapping) after BOOTS, and the removal of `observe` before stable `0.0.1`.

## Closed

CHG9 is closed on its collector. No npmjs publication, ruleset, WIRE or migration was done or implied.
