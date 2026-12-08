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
- Amendment (Kai, 8 December): the validator is a declared, pinned tool of GUIDES (GAP5), installed by the workflow in one step that fails fast, and a verification states the version it used. The source run and the Change Cases are split by whole folders (GAP6, following Engineering's CHG26 amendment 5): `test:changes` runs every Case under `02-changes/`, `test:releases` every Case under `02-releases/` (absent for now, so possibly empty), and `test:source` every Case outside those two folders, for the non-required rows `planned guides changes` and `planned guides releases`. The three scripts account for every Case once and each is one `node` command that passes runner arguments through (the exclusion in `test:source` is a quoted glob such as `"!(02-changes|02-releases)/**/*.test.ts"`, whose `|` is not a shell pipe); no solution Case may live in a Change folder.

## Gaps and blocks

| Id | What | Case |
|---|---|---|
| GAP1 | `verify skill` does not read the place | TC27 |
| GAP2 | no locked compiler and no `build` script | TC29 |
| GAP3 | plain `node --test` does not pass: no `test` script and the rules suite is discovered | TC30 |
| GAP4 | a missing validator can hide behind a green test run | TC31 |
| GAP5 | the validator is not a declared, pinned tool of GUIDES | TC36 |
| GAP6 | Change Cases are mixed into the source run | TC37 |
| BLK1 | CHG5 is on its collector | TC32 |

Target Cases: TC26 verifies REQ7 through the public command with throwaway Skills in each place and outside one; TC28 verifies REQ8 by reading the package. TC36 and TC37 are Change Cases and die with the Change. All are RED today except the parts that already hold; Cases that need a verdict on a real Skill read UNKNOWN where the validator is not installed. TC32 reads a supplied Observer report for CHG5's target Case TC19: GREEN only when the report is complete and bound to a commit (`KAAL_OBSERVED_COMMIT`) on the CHG5 collector (`KAAL_BLOCK_REF` overrides) that holds that Case; missing, incomplete or unbound evidence is UNKNOWN. Collector-bound GREEN evidence is the development prerequisite for the DO; evidence bound to main remains required for promotion, in the agreed order. Status: BLOCKED until BLK1 is GREEN.

## The DO

Adds the place reading and `PLACE_LAYOUT` to the command and the rules suite, renames the suite, adds the compiler (pinned as PACKAGES pins it), the lock, `build` and `test`, the `kaalTools` declaration of the validator at its exact version, the `test:source`, `test:changes` and `test:releases` scripts, the shared `needValidator` helper the validator-dependent Cases use, and updates `skill-validity.md`, README and AGENTS.md where they name the command. The existing Cases stay GREEN. No new command beyond `verify` and `help`, no new dependency beyond the pinned compiler and Node types, no wiring.

## Scope

GUIDES' command, rules and package scripts. Installing the declared validator in the workflow (a `prepare` step that fails fast and records the version and the tarball digest) and setting `KAAL_REQUIRE_VALIDATOR=1`, which Skills to verify and where, and step 4 (the hand WIRE into `.agents/skills/`) are Engineering's and need the Owner's go. Publication is not authorized.
