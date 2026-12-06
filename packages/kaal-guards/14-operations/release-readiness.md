# kaal-guards 0.0.1-rc.0 readiness

A living record, not a PLAN or a backlog. Readiness is not completeness: deferred scope does not block rc.0 when the delivered scope is coherent, verified and useful.

## Delivered scope

Nothing delivered yet. Target: `kaal-guards register` and `kaal-guards trace <check>` over `guards.json` protection points, with standalone help. Facts only: no judging, no enforcement, no wiring.

## Outstanding Changes

- [CHG1](../02-changes/CHG1/plan.md): the protection register (PLAN open).
- CHG2 (later): `protect <subject>` runs declared safeguards; earlier PLAN on collector `kaal-guards-c1`, to be renumbered.

## Deferred

CI and Git hook wiring (a WIRE, needs Kai's go; appears in GitHub as workflow `KAAL guards` with jobs named `protect <name>`), reading live platform state through HOSTS, migration of the legacy Guard.

## Dependencies

Suppliers only: HOSTS (OS-specific execution, Git, GitHub) and SHARES (common result and exit codes), bundled from the verified local tarball until npmjs. Independent of the functional capabilities.

## Shared gates (referenced, not duplicated)

- S: PACKAGES Ship and Confirm.
- T: tag protection, including operational tag creation.
- G: CI evidence for this package.
- Kai's go to publish.

## Publication status

Not published.
