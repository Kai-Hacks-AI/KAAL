# ACT - GUIDES CHG7, a Skill verified in its place, and GUIDES builds and tests itself

This retrospective closes CHG7 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4423](https://github.com/Kai-Hacks-AI/KAAL/pull/4423) and its amendments, the last one [#4499](https://github.com/Kai-Hacks-AI/KAAL/pull/4499), and the DO [#4506](https://github.com/Kai-Hacks-AI/KAAL/pull/4506), all on the CHG7 collector (stacked on CHG5's). Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases, not in this file.

## Liked

Plain `node --test` now runs the package alone: a lock, a locked compiler, a `build` script and three scope scripts. The three scripts are HOSTS' runners with only the names adapted, and the execution coverage was shown against the runner's own discovery (26 files, each once). The CPO's conditions (coverage, no validator Case left todo) were each met by something that can be run.

## Learned

Two choices were made without looking at main first: a `kaalTools` manifest key, and glob-based test scripts. Neither fits anything on main. Kai asked why, and both were withdrawn by a narrow PLAN amendment (#4499). The rule to keep: before inventing a mechanism, a manifest key or a convention, read what main already has (HOSTS, SHARES, PACKAGES) and follow it; where nothing fits, say so in the PLAN. A `verify kaal-guides` exit 2 on a PR is the block Cases reading UNKNOWN, not a failure. On a PR that merges main into a collector, the supplier observation can be taken from the older base while the Cases come from the merged head, and then reads RED. That is a workflow matter, reported to Engineering.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The block Cases (CHG3, CHG4, CHG5 and CHG7 BLK1) | UNKNOWN | A complete Observer report bound to a commit on main, judged at promotion. No UNKNOWN waiver. |
| The conformance helper in `fixtures/command.ts` asks only `check` | UNKNOWN | CHG10's helper is on main as `command.mjs`; its fallback has to be ported into `command.ts` at the SYNC with main, before promotion. |
| The validator step in a workflow, with `KAAL_REQUIRE_VALIDATOR=1` | UNKNOWN | Engineering's workflow (needs the Owner's go); the pin stays in Engineering's requirements file. |
| Installing the built Skill into `.agents/skills/` | UNKNOWN | A separate hand WIRE; not authorised. |
| The eval step of the packed GUIDES artifact | UNKNOWN | An eval by the evaluator Kai chooses; not started, not authorised. |

## Longed For

The SYNC with main (CHG10 helper port, CHG6 not in the way), then the promotion of this collector after the block evidence is bound, then CHG8 (`verify self`).
