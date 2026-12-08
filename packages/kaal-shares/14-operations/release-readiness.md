# Release readiness - SHARES 0.0.1-rc.0

A living record, not a PLAN and not a backlog. Shared gates are referenced, not copied. Deferred requirements do not block rc.0 when the delivered scope is coherent, verified and useful.

## Next npmjs version

`0.0.1-rc.0` on dist-tag `next`. The first publish is Kai's manual go.

## Delivered scope (on main)

Nothing on main yet. The CHG1 DO is in review: library, `kaal-shares` command, all target and gap Cases GREEN, and a packed local tarball installed in a fresh consumer and used (library import, `help`, `check`; `check` is `verify result` since CHG4). SHARES is usable from that verified local artifact before any npmjs publication.

## Planned rc.0 scope

- CHG1: the result contract (exit codes, envelope, inconclusive evidence, judgement without authority), a common help facility, a tiny library and `kaal-shares check`. PLAN: `02-changes/CHG1/plan.md`, requirements REQ1 to REQ7 and NFR1, gaps GAP1 to GAP8, RED Cases (all RED today).

- CHG2: the `kaal-shares` Agent Skill beside the library, with its eval definition and one recorded agent rehearsal (`20-learnings/rehearsals/RH1`), all four outcomes observed on the revised Skill.

- CHG3: the external eval of SHARES and of how other packages use it: definition `references/external-eval.json` in the Skill (moved there by CHG4), run spec `20-learnings/rehearsals/RH2/run-spec.json` with an allow-list of packed tarballs, commissioned externally. Findings are a signal, not a gate. RH1 re-recorded (261205-02) for the changed Skill digest.

- CHG4: the Skill carries its own command and library (`skills/kaal-shares/scripts`, `libs`; no `dist/` in the package), type declarations, `kaal-shares verify result` (one result on standard input, formerly `check`), `kaal-shares verify self` with the Cases the Skill ships, `selfCheckHelp()` and `interpretRun()`, and the external eval definition in `references/`. The release plan is `02-changes/CHG5`.

## Outstanding (not part of rc.0)

- Further shared conventions (for example diagnostics codes) only when two capabilities need them.
- Adoption by CONTROLS (#3988), GUARDS (#3983), TESTS (`verify`) and REVIEWS: their own Changes, after the SHARES DO; CONTROLS and GUARDS carry no local copy of the exit codes.

## Dependencies

- Runtime: none. SHARES is foundational and consumer-agnostic.
- Build and publication: PACKAGES (Pick and Pack, Ship and Confirm).

## Shared gates (see the owning capability)

| Gate | Owner | State for SHARES |
| --- | --- | --- |
| S Ship and Confirm | PACKAGES | pending |
| T tag protection and operational tag creation | Engineering (Publisher declaration, ruleset, tag creation) | pending |
| G CI evidence | Engineering | to be referenced from Engineering's record |
| Publish go | Kai | pending |

## Publication status

Not published. Nothing is published until Kai's explicit go.
