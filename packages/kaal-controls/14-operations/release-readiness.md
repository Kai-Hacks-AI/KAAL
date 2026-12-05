# Release readiness - CONTROLS 0.0.1-rc.0

A living record, not a PLAN and not a backlog. Shared gates are referenced, not copied. Release readiness is not capability completeness: deferred requirements do not block rc.0 when the delivered scope is coherent, verified and useful.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`. Today `package.json` says `0.0.1`, `private: true`, from the legacy Controls; it is set to the rc.0 version, public, by the DO of CHG1 and by nothing else. The first publish is Kai's manual go.

## Delivered scope (on main)

Nothing of the new CONTROLS is on main yet. The legacy Controls content in this package (`00-changes`, `01-intent`, `skills/kaal-controls`) is not the rc.0 scope and is not reused without a clean refactor.

## Planned rc.0 scope

- CHG1: one `kaal-controls check` command. It reads one `kaal-tests/observer@1` report and one consumer-owned rule, and prints `PASS`, `FAIL` or `UNKNOWN` as a structured JSON result plus an exit code. It reads JSON only and imports nothing from TESTS or any other KAAL package. Missing, unreadable, foreign or incomplete evidence is `UNKNOWN`, never `PASS`. PLAN: `02-changes/CHG1/plan.md`, with requirements REQ1 to REQ7, gaps GAP1 to GAP7 and RED Cases (all RED today).
- The Skill that guides the judgment and a Case set that exercises PASS, FAIL and UNKNOWN through the packaged command only.

## Outstanding Changes (not part of rc.0)

- Replace Engineering's interim judge (`packages/kaal-engineering/13-source/controls/judge-run.mjs`) by the packaged command: an Engineering Change after CHG1 is delivered, not part of this package.
- SHARES DO (#3993 PLAN): common command semantics (`kaal-shares/result@1`, exit codes) are owned there. The CONTROLS DO waits for it, with no temporary local implementation. Verdict contract with GUARDS (exit codes 0 PASS, 1 FAIL, 2 UNKNOWN, 3 tool failure plus a structured JSON result, accepted by the CPO; GUARDS #3983 follows it).
- Strategies beyond the single detective control (ratchet, drift, routing, actors): deferred. rc.0 does not wait for them.
- Clean refactor or retirement of the legacy content in this package: a separate Change (CHG2) that first records the exact recoverable snapshot and a verified recovery procedure, and preserves enforcement until replaced.

- BOOTS registration of `kaal-controls help` equivalent to the bin's: verified when BOOTS registration is delivered (BOOTS C6 PLAN #3996, REQ7 Case TC9 `9a347d4c-38dc-4c25-bf5f-d240b2308208`, RED until the C6 DO; not pinned here until it is on main).

## Dependencies

- Runtime: `@kaihacksai/kaal-shares` (result contract and mandatory help; not yet delivered; blocks the CHG1 DO as BLK1 and BLK2); no capability package. CONTROLS reads report JSON; only HOSTS and SHARES are permitted as foundational KAAL dependencies.
- Input contract: the `kaal-tests/observer@1` report from TESTS (on `kaal/engineering/kaal-tests`); TESTS stays unaware of CONTROLS.
- Build and publication: PACKAGES (Pick and Pack, Ship and Confirm).

## Shared gates (see the owning capability)

| Gate | Owner | State for CONTROLS |
| --- | --- | --- |
| S Ship and Confirm | PACKAGES | pending |
| T tag protection and operational tag creation | Engineering (Publisher declaration, ruleset, and the tag creation itself) | pending |
| G CI evidence (runs the Cases; GUARDS is the preferred execution mechanism, Engineering may wire TESTS directly) | Engineering | to be referenced from Engineering's record |
| Publish go | Kai | pending |

## Publication status

Not published. Nothing is published until Kai's explicit go.
