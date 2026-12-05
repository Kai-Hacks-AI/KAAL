# Release readiness - 0.0.1-rc.0

A living record, not a PLAN and not a backlog. Shared gates are referenced, not copied. Release readiness is not capability completeness: deferred requirements do not block rc.0 when the delivered scope is coherent, verified and useful.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`, as `package.json` on main says. The first publish is Kai's manual go.

## Delivered scope (on main)

- The `kaal` entry with `init`, built from TypeScript in `13-source` to `dist` through the PACKAGES declared build.
- `kaal install <package> <skill>` for packaged Skills, with discovery through the agent instructions.
- Ownership of the CASE standard (Capability, Agent, Skill, Exchange), written by `kaal init` to `.kaal/case/`.
- Cases TC1 to TC4 verify this through the packaged CLI, with no Git and no cross-package fixtures.

## Outstanding Changes (not part of rc.0)

- C5, the registry: `kaal init <package>`, `kaal place`, `kaal list --json`, complete Skill placement (LASER) and package identity preservation. PLAN is merged on the registry collector. The DO is blocked on BLK1 (PACKAGES package identity, TC8). Deferred by decision, rc.0 does not wait for it.
- Update discovery from npmjs, a declared Skill location, extensible `kaal` commands, an `init` upgrade path and `kaal --help`: not started.

## Dependencies

- PACKAGES: Pick and Pack (on main), Ship and Confirm (planned), package identity (C9, in flight).
- No dependency on TESTS, CONTROLS, GUARDS or GUIDES at runtime.

## Shared gates (see the owning capability)

| Gate | Owner | State for BOOTS |
| --- | --- | --- |
| S Ship and Confirm | PACKAGES | pending |
| T tag protection and operational tag creation | Engineering | pending |
| G CI evidence | Engineering | on main, runs the Cases |
| Publish go | Kai | pending |

## Publication status

Not published. rc.0 is promoted to main (#3927). Nothing is published until Kai's explicit go.
