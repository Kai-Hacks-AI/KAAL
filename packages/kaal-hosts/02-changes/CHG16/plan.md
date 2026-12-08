---
id: CHG16
guid: 9b44daea-fa3e-408d-bbe1-302792e9c631
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 3cff20a0-a9be-4607-944d-2fe7d58f62dc
    kind: planned
    reason: GAP1 - the package ships no Cases; RED until the CHG16 DO
  - guid: 07b1b65b-145c-4685-acca-1b67a5690db9
    kind: planned
    reason: GAP2 - the library has no verifySelf; RED until the CHG16 DO
---

# PLAN - HOSTS verifies itself from what it ships

## Why

Kai (2026-12-08): HOSTS misses the self test that GUIDES has. SHARES' `verify self` runs the Cases a package ships against its installed copy. HOSTS ships only `dist/`, so a consumer cannot learn whether HOSTS works on their machine, and the package that abstracts the operating system cannot show it works on this one. HOSTS has no command line and no KAAL dependency by design (REQ6), so the self test is a library function. It must land before rc.0 is packed, because it changes what the tarball holds.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-the-package-ships-no-cases.md) | The tarball holds `dist/` and AGENTS.md only. | The tarball also holds the Cases and fixtures, compiled to JavaScript. |
| [GAP2](gaps/GAP2-no-verify-self.md) | No function runs the shipped Cases. | `verifySelf()` is in the public library. |

## What the DO does

- Compiles the Cases and their fixtures into the shipped output and lists them in `files`, with no change to `exports`.
- Adds `verifySelf()`: it finds the Cases beside the installed library, runs them with plain `node --test`, and returns PASS, FAIL or UNKNOWN as above. A Case that is a release block of the repository (not shipped) is not part of it.
- Adds REQ13 and its requirement Case, which runs `verifySelf()` on the built package.

## Not here

A command line or bin (HOSTS has none by design), the CI job that runs it (`verify hosts`, Engineering's workflow and the Owner's wiring), CHG15's declarations and CHG17's removal of destination, any WIRE, ruleset, tag or publication, and the release blocks of CHG9.
