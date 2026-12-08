# PLAN - GUIDES verifies a Skill in its place, and builds and tests itself

## Why

Kai (8 December) redesigned the KAAL guides CI around two points.

1. **Valid in that place.** `kaal-guides verify skill` takes the place of the Skill as context (`.kaal`, `.claude`, `.agents`) and checks that the Skill is valid there. It does not check that copies in different places are the same. Skills are added and removed dynamically, so no list of Skills is hardcoded anywhere: the consumer lists what a place holds and asks GUIDES about each.
2. **Nothing but GUIDES.** The evidence that GUIDES works needs only the GUIDES package, the way HOSTS CHG14 did it: a lock file, a locked compiler, a `build` script and a `test` script that is plain `node --test`. SHARES stays an ordinary installed dependency.

Engineering writes the workflow in parallel. After both, step 4 is a hand WIRE (not this Change) that installs the built GUIDES Skill into `.agents/skills/` only, with no `.kaal` and no `.claude`.

## Order (CPO, 8 December)

CHG5 (TypeScript) comes first. This Change then adds the real build and the new Cases in TypeScript, and does not introduce a temporary build convention for JavaScript. It is blocked until CHG5 is on its collector (BLK1, amended 8 December at Kai's direction: the DO is stacked on the CHG5 collector, and neither CHG5 nor this Change waits for the joint promotion #4358). This Change promotes after CHG5, and its promotion carries the evidence that CHG5 is on main.

## Current and target

Current: `verify skill <location>` judges one folder against the general rules, wherever it is ([REQ4](../../11-requirements/req4.md)). The package has a lock for SHARES only, no compiler of its own, no `build` or `test` script, and plain `node --test` fails on the parameterised rules suite, which needs a location. A missing upstream validator reads UNKNOWN while `node --test` still exits 0.

Target:

- [REQ7](../../11-requirements/req7.md): the place is read from the path. `<place>/skills/<name>` under `.kaal`, `.claude` or `.agents` is also checked against that place's rules. The only place rule is `PLACE_LAYOUT` (the Skill sits directly under `skills/`, not nested), and no other is added until concrete platform requirements justify it. Anywhere else only the general rules apply. No copy is compared with another and no second location is needed.
- [REQ8](../../11-requirements/req8.md): GUIDES builds itself and tests itself: a lock pinning the exact compiler and Node types, a `build` script that compiles `13-source` into `dist`, a plain `node --test` as `test`, the rules suite renamed to `skill-rules.ts` (not discovered, run by the command by path), and `KAAL_REQUIRE_VALIDATOR=1` turning a missing validator into a failure, so a green `npm test` cannot hide UNKNOWN essential Cases.
- Amendment (Kai, 8 December; corrected the same day to follow main): the source run and the Change Cases are split by whole folders (GAP6), exactly as HOSTS does on main: `test:changes`, `test:releases` and `test:source` are each `node <runner>.ts` over one shared `discover.ts` (the runner's own discovery, split by the first path folder; exit 2 when discovery is unfinished; an empty scope said, exit 0). The three account for every Case once and pass runner arguments through. GUIDES takes HOSTS' runners over with only the names adapted, in this Change's `blocks/` folder, as HOSTS keeps them in its CHG9 (a temporary bridge there; the same here). Nothing on main fits a manifest declaration of the validator, so none is made: the validator stays pinned where main pins it, in Engineering's hash-locked requirements file and workflow. GAP5 and TC36 (a `kaalTools` key, an invention) are withdrawn.

## Gaps and blocks

| Id | What | Case |
|---|---|---|
| GAP1 | `verify skill` does not read the place | TC27 |
| GAP2 | no locked compiler and no `build` script | TC29 |
| GAP3 | plain `node --test` does not pass: no `test` script and the rules suite is discovered | TC30 |
| GAP4 | a missing validator can hide behind a green test run | TC31 |
| GAP6 | Change Cases are mixed into the source run | TC37 |
| BLK1 | CHG5 is on its collector | TC32 |

Target Cases: TC26 verifies REQ7 through the public command with throwaway Skills in each place and outside one; TC28 verifies REQ8 by reading the package. TC37 is a Change Case and die with the Change. All are RED today except the parts that already hold; Cases that need a verdict on a real Skill read UNKNOWN where the validator is not installed. TC32 reads a supplied Observer report for CHG5's target Case TC19: GREEN only when the report is complete and bound to a commit (`KAAL_OBSERVED_COMMIT`) on the CHG5 collector (`KAAL_BLOCK_REF` overrides) that holds that Case; missing, incomplete or unbound evidence is UNKNOWN. Collector-bound GREEN evidence is the development prerequisite for the DO; evidence bound to main remains required for promotion, in the agreed order. Status: BLOCKED until BLK1 is GREEN.

## The DO

Adds the place reading and `PLACE_LAYOUT` to the command and the rules suite, renames the suite, adds the compiler (pinned as PACKAGES pins it), the lock, `build` and `test`, the `test:source`, `test:changes` and `test:releases` scripts as HOSTS' runners with `discover.ts`, the shared `needValidator` helper the validator-dependent Cases use, and updates `skill-validity.md`, README and AGENTS.md where they name the command. The existing Cases stay GREEN. No new command beyond `verify` and `help`, no new dependency beyond the pinned compiler and Node types, no wiring.

## Scope

GUIDES' command, rules and package scripts. Installing the validator in the workflow from Engineering's pinned requirements file (a step that fails fast and records the version) and setting `KAAL_REQUIRE_VALIDATOR=1`, which Skills to verify and where, and step 4 (the hand WIRE into `.agents/skills/`) are Engineering's and need the Owner's go. Publication is not authorized.
