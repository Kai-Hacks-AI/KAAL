# PLAN - GUIDES tests itself: `kaal-guides verify self`

## Why

Kai (8 December): every KAAL package gets a self-test that is invoked the same way, so any package is easy to understand: `kaal-<x> verify self`. SHARES states the interface (REQ16: no argument, no input, runs on the deployed capability alone, one `kaal-shares/result@1`, PASS operational, FAIL established not operational, UNKNOWN cannot be established, ERROR wrong use) and ships its own (REQ18). GUIDES needs the same, because Engineering's new KAAL shares workflow runs "verify consumer compatibility (guides)" with it against SHARES at a PR head.

## Current and target

Current: `kaal-guides verify self` reads `self` as a folder and answers a missing directory. Worse, the deployed Skill does not run on its own: the command imports `@kaihacksai/kaal-shares`, which exists only in the package's `node_modules`, so a copy of `skills/kaal-guides` in `.agents/skills/` stops with a module-not-found error before it prints anything. A self-check on the deployed folder alone cannot be honest until that is true.

Target ([REQ9](../../11-requirements/req9.md)): `kaal-guides verify self` runs the self-check Cases the Skill ships (`scripts/self-check/`) with Node's test runner and prints one result with tool `kaal-guides verify self` and an Observer-shaped `detail`. Operational means the command starts, the rules suite and its reporter load, a known-good Skill verifies PASS and a known-bad one fails with its rule's code. A broken rules suite is FAIL; the upstream validator missing is UNKNOWN, and FAIL when `KAAL_REQUIRE_VALIDATOR=1`; wrong use is ERROR. It does not judge any Skill in a place (that is `verify skill`) and adds no other command.

## Gaps

| Id | What | Case |
|---|---|---|
| GAP1 | no `verify self` | TC34 |
| GAP2 | the Skill folder alone does not run | TC35 |

Target Case TC33 verifies REQ9 through the public command on a copy of the Skill folder alone: PASS, a broken rules suite is FAIL, wrong use is ERROR, and no validator is UNKNOWN or, when required, FAIL. All are RED today. No block: the SHARES interface it follows is stated by SHARES and needs nothing from it at run time.

## Order

The DO goes after CHG5 (TypeScript), so the command and its self-check Cases are written once, in TypeScript, and it should follow CHG7 (the `needValidator` helper). It does not change the order of the joint promotion #4358, CHG5 and CHG7. How the build places the pinned SHARES inside the Skill (GAP2) is the DO's choice and follows the LASER convention (a Skill carries its libraries); if PACKAGES' declared build cannot do it, that is a need stated to PACKAGES as a block in an amendment, not worked around here.

## Scope

GUIDES' command and its shipped self-check Cases. Engineering's workflow and its WIRE, Skill placement into `.agents/skills/` (the hand WIRE) and publication are not here and need the Owner's go.
