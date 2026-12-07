# Release readiness - GUIDES 0.0.1-rc.0

A living record, not a PLAN and not a backlog. Shared gates are referenced, not copied. Deferred requirements do not block rc.0 when the delivered scope is coherent, verified and useful.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`. The first publish is Kai's manual go.

## Delivered scope (on main)

- C1: paired Skill evaluation method (REQ1, TC1), the `kaal-guides` Skill and `verify` wrapper over `agentskills validate`.

## In flight

- C2: ship `evals/` with the Skill, runs point at the exact evaluated Skill (REQ2). PLAN on the collector; BLOCKED on PACKAGES identity (BLK1) and LEARNS layout (BLK2).
- CHG3: result and help conformance with the SHARES contract (REQ3). PLAN raised; BLOCKED on SHARES delivered (BLK1).

## Outstanding (not part of rc.0 unless noted above)

- A CTO decision on the Skill digest contract before TC4 is strengthened.

## Dependencies

- SHARES (bundled from the verified local tarball, then npmjs); PACKAGES (identity, Pick and Pack); LEARNS (rehearsal layout).
- Shared gates: S Ship/Confirm (PACKAGES), T tag protection including operational tag creation, G CI evidence, and Kai's publish go.

## Publication status

Not published. `private: true`. No publication authorized.
