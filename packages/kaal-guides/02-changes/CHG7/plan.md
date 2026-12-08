# PLAN - GUIDES verifies a Skill in its place, and builds and tests itself

## Why

Kai (8 December) redesigned the KAAL guides CI around two points.

1. **Valid in that place.** `kaal-guides verify skill` takes the place of the Skill as context (`.kaal`, `.claude`, `.agents`) and checks that the Skill is valid there. It does not check that copies in different places are the same. Skills are added and removed dynamically, so no list of Skills is hardcoded anywhere: the consumer lists what a place holds and asks GUIDES about each.
2. **Nothing but GUIDES.** The evidence that GUIDES works needs only the GUIDES package, the way HOSTS CHG14 did it: a lock file, a `build` script and a `test` script that is plain `node --test`. SHARES stays an ordinary installed dependency.

Engineering writes the workflow in parallel. After both, step 4 is a hand WIRE (not this Change) that installs the built GUIDES Skill into `.agents/skills/` only, with no `.kaal` and no `.claude`.

## Current and target

Current: `verify skill <location>` judges one folder against the general rules, wherever it is ([REQ4](../../11-requirements/req4.md)). The package has a lock for SHARES only, no `build` script and no `test` script, and plain `node --test` fails on the parameterised rules suite, which needs a location.

Target:

- [REQ7](../../11-requirements/req7.md): the place is read from the path. `<place>/skills/<name>` under `.kaal`, `.claude` or `.agents` is also checked against that place's rules, starting with `PLACE_LAYOUT` (the Skill sits directly under `skills/`, not nested). Anywhere else only the general rules apply, as today. No copy is compared with another and no second location is needed. One more place rule is one more test in the suite and one more row in `skill-validity.md`.
- [REQ8](../../11-requirements/req8.md): GUIDES builds itself and tests itself. The package has a lock file, a `build` script and a `test` script that is plain `node --test`. The rules suite moves to `skills/kaal-guides/scripts/skill-rules.mjs`, which default discovery does not pick up; the command still runs it by path.

## Gaps

| Id | What | Case |
|---|---|---|
| GAP1 | `verify skill` does not read the place | TC27 |
| GAP2 | no `build` script | TC29 |
| GAP3 | plain `node --test` does not pass: no `test` script and the rules suite is discovered | TC30 |

Target Cases: TC26 verifies REQ7 through the public command with throwaway Skills in each place and outside one; TC28 verifies REQ8 by reading the package. All are RED today except the parts that already hold. Cases that need a verdict on a real Skill read UNKNOWN where the upstream validator is not installed. No block: this Change needs nothing from another package.

## The DO

Adds the place reading and `PLACE_LAYOUT` to the command and the rules suite, renames the rules suite, adds the `build` and `test` scripts, updates `skill-validity.md`, the Skill's Done section where it names the command, README and AGENTS.md. The existing Cases stay GREEN. No new command beyond `verify` and `help`, no new dependency, no wiring.

## Open decisions for the Owner

1. **`build` today.** GUIDES ships plain JavaScript run as written, so there is nothing to compile yet. This PLAN adds a `build` that syntax-checks the shipped scripts (`node --check`) so `npm run build` exists like in HOSTS, and CHG5 (TypeScript) then replaces it with the locked compiler, `typescript` and `@types/node` pinned as PACKAGES pins them. The alternative is to do CHG5 first, so that `build` is the real compile from the start.
2. **Which place rules.** Only `PLACE_LAYOUT` is fixed here. Whatever else a place demands (for example what `.kaal` records beside an installed Skill) is named by the Owner and added as its own rule; none is invented here.

## Scope

GUIDES' command, rules and package scripts. Which Skills to verify and in which places, the workflow, and step 4 (the hand WIRE into `.agents/skills/`) are Engineering's and need the Owner's go. CHG5 (TypeScript) stays independent. Publication is not authorized.
