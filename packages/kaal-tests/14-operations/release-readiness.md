# kaal-tests release readiness for 0.0.1-rc.0

A living record, not a PLAN or a backlog. Readiness is not completeness: a deferred requirement does not block `0.0.1-rc.0` when the delivered scope is coherent, verified and useful. Shared gates are referenced, not copied.

## Delivered scope (on main)

- `kaal-tests run`, `check-test-cases` and `observe <guid>` / `observe --record` with the versioned Observer report `kaal-tests/observer@1` (C2, C4, C5).
- The Skill, with the reading rules (UNKNOWN never GREEN) and the Case standard, retained eval runs RH0 261204-03 to -05 (N=1, exploratory).
- The `T` id family and `case-id-invalid` (CHG6).
- `verify <package-dir>` for the whole package, one `observer@1` report (CHG8).
- `verify <guid>` / `verify --record` as the public command, `observe` as deprecated alias, and `help` (CHG7), with eval runs 261205-01 and -02.
- The Skill leads with the way of working and the executable worked example, `AGENTS.md` points to it (CHG12, REQ19).
- Packaged by the PACKAGES standard (CHG13, REQ20): sources under `13-source/`, the build and the consumer `AGENTS.md` declared in `kaalBuild`, the script built to `skills/kaal-tests/scripts/kaal-tests.js` and named by `bin`.

## Outstanding Changes

- CHG14: the published SHARES dependency in place of the vendored tarball. CHG15: `verify self`, `verify standard`, outside-in Skill. CHG16: the BASS eval definition.
- Removing the `observe` alias before stable `0.0.1` (its own Change).
- C1: discovery, the tracer and the shippable package (PLAN only; blocked until supplier blocks are GREEN on main).
- Registered help (`kaal tests help` may enrich, but must not contradict or omit, the authoritative `kaal-tests help`): registered-help integration scope (BOOTS CHG6, Engineering wiring); it does not block standalone TESTS. Registration stays optional.
- C3: observing an eval for REVIEWS (PLAN only; follows the CHANGES C1 DO).

## Dependencies

- Engineering runs the packaged TESTS (BLK2 in CHG13, supplier Engineering TC645 CHG51); there is no source-path forwarder.
- Needs from SHARES (BLK1 in CHG7): the command contract (exit codes, structured output, diagnostics) and help (`isHelpRequest`, `helpText`). SHARES CHG1 is on main and its Cases are GREEN once built. TESTS consumes SHARES as a bundled dependency (`vendor/`, PACKAGES pattern); the tarball is the verified one PACKAGES vendored (same integrity), replaced by the npmjs dependency when that lands.
- No implementation dependency on another functional capability. HOSTS owns OS, Git and GitHub; TESTS has none of those.

## Publication status

Not published. Next version `0.0.1-rc.0` (`@kaihacksai/kaal-tests`).

## Shared gates (referenced)

- S Ship and Confirm: PACKAGES.
- T tag protection, including operational tag creation.
- G CI evidence (not GUARDS itself).
- Kai's publish go. No publication, WIRE or ruleset change is authorized here.
