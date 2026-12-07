---
id: RELEASE
guid: e08392b4-07f3-4642-b6fc-65266f2a64f0
---

# kaal-changes release readiness for 0.0.1-rc.0

A living record, not a PLAN or a backlog. Readiness is not completeness: a deferred requirement does not block `0.0.1-rc.0` when the delivered scope is coherent, verified and useful. Shared gates are referenced, not copied.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next` (`@kaihacksai/kaal-changes`), as `package.json` on main says.

## Delivered scope (on main)

- The Change container reference and the Skill, shipped at `skills/kaal-changes/`, declaring `change-container`, `element-identity` and `case-placement`.
- The conformance Cases K1 to K7, built from TypeScript to `dist` through the PACKAGES declared build, with the local checks on Node 24.
- Ids `CHG<n>`, `GAP<n>` and `BLK<n>` (REQ7) and the documented public `check(pkg?)`, which reports conformance facts and no verdict (REQ8), with TC1 to TC3 (CHG4).
- No command: the package has no `bin`. A consumer's Observer runs the shipped Cases, or reads the `check` facts.

## Outstanding Changes

- The container-standard Change has two gaps open (its build gap and its Skill-evaluation gap, G2 and G3) until real evidence exists: a consumer's run of the shipped `dist` Cases for G2, and graded RH1 rehearsal evidence for G3 (RH1 definition correction: PR #3840 on its collector). They are skipped as UNKNOWN until then, never GREEN.
- The three earlier Changes keep their `C<n>`, `G<n>` and `B<n>` ids until each is next touched (no sweep, guids preserved). The check reports them.
- Deferred, not part of rc.0: the Skill pointing at the public `check`, and any command surface (the RH2 external evaluation found the references check cannot apply to a package with no command; assessed as a false positive, no CLI added).

## Dependencies

- PACKAGES: Pick and Pack (on main) and the pinned `@types/node` supplied through Pick (PACKAGES' typings Change). Ship and Confirm are pending there.
- BOOTS places the Skill; GUIDES holds the evaluation method. Neither is a runtime dependency.
- No runtime dependency on TESTS, CONTROLS or GUARDS. A consumer composes them.

## Publication status

Not published. Nothing is published until Kai's explicit go.

## Shared gates (referenced)

- S Ship and Confirm: PACKAGES.
- T tag protection, including operational tag creation.
- G CI evidence (not GUARDS itself).
- Kai's publish go. No publication, WIRE or ruleset change is authorized here.
