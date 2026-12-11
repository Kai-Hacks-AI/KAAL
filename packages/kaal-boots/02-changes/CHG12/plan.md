# PLAN CHG12 - The BOOTS Cases reach PACKAGES through its public command entry

## Intent

Every BOOTS Case builds BOOTS through PACKAGES: it installs the PACKAGES tarball, then runs Pick and Pack through the installed command. The shared fixture (`11-requirements/fixtures/boots-build.ts`) finds that command by a path written into the Case: `skills/kaal-packages/scripts/kaal-packages.mjs`. A package's public command entry is its `bin` in `package.json`, not a path inside it. PACKAGES CHG25 (the TypeScript move, #4529) removes those `.mjs` files, so the fixture, and with it every BOOTS Case that builds BOOTS, would fail the day CHG25 is promoted. The coordinator raised this on 9 Dec.

## Current and target

Today the fixture spells the installed path of PACKAGES' script. Target (GAP1): the fixture reads the command's path from the `bin` entry `kaal-packages` of the installed PACKAGES manifest, and no BOOTS Case or fixture names a file of PACKAGES' scripts. That holds with PACKAGES as it is and as CHG25 builds it, so BOOTS does not depend on how PACKAGES lays out its source.

## Test Case

TC47 (GAP1) reads the sources of the BOOTS Cases and fixtures and fails on any mention of a `kaal-packages.mjs` or `kaal-packages.js` path. It is RED today (the fixture) and GREEN after the DO. It tests the delta only, runs no other Case, and dies with this Change. The behaviour the fixture serves is already held by every requirement Case that builds BOOTS (TC1 and the others), which stay GREEN unchanged.

## Scope

PLAN only. The DO changes one line of the fixture. No BOOTS source, requirement, Skill or package change, and no WIRE or publication. Not here: how PACKAGES' command is laid out after CHG25 (the bin entry is the contract, not the path), and the fixtures of other packages.

## Blocks

None. The DO can start when this PLAN has landed. It is independent of CHG10 and CHG11 (the fixture file is not touched by either) and should land before CHG25 is promoted.
