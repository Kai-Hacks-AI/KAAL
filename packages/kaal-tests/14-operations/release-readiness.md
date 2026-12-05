# kaal-tests release readiness for 0.0.1-rc.0

A living record, not a PLAN or a backlog. Readiness is not completeness: a deferred requirement does not block `0.0.1-rc.0` when the delivered scope is coherent, verified and useful. Shared gates are referenced, not copied.

## Delivered scope (on main)

- `kaal-tests run`, `check-test-cases` and `observe <guid>` / `observe --record` with the versioned Observer report `kaal-tests/observer@1` (C2, C4, C5).
- The Skill, with the reading rules (UNKNOWN never GREEN) and the Case standard, retained eval runs RH0 261204-03 to -05 (N=1, exploratory).
- The `T` id family and `case-id-invalid` (CHG6).

## Outstanding Changes

- CHG7: `verify` as the public command, `observe` kept as a temporary alias until before stable (PLAN; blocked on SHARES BLK1 only).
- C1: discovery, the tracer and the shippable package (PLAN only; blocked until supplier blocks are GREEN on main).
- Registered help (`kaal tests help` may enrich, but must not contradict or omit, the authoritative `kaal-tests help`): registered-help integration scope (BOOTS CHG6, Engineering wiring); it does not block standalone TESTS. Registration stays optional.
- C3: observing an eval for REVIEWS (PLAN only; follows the CHANGES C1 DO).

## Dependencies

- Needs from SHARES (BLK1 in CHG7): the command contract (exit codes, structured output, diagnostics) and help (`isHelpRequest`, `helpText`). Until it lands `verify` and `observe` keep today's behaviour.
- No implementation dependency on another functional capability. HOSTS owns OS, Git and GitHub; TESTS has none of those.

## Publication status

Not published. Next version `0.0.1-rc.0` (`@kaihacksai/kaal-tests`).

## Shared gates (referenced)

- S Ship and Confirm: PACKAGES.
- T tag protection, including operational tag creation.
- G CI evidence (not GUARDS itself).
- Kai's publish go. No publication, WIRE or ruleset change is authorized here.
