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
- Update discovery from npmjs, a declared Skill location, an `init` upgrade path: not started.
- CHG6, dispatch of registered capability commands (`kaal <name> help` preserves the authoritative `kaal-<name> help`): PLAN #3996, outside rc.0, blocked on C5, SHARES and HOSTS.

## Open Owner decision: help in rc.0

Every capability must provide `help` (SHARES convention). rc.0 delivers `init` and `install` and no `kaal help` or `kaal --help`, so BOOTS does not yet meet it. The CPO recommends a basic `kaal help` in rc.0, subject to the Owner's decision, or an explicit release exception. Either keeps rc.0 coherent: (a) add a small Change for a basic `kaal help` before publication, or (b) publish rc.0 with a stated exception and deliver it in the next candidate. Pending the Owner's decision.

## Dependencies

- PACKAGES: Pick and Pack (on main), Ship and Confirm (planned), package identity (C9, in flight).
- For CHG6 only, not rc.0: SHARES (command contract and help), HOSTS (platform launching).
- No dependency on TESTS, CONTROLS, GUARDS or GUIDES at runtime.

## Shared gates (see the owning capability)

| Gate | Owner | State for BOOTS |
| --- | --- | --- |
| S Ship and Confirm | PACKAGES | pending |
| T tag protection | Engineering (ruleset) | pending, ruleset promotion first |
| T operational tag creation | HOSTS | pending |
| G CI evidence | Engineering | not in place for BOOTS: no workflow on main runs the BOOTS Cases (CI runs the legacy Guard suites). Until Engineering wires it, which needs the Owner's WIRE authorization, the evidence for rc.0 is the Case runs recorded in the DO notes (`.kaal/changes/boots/26/12/04/`) |
| Publish go | Kai | pending |

## Publication status

Not published. rc.0 is promoted to main (#3927). Nothing is published until Kai's explicit go.
