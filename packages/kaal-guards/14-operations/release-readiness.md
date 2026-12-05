# kaal-guards 0.0.1-rc.0 readiness

A living record, not a PLAN or a backlog. Readiness is not completeness: deferred scope does not block rc.0 when the delivered scope is coherent, verified and useful.

## Delivered scope

Nothing delivered yet. Target: `kaal-guards run [<folder>]` finds `guards.json` declarations, runs what they declare, reports what ran and passes exit codes through. Missing evidence is UNKNOWN. No judging, no wiring.

## Outstanding Changes

- [CHG1](../02-changes/CHG1/plan.md): the run command (PLAN open in #3983, DO next).

## Deferred

CI and Git hook wiring (a WIRE, needs Kai's go; appears in GitHub under the check-name prefix `KAAL guards`), migration of the legacy Guard.

## Dependencies

No KAAL package. Engineering may wire TESTS directly where needed, so GUARDS does not become a circular dependency of its own delivery.

## Shared gates (referenced, not duplicated)

- S: PACKAGES Ship and Confirm.
- T: tag protection, including operational tag creation.
- G: CI evidence for this package (not GUARDS itself).
- Kai's go to publish.

## Publication status

Not published.
