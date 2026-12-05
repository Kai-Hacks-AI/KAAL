# Release readiness - CONTROLS 0.0.1-rc.0

A living record, not a PLAN and not a backlog. Shared gates are referenced, not copied. Release readiness is not capability completeness: deferred requirements do not block rc.0 when the delivered scope is coherent, verified and useful.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`. Today `package.json` says `0.0.1`, `private: true`, from the legacy Controls; it is set to the rc.0 version, public, by the DO of CHG1 and by nothing else. The first publish is Kai's manual go.

## Delivered scope (on main)

Nothing of the new CONTROLS is on main yet. The legacy Controls content in this package (`00-changes`, `01-intent`, `skills/kaal-controls`) is not the rc.0 scope and is not reused without a clean refactor.

## Planned rc.0 scope

- CHG1: one judge command. It reads one `kaal-tests/observer@1` report and one consumer-owned rule, and prints `PASS`, `FAIL` or `UNKNOWN` as one JSON line plus an exit code. It reads JSON only and imports nothing from TESTS or any other KAAL package. Missing, unreadable, foreign or incomplete evidence is `UNKNOWN`, never `PASS`. PLAN: `02-changes/CHG1/plan.md`.
- The Skill that guides the judgment and a Case set that exercises PASS, FAIL and UNKNOWN through the packaged command only.

## Outstanding Changes (not part of rc.0)

- Replace Engineering's interim judge (`packages/kaal-engineering/13-source/controls/judge-run.mjs`) by the packaged command: an Engineering Change after CHG1 is delivered, not part of this package.
- Verdict contract with GUARDS (exit code and JSON line are proposed in CHG1, awaiting confirmation by GUARDS #3795 and its CHG1).
- Strategies beyond the single detective control (ratchet, drift, routing, actors): deferred. rc.0 does not wait for them.
- Clean refactor or retirement of the legacy content in this package: a separate Change, decision pending.

## Dependencies

- Runtime: none. CONTROLS reads report JSON and imports no KAAL package.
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
