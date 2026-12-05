# Release readiness - PLANS 0.0.1-rc.0

A living record, not a PLAN and not a backlog. Shared gates are referenced, not copied. Deferred requirements do not block rc.0 when the delivered scope is coherent, verified and useful.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`. Publication is Kai's decision.

## Delivered scope

On main: intent, REQ1 to REQ11, NFR1, Cases P1 to P10, and the C1 to C3 plans.
On the collector `kaal/engineering/kaal-plans-c1` (not yet promoted): the C1 DO, meaning the `kaal-plans ready` script, the Skill, and the package entry. Blocks BLK1 to BLK4 are GREEN.

## Outstanding Changes

- BLK5: the Skill built into `dist/skills/kaal-plans/`. It needs a PACKAGES Observer report for supplier Case TC11 and the `kaalBuild.skill` declaration.
- BLK6: the registry places the installed Skill. It needs BOOTS C5 Cases TC5 and TC6 on main and an Observer report.
- GAP2: Cases ship as compiled `.js`. GAP3: the Skill is deployed and evaluated (RH1 rehearsal).
- SHARES alignment: `kaal-plans ready` exits 0 ready, 1 not ready or UNKNOWN, 2 for a bad file or arguments. The SHARES contract is 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR, with one `kaal-shares/result@1` line. It differs, and the change needs a PLAN amendment to REQ4 first.

## Dependencies

- Runtime: none yet. The SHARES contract and library are a candidate dependency.
- Build and publication: PACKAGES (Pick, Pack, Ship, Confirm). Placement: BOOTS.

## Shared gates (see the owning capability)

| Gate | Owner | State for PLANS |
| --- | --- | --- |
| S Ship and Confirm | PACKAGES | pending |
| T tag protection and operational tag creation | Engineering | pending |
| G CI evidence | Engineering | pending |
| Publish go | Kai | pending |

## Publication status

Not published. Readiness is not established: Cases are not GREEN on main.
