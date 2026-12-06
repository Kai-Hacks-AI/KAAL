# ACT - kaal-tests CHG8: verify a whole package

This retrospective covers [CHG8](../../../../../../../packages/kaal-tests/02-changes/CHG8/plan.md), planned in [#4013](https://github.com/Kai-Hacks-AI/KAAL/pull/4013) and delivered in [#4017](https://github.com/Kai-Hacks-AI/KAAL/pull/4017) plus the Skill update.

## Liked

TESTS owns discovery and observation; the gate verdict stays with Engineering. Reusing `findCase` and `observeCase` kept `verify <package-dir>` small, and the five REQ18 tests went RED to GREEN without any Case change.

## Learned

- Negative evidence is not incomplete evidence: a RED Case that ran completely keeps the report complete.
- Refusing duplicate guids and reporting guid-less Cases by path keeps UNKNOWN visible instead of silently overwriting evidence.
- The Skill update and its eval re-run were bundled with the pending `case-id-invalid` rule to avoid a second eval.

## Lacked

`verify <guid>` and the SHARES exit codes (CHG7) are still blocked on SHARES. Registered help waits for BOOTS TC9.

## Longed For

The CHG8 promotion by the Promoting thread, then the CHG7 DO.

## Closed

CHG8 is closed on its collector. No npmjs publication, ruleset, WIRE or migration was done or implied.
