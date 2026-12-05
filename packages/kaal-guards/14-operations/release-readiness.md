# kaal-guards 0.0.1-rc.0 readiness

A living record, not a PLAN or a backlog. Readiness is not completeness: deferred scope does not block rc.0 when the delivered scope is coherent, verified and useful.

## Delivered scope

Nothing delivered yet. Target: `kaal-guards protect <subject>` exercises the safeguards that `guards.json` declarations assign to a subject, reports what ran and captures their results uninterpreted. Missing evidence is UNKNOWN. No judging, no wiring.

## Outstanding Changes

- [CHG1](../02-changes/CHG1/plan.md): the protect command (PLAN open in #3983, DO next).

## Deferred

CI and Git hook wiring (a WIRE, needs Kai's go; appears in GitHub under the check-name prefix `KAAL guards`), migration of the legacy Guard.

## Blocks

BLK1 (SHARES contract library), BLK2 (SHARES exit code to outcome), BLK3 (HOSTS runs a command line); see [CHG1](../02-changes/CHG1/plan.md).

## Dependencies

Suppliers only: HOSTS (OS-specific execution, Git, GitHub) and SHARES (common command semantics, exit codes). Independent of the functional capabilities. Engineering may wire TESTS directly where needed, so GUARDS is not a circular dependency of its own delivery. The GUARDS DO waits on the SHARES DO (#3993); GUARDS defines no exit codes of its own.

## Shared gates (referenced, not duplicated)

- S: PACKAGES Ship and Confirm.
- T: tag protection, including operational tag creation.
- G: CI evidence for this package (not GUARDS itself).
- Kai's go to publish.

## Publication status

Not published.
